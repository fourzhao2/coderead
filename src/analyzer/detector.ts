import * as fs from 'fs';
import * as path from 'path';
import { ProjectType, ProjectDetection } from '../types';

interface DetectionRule {
  pattern: RegExp | ((files: string[]) => boolean);
  weight: number;
}

export class ProjectDetector {
  private rootPath: string;

  constructor(rootPath: string) {
    this.rootPath = rootPath;
  }

  async detect(): Promise<ProjectDetection> {
    const files = this.listFilesRecursive(this.rootPath, 100); // 只扫描前100个文件

    const indicators = {
      frontend: [
        { pattern: /components?[\/\\].*\.(tsx|jsx|vue)$/i, weight: 10 },
        { pattern: (files: string[]) => this.hasPackageJsonDep(files, ['react', 'vue', 'angular']), weight: 8 },
        { pattern: /src[\/\\]pages?[\/\\]/i, weight: 6 },
        { pattern: /public[\/\\]index\.html$/i, weight: 5 },
        { pattern: /\.(css|scss|less)$/i, weight: 3 },
      ],
      backend: [
        { pattern: /controllers?[\/\\]/i, weight: 10 },
        { pattern: /routes?[\/\\].*\.(ts|js)$/i, weight: 9 },
        { pattern: /models?[\/\\]/i, weight: 8 },
        { pattern: /api[\/\\]/i, weight: 7 },
        { pattern: /middleware[\/\\]/i, weight: 6 },
        { pattern: (files: string[]) => this.hasPackageJsonDep(files, ['express', 'fastify', 'koa']), weight: 8 },
      ],
      scientific: [
        { pattern: /train\.py$/i, weight: 10 },
        { pattern: /model\.py$/i, weight: 9 },
        { pattern: /dataset\.py$/i, weight: 8 },
        { pattern: (files: string[]) => this.hasRequirementsDep(files, ['torch', 'tensorflow', 'numpy']), weight: 8 },
        { pattern: /config\.yaml$/i, weight: 5 },
        { pattern: /experiments?[\/\\]/i, weight: 6 },
      ],
      fullstack: [
        { pattern: /client[\/\\].*server[\/\\]/i, weight: 10 },
        { pattern: /frontend[\/\\].*backend[\/\\]/i, weight: 10 },
      ],
      library: [
        { pattern: /^src[\/\\]index\.(ts|js)$/i, weight: 5 },
        { pattern: /^lib[\/\\]/i, weight: 5 },
      ],
    };

    const scores: { type: ProjectType; score: number; features: string[] }[] = [];

    for (const [type, rules] of Object.entries(indicators)) {
      let score = 0;
      const features: string[] = [];

      for (const rule of rules) {
        if (typeof rule.pattern === 'function') {
          if (rule.pattern(files)) {
            score += rule.weight;
            features.push(`检测到 ${type} 特征`);
          }
        } else {
          const matches = files.filter((f) => rule.pattern.test(f));
          if (matches.length > 0) {
            score += rule.weight;
            features.push(`匹配 ${matches.length} 个文件`);
          }
        }
      }

      scores.push({ type: type as ProjectType, score, features });
    }

    // 排序并获取最高分
    scores.sort((a, b) => b.score - a.score);
    const best = scores[0];

    // 检查是否为全栈项目 (同时具有前端和后端特征)
    const frontendScore = scores.find(s => s.type === 'frontend')?.score || 0;
    const backendScore = scores.find(s => s.type === 'backend')?.score || 0;
    if (frontendScore > 15 && backendScore > 15) {
      return {
        type: 'fullstack',
        confidence: Math.min((frontendScore + backendScore) / 50, 1),
        features: ['前端和后端特征都很明显'],
      };
    }

    return {
      type: best.score > 0 ? best.type : 'library',
      confidence: Math.min(best.score / 50, 1),
      features: best.features,
    };
  }

  private listFilesRecursive(dir: string, maxFiles: number): string[] {
    const files: string[] = [];
    const queue = [dir];

    while (queue.length > 0 && files.length < maxFiles) {
      const current = queue.shift()!;

      try {
        const entries = fs.readdirSync(current, { withFileTypes: true });

        for (const entry of entries) {
          if (files.length >= maxFiles) break;

          const fullPath = path.join(current, entry.name);
          const relativePath = path.relative(this.rootPath, fullPath);

          // 排除常见目录
          if (['node_modules', 'dist', '.git', '__pycache__'].includes(entry.name)) {
            continue;
          }

          if (entry.isDirectory()) {
            queue.push(fullPath);
          } else {
            files.push(relativePath);
          }
        }
      } catch (err) {
        // 忽略无法访问的目录
      }
    }

    return files;
  }

  private hasPackageJsonDep(files: string[], dependencies: string[]): boolean {
    const packageJsonPath = path.join(this.rootPath, 'package.json');
    if (!fs.existsSync(packageJsonPath)) return false;

    try {
      const content = fs.readFileSync(packageJsonPath, 'utf-8');
      const pkg = JSON.parse(content);
      const allDeps = {
        ...pkg.dependencies,
        ...pkg.devDependencies,
      };

      return dependencies.some((dep) => dep in allDeps);
    } catch {
      return false;
    }
  }

  private hasRequirementsDep(files: string[], dependencies: string[]): boolean {
    const reqPath = path.join(this.rootPath, 'requirements.txt');
    if (!fs.existsSync(reqPath)) return false;

    try {
      const content = fs.readFileSync(reqPath, 'utf-8');
      return dependencies.some((dep) => content.includes(dep));
    } catch {
      return false;
    }
  }
}
