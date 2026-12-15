// Strips TypeScript types (TypeScript compiler, loaded once from the CDN) and returns plain JavaScript.
// The JavaScript then runs in the normal sandboxed JS worker.
const TS_URL = 'https://cdn.jsdelivr.net/npm/typescript@5.9.3/lib/typescript.js';
let loaded = false;

self.onmessage = (e) => {
  const { type, code, jsx, ng } = e.data;
  try {
    if (!loaded) { importScripts(TS_URL, 'ng-jit-transform.js'); loaded = true; }
  } catch (err) {
    self.postMessage({ ok: false, error: 'Could not load the TypeScript compiler. An internet connection is needed the first time you run TypeScript.' });
    return;
  }
  if (type === 'init') { self.postMessage({ ok: true, ready: true }); return; }
  // jsx: React examples. JSX becomes __R.createElement(...) and imports are kept (the preview frame maps them).
  // ng: Angular examples. Decorators are kept for Angular's JIT compiler, and signal members (input(), output()…)
  // get the decorators Angular needs (see ng-jit-transform.js). Imports are kept (the preview frame maps them).
  const out = self.ts.transpileModule(code, ng ? {
    reportDiagnostics: true, fileName: 'example.ts',
    compilerOptions: { target: self.ts.ScriptTarget.ES2022, module: self.ts.ModuleKind.ESNext,
      experimentalDecorators: true, useDefineForClassFields: false },
    transformers: { before: [createNgJitTransformer(self.ts)] },
  } : jsx ? {
    reportDiagnostics: true, fileName: 'example.tsx',
    compilerOptions: { target: self.ts.ScriptTarget.ES2022, module: self.ts.ModuleKind.ESNext, jsx: self.ts.JsxEmit.React,
      jsxFactory: '__R.createElement', jsxFragmentFactory: '__R.Fragment' },
  } : {
    reportDiagnostics: true,
    compilerOptions: { target: self.ts.ScriptTarget.ES2022, module: self.ts.ModuleKind.None, strict: true },
  });
  const diags = (out.diagnostics || []).filter(d => d.category === self.ts.DiagnosticCategory.Error);
  if (diags.length) {
    const msg = diags.map(d => {
      const text = self.ts.flattenDiagnosticMessageText(d.messageText, '\n');
      if (d.file && d.start != null) {
        const { line, character } = d.file.getLineAndCharacterOfPosition(d.start);
        return `Line ${line + 1}:${character + 1} — ${text}`;
      }
      return text;
    }).join('\n');
    self.postMessage({ ok: false, error: (jsx ? 'Syntax error\n' : 'TypeScript syntax error\n') + msg });
    return;
  }
  // Drop the "export {}" / "use strict" noise transpileModule may add.
  const js = out.outputText.replace(/^"use strict";\s*/, '').replace(/^export \{\};?\s*$/m, '');
  self.postMessage({ ok: true, js });
};
