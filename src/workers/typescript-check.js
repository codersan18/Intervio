// Build the same virtual TypeScript program in the browser and the content validator.
async function createTypeScriptPracticeCompiler(ts, readLibrary) {
  const libNames = ['lib.es2022.d.ts', 'lib.webworker.d.ts'];
  const files = new Map();
  const requested = new Set();
  const options = {
    strict: true, skipLibCheck: true, types: [], lib: libNames,
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
    moduleResolution: ts.ModuleResolutionKind.Node10,
  };
  async function loadLibrary(name) {
    if (requested.has(name)) return;
    requested.add(name);
    const source = await readLibrary(name);
    files.set('/' + name, ts.createSourceFile('/' + name, source, options.target, true));
    const { libReferenceDirectives } = ts.preProcessFile(source);
    await Promise.all(libReferenceDirectives.map(({ fileName }) => loadLibrary('lib.' + fileName + '.d.ts')));
  }
  await Promise.all(libNames.map(loadLibrary));

  return (code, contract, fnName) => {
    const solutionName = '/solution.ts';
    const contractName = '/type-checks.ts';
    const solution = ts.createSourceFile(solutionName, code, options.target, true);
    const probes = ts.createSourceFile(contractName, contract, options.target, true);
    const getSourceFile = name => name === solutionName ? solution : name === contractName ? probes : files.get(name);
    let js;
    const host = {
      getSourceFile,
      fileExists: name => !!getSourceFile(name),
      readFile: name => getSourceFile(name)?.text,
      getDefaultLibFileName: () => '/' + libNames[0],
      getCurrentDirectory: () => '/',
      getCanonicalFileName: name => name,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => '\n',
      writeFile: (_name, text) => { js = text; },
    };
    const program = ts.createProgram([solutionName, contractName], options, host);
    const diagnostics = ts.getPreEmitDiagnostics(program).filter(d => d.category === ts.DiagnosticCategory.Error);
    if (diagnostics.length) {
      const errors = diagnostics.slice(0, 8).map(d => {
        const message = ts.flattenDiagnosticMessageText(d.messageText, '\n');
        if (!d.file || d.start == null) return message;
        const { line, character } = d.file.getLineAndCharacterOfPosition(d.start);
        if (d.file.fileName === solutionName) return `Line ${line + 1}:${character + 1} — ${message}`;
        if (d.file.fileName === contractName) {
          const sourceLine = contract.split('\n')[line].trim();
          if (d.code === 2578) return 'Type contract — ' + sourceLine.replace('// @ts-expect-error ', '') + '.';
          return `Type contract — ${message}\n${sourceLine}`;
        }
        return message;
      });
      return { ok: false, error: 'TypeScript type check failed\n' + errors.join('\n') };
    }
    if (fnName === undefined) return { ok: true };
    program.emit(solution);
    if (js === undefined) return { ok: false, error: 'TypeScript did not emit JavaScript.' };
    return {
      ok: true,
      js: `const ${fnName} = (() => { const exports = {};\n${js}\nreturn exports.${fnName};\n})();`,
    };
  };
}
