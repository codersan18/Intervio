// TypeScript transform for running Angular documentation examples with the JIT compiler.
// The Angular CLI's AOT compiler understands signal-based members (input(), model(), output(), viewChild()…)
// directly. Without the CLI, Angular's JIT compiler only sees decorators, so this adds the same decorators
// that Angular's own JIT transform (@angular/compiler-cli) adds:
//   name = input(…)          → @Input({ isSignal: true, alias, required: false })
//   name = input.required(…) → @Input({ isSignal: true, alias, required: true })
//   name = model(…)          → @Input({ isSignal: true, alias, required }) @Output('<alias>Change')
//   name = output(…)         → @Output('<alias>')
//   name = viewChild(x, o)   → @ViewChild(x, { ...o, isSignal: true })   (also viewChildren, contentChild(ren))
// Used by workers/ts-worker.js in the browser and by scripts/validate-content.js.
// eslint-disable-next-line no-unused-vars
function createNgJitTransformer(ts) {
  const f = ts.factory;
  const QUERIES = { viewChild: 'ViewChild', viewChildren: 'ViewChildren', contentChild: 'ContentChild', contentChildren: 'ContentChildren' };
  const CORE = '__ngCore';

  // Returns { fn: 'input' | 'model' | 'output' | <query>, required, call } for an initializer like input.required<string>().
  function parseInitializer(node) {
    if (!node || !ts.isCallExpression(node)) return null;
    let callee = node.expression, required = false;
    if (ts.isPropertyAccessExpression(callee) && callee.name.text === 'required' && ts.isIdentifier(callee.expression)) {
      required = true;
      callee = callee.expression;
    }
    if (!ts.isIdentifier(callee)) return null;
    const fn = callee.text;
    if (!['input', 'model', 'output'].includes(fn) && !QUERIES[fn]) return null;
    return { fn, required, call: node };
  }

  function aliasOf(call, optionsIndex, fallback) {
    const options = call.arguments[optionsIndex];
    if (options && ts.isObjectLiteralExpression(options)) {
      for (const p of options.properties) {
        if (ts.isPropertyAssignment(p) && ts.isIdentifier(p.name) && p.name.text === 'alias' && ts.isStringLiteralLike(p.initializer)) return p.initializer.text;
      }
    }
    return fallback;
  }

  const core = (name) => f.createPropertyAccessExpression(f.createIdentifier(CORE), name);
  const anyCast = (expr) => f.createAsExpression(expr, f.createKeywordTypeNode(ts.SyntaxKind.AnyKeyword));
  const decorator = (name, ...args) => f.createDecorator(f.createCallExpression(core(name), undefined, args));
  const inputConfig = (alias, required) => anyCast(f.createObjectLiteralExpression([
    f.createPropertyAssignment('isSignal', f.createTrue()),
    f.createPropertyAssignment('alias', f.createStringLiteral(alias)),
    f.createPropertyAssignment('required', required ? f.createTrue() : f.createFalse()),
  ]));

  function decoratorsFor(member) {
    if (!ts.isPropertyDeclaration(member) || !ts.isIdentifier(member.name)) return null;
    if (((ts.getDecorators ? ts.getDecorators(member) : member.decorators) || []).length) return null;
    const init = parseInitializer(member.initializer);
    if (!init) return null;
    const name = member.name.text;
    const { fn, required, call } = init;
    if (fn === 'input') return [decorator('Input', inputConfig(aliasOf(call, required ? 0 : 1, name), required))];
    if (fn === 'model') {
      const alias = aliasOf(call, required ? 0 : 1, name);
      return [decorator('Input', inputConfig(alias, required)), decorator('Output', f.createStringLiteral(alias + 'Change'))];
    }
    if (fn === 'output') return [decorator('Output', f.createStringLiteral(aliasOf(call, 0, name)))];
    const options = anyCast(f.createObjectLiteralExpression([
      ...(call.arguments.length > 1 ? [f.createSpreadAssignment(call.arguments[1])] : []),
      f.createPropertyAssignment('isSignal', f.createTrue()),
    ]));
    return [decorator(QUERIES[fn], call.arguments[0], options)];
  }

  const isAngularClass = (node) => ((ts.getDecorators ? ts.getDecorators(node) : node.decorators) || []).some(d =>
    ts.isCallExpression(d.expression) && ts.isIdentifier(d.expression.expression) && ['Component', 'Directive'].includes(d.expression.expression.text));

  return (context) => (sourceFile) => {
    let changed = false;
    const visit = (node) => {
      if (ts.isClassDeclaration(node) && isAngularClass(node)) {
        const members = node.members.map((m) => {
          const extra = decoratorsFor(m);
          if (!extra) return m;
          changed = true;
          return f.updatePropertyDeclaration(m, [...extra, ...(m.modifiers || [])], m.name, m.questionToken, m.type, m.initializer);
        });
        return f.updateClassDeclaration(node, node.modifiers, node.name, node.typeParameters, node.heritageClauses, members);
      }
      return ts.visitEachChild(node, visit, context);
    };
    const result = ts.visitNode(sourceFile, visit);
    if (!changed) return result;
    const importCore = f.createImportDeclaration(undefined,
      f.createImportClause(false, undefined, f.createNamespaceImport(f.createIdentifier(CORE))), f.createStringLiteral('@angular/core'));
    return f.updateSourceFile(result, [importCore, ...result.statements]);
  };
}

if (typeof module !== 'undefined') module.exports = { createNgJitTransformer };
