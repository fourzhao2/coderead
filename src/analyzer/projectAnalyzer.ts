import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import { GraphData, GraphNode, GraphEdge, Dependency, ProjectType } from '../types';
import { ProjectDetector } from './detector';
import { TypeScriptAnalyzer } from './typescript';
import { LLMClient } from '../llm/client';
import { minimatch } from 'minimatch';

export class ProjectAnalyzer {
  private rootPath: string;
  private context: vscode.ExtensionContext;
  private detector: ProjectDetector;
  private tsAnalyzer: TypeScriptAnalyzer;
  private llmClient: LLMClient;

  constructor(rootPath: string, context: vscode.ExtensionContext) {
    this.rootPath = rootPath;
    this.context = context;
    this.detector = new ProjectDetector(rootPath);
    this.tsAnalyzer = new TypeScriptAnalyzer(rootPath);
    this.llmClient = new LLMClient();
  }

  async analyze(): Promise<GraphData> {
    // 1. 检测项目类型
    const projectDetection = await this.detector.detect();
    console.log('检测到项目类型:', projectDetection);

    // 2. 获取配置
    const config = vscode.workspace.getConfiguration('codeVisualizer');
    const excludePatterns = config.get<string[]>('excludePatterns', [
      '**/node_modules/**',
      '**/dist/**',
      '**/.git/**',
    ]);
    const maxFiles = config.get<number>('maxFiles', 500);

    // 3. 扫描文件
    const files = await this.scanFiles(excludePatterns, maxFiles);
    console.log(`扫描到 ${files.length} 个文件`);

    // 4. 分析文件
    const dependencies: Dependency[] = [];
    const nodes: Map<string, GraphNode> = new Map();

    for (const file of files) {
      const ext = path.extname(file);

      if (['.ts', '.tsx', '.js', '.jsx'].includes(ext)) {
        // TypeScript/JavaScript 分析
        const result = await this.tsAnalyzer.analyze(file);
        dependencies.push(...result.dependencies);

        if (!nodes.has(file)) {
          nodes.set(file, {
            id: file,
            label: path.basename(file),
            type: this.inferNodeType(file, projectDetection.type),
            filePath: file,
            language: ext.substring(1),
            projectType: projectDetection.type,
            data: {
              imports: result.dependencies.map(d => d.target),
              exports: result.exports || [],
            },
          });
        }
      }
      // TODO: Python 分析器
      // TODO: 其他语言 (tree-sitter)
    }

    // 5. LLM 分析 (可选)
    const config = vscode.workspace.getConfiguration('codeVisualizer');
    const enableLLM = config.get<string>('llmProvider', 'none') !== 'none';

    if (enableLLM && nodes.size > 0) {
      vscode.window.showInformationMessage('正在使用 LLM 分析代码功能...');

      // 读取代码文件
      const codeMap = new Map<string, string>();
      for (const [filePath] of nodes) {
        try {
          const code = fs.readFileSync(filePath, 'utf-8');
          codeMap.set(filePath, code);
        } catch (err) {
          console.error(`读取文件失败 ${filePath}:`, err);
        }
      }

      // 批量 LLM 分析
      const descriptions = await this.llmClient.batchAnalyzeNodes(
        Array.from(nodes.values()),
        codeMap
      );

      // 更新节点描述
      descriptions.forEach((description, filePath) => {
        const node = nodes.get(filePath);
        if (node) {
          node.description = description;
        }
      });
    }

    // 6. 构建图数据
    const edges: GraphEdge[] = this.buildEdges(dependencies, nodes);

    return {
      nodes: Array.from(nodes.values()),
      edges,
      projectType: projectDetection.type,
      metadata: {
        totalFiles: files.length,
        analyzedFiles: nodes.size,
        languages: this.getUniqueLanguages(nodes),
        timestamp: Date.now(),
      },
    };
  }

  private async scanFiles(excludePatterns: string[], maxFiles: number): Promise<string[]> {
    const files: string[] = [];
    const extensions = ['.ts', '.tsx', '.js', '.jsx', '.py', '.go', '.java', '.cpp'];

    const scanDir = (dir: string) => {
      if (files.length >= maxFiles) return;

      const entries = fs.readdirSync(dir, { withFileTypes: true });

      for (const entry of entries) {
        if (files.length >= maxFiles) break;

        const fullPath = path.join(dir, entry.name);
        const relativePath = path.relative(this.rootPath, fullPath);

        // 检查是否应该排除
        if (excludePatterns.some((pattern) => minimatch(relativePath, pattern))) {
          continue;
        }

        if (entry.isDirectory()) {
          scanDir(fullPath);
        } else if (entry.isFile()) {
          const ext = path.extname(entry.name);
          if (extensions.includes(ext)) {
            files.push(fullPath);
          }
        }
      }
    };

    scanDir(this.rootPath);
    return files;
  }

  private buildEdges(dependencies: Dependency[], nodes: Map<string, GraphNode>): GraphEdge[] {
    const edges: GraphEdge[] = [];
    const edgeSet = new Set<string>();

    for (const dep of dependencies) {
      // 解析目标文件路径
      const targetPath = this.resolveImportPath(dep.source, dep.target);

      if (targetPath && nodes.has(targetPath)) {
        const edgeId = `${dep.source}->${targetPath}`;
        if (!edgeSet.has(edgeId)) {
          edges.push({
            id: edgeId,
            source: dep.source,
            target: targetPath,
            type: dep.type,
          });
          edgeSet.add(edgeId);
        }
      }
    }

    return edges;
  }

  private resolveImportPath(sourceFile: string, importPath: string): string | null {
    // 相对路径导入
    if (importPath.startsWith('.')) {
      const sourceDir = path.dirname(sourceFile);
      let resolved = path.resolve(sourceDir, importPath);

      // 尝试添加扩展名
      const extensions = ['.ts', '.tsx', '.js', '.jsx', '.py'];
      for (const ext of extensions) {
        if (fs.existsSync(resolved + ext)) {
          return resolved + ext;
        }
      }

      // 尝试 index 文件
      if (fs.existsSync(path.join(resolved, 'index.ts'))) {
        return path.join(resolved, 'index.ts');
      }
      if (fs.existsSync(path.join(resolved, 'index.js'))) {
        return path.join(resolved, 'index.js');
      }

      if (fs.existsSync(resolved)) {
        return resolved;
      }
    }

    // TODO: 处理绝对路径和别名导入
    return null;
  }

  private inferNodeType(filePath: string, projectType: ProjectType): GraphNode['type'] {
    const fileName = path.basename(filePath).toLowerCase();
    const dirName = path.basename(path.dirname(filePath)).toLowerCase();

    // 科研项目特殊识别
    if (projectType === 'scientific') {
      if (fileName.includes('train')) return 'module';
      if (fileName.includes('model')) return 'model';
      if (fileName.includes('dataset')) return 'dataset';
    }

    // 前端组件
    if (fileName.includes('component') || dirName === 'components') {
      return 'component';
    }

    // API 路由
    if (fileName.includes('route') || fileName.includes('controller') || dirName === 'api') {
      return 'api';
    }

    return 'module';
  }

  private getUniqueLanguages(nodes: Map<string, GraphNode>): string[] {
    const languages = new Set<string>();
    for (const node of nodes.values()) {
      languages.add(node.language);
    }
    return Array.from(languages);
  }
}
