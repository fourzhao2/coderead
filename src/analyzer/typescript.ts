import { Project, SourceFile, SyntaxKind } from 'ts-morph';
import { Dependency } from '../types';
import * as path from 'path';

export class TypeScriptAnalyzer {
  private project: Project;
  private rootPath: string;

  constructor(rootPath: string) {
    this.rootPath = rootPath;

    // 初始化 ts-morph 项目
    this.project = new Project({
      skipAddingFilesFromTsConfig: true,
      compilerOptions: {
        allowJs: true,
        jsx: 2, // React JSX
      },
    });
  }

  async analyze(filePath: string): Promise<{ dependencies: Dependency[]; exports: string[] }> {
    try {
      // 检查文件是否已添加,避免重复添加
      let sourceFile = this.project.getSourceFile(filePath);
      if (!sourceFile) {
        sourceFile = this.project.addSourceFileAtPath(filePath);
      }

      const dependencies = this.extractDependencies(sourceFile, filePath);
      const exports = this.extractExports(sourceFile);

      // 分析完成后移除文件,释放内存
      sourceFile.forget();

      return { dependencies, exports };
    } catch (error) {
      console.error(`分析文件失败 ${filePath}:`, error);
      return { dependencies: [], exports: [] };
    }
  }

  private extractDependencies(sourceFile: SourceFile, filePath: string): Dependency[] {
    const dependencies: Dependency[] = [];

    // 提取 import 语句
    const importDeclarations = sourceFile.getImportDeclarations();
    for (const importDecl of importDeclarations) {
      const moduleSpecifier = importDecl.getModuleSpecifierValue();
      const lineNumber = importDecl.getStartLineNumber();

      dependencies.push({
        source: filePath,
        target: moduleSpecifier,
        type: 'import',
        lineNumber,
      });
    }

    // 提取 require() 调用
    const callExpressions = sourceFile.getDescendantsOfKind(SyntaxKind.CallExpression);
    for (const call of callExpressions) {
      const expr = call.getExpression();
      if (expr.getText() === 'require') {
        const args = call.getArguments();
        if (args.length > 0) {
          const arg = args[0];
          // 去掉引号
          const modulePath = arg.getText().replace(/['"]/g, '');
          dependencies.push({
            source: filePath,
            target: modulePath,
            type: 'import',
            lineNumber: call.getStartLineNumber(),
          });
        }
      }
    }

    // 提取动态 import()
    for (const call of callExpressions) {
      const expr = call.getExpression();
      if (expr.getText() === 'import') {
        const args = call.getArguments();
        if (args.length > 0) {
          const modulePath = args[0].getText().replace(/['"]/g, '');
          dependencies.push({
            source: filePath,
            target: modulePath,
            type: 'import',
            lineNumber: call.getStartLineNumber(),
          });
        }
      }
    }

    return dependencies;
  }

  private extractExports(sourceFile: SourceFile): string[] {
    const exportsSet = new Set<string>();

    // 具名导出
    const exportDeclarations = sourceFile.getExportDeclarations();
    for (const exportDecl of exportDeclarations) {
      const namedExports = exportDecl.getNamedExports();
      for (const namedExport of namedExports) {
        exportsSet.add(namedExport.getName());
      }
    }

    // export function/class/const
    const functions = sourceFile.getExportedDeclarations();
    for (const [name] of functions) {
      exportsSet.add(name);
    }

    return Array.from(exportsSet);
  }
}
