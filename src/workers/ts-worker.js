// Compiles TypeScript for lessons and previews, and type-checks dedicated practice solutions.
// The emitted JavaScript runs in the existing worker or preview.
const TS_LIB_URL = 'https://cdn.jsdelivr.net/npm/typescript@5.9.3/lib/';
let loaded = false;
let practiceCompiler = null;

self.onmessage = async (e) => {
  const { type, code, jsx, ng, practice, contract, fnName } = e.data;
  try {
    if (!loaded) { importScripts(TS_LIB_URL + 'typescript.js', 'ng-jit-transform.js'); loaded = true; }
  } catch (err) {
    self.postMessage({ ok: false, error: 'Could not load the TypeScript compiler. An internet connection is needed the first time you run TypeScript.' });
    return;
  }
  if (type === 'init' && practice) {
    try {
      if (!practiceCompiler) {
        importScripts('typescript-check.js');
        practiceCompiler = await createTypeScriptPracticeCompiler(self.ts, async name => {
          const response = await fetch(TS_LIB_URL + name);
          if (!response.ok) throw new Error('Could not load ' + name);
          return response.text();
        });
      }
      self.postMessage({ ok: true, ready: true });
    } catch (err) {
      self.postMessage({ ok: false, error: 'Could not load the TypeScript standard library. ' + err.message });
    }
    return;
  }
  if (type === 'init') { self.postMessage({ ok: true, ready: true }); return; }
  if (contract !== undefined) {
    try {
      self.postMessage(practiceCompiler(code, contract, fnName));
    } catch (err) {
      self.postMessage({ ok: false, error: 'TypeScript could not check this solution. ' + err.message });
    }
    return;
  }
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
