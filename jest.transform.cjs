// Transpile ESM-only dependencies (yargs-parser) to CommonJS for Jest on Node
// versions where Jest cannot require() ESM natively.
const ts = require('typescript');

module.exports = {
  process(sourceText) {
    const code = sourceText
      .replace(/import\.meta\.url/g, '__filename')
      .replace(/\bconst require\b/g, 'const yargsRequire')
      .replace(/\btypeof require\b/g, 'typeof yargsRequire')
      .replace(/\brequire\(path\)/g, 'yargsRequire(path)');
    const result = ts.transpileModule(code, {
      compilerOptions: {
        esModuleInterop: true,
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
      },
    });
    return { code: result.outputText };
  },
};
