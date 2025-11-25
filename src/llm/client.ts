import * as vscode from 'vscode';
import { GraphNode } from '../types';

/**
 * LLM 提供商接口
 */
export interface LLMProvider {
  analyze(code: string, filePath: string): Promise<string>;
  batchAnalyze(files: Array<{ path: string; content: string }>): Promise<Map<string, string>>;
}

/**
 * LLM 客户端管理器
 */
export class LLMClient {
  private provider: LLMProvider | null = null;
  private cache: Map<string, string> = new Map();

  constructor() {
    this.initializeProvider();
  }

  private initializeProvider() {
    const config = vscode.workspace.getConfiguration('codeVisualizer');
    const providerName = config.get<string>('llmProvider', 'none');
    const apiKey = config.get<string>('llmApiKey', '');

    if (providerName === 'none' || !apiKey) {
      console.log('LLM 功能未启用');
      return;
    }

    switch (providerName) {
      case 'openai':
        this.provider = new OpenAIProvider(apiKey);
        break;
      case 'claude':
        this.provider = new ClaudeProvider(apiKey);
        break;
      default:
        console.warn(`未知的 LLM 提供商: ${providerName}`);
    }
  }

  async analyzeNode(node: GraphNode, code: string): Promise<string> {
    if (!this.provider) {
      return '';
    }

    // 检查缓存
    const cacheKey = this.getCacheKey(node.filePath, code);
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    try {
      const description = await this.provider.analyze(code, node.filePath);
      this.cache.set(cacheKey, description);
      return description;
    } catch (error) {
      console.error('LLM 分析失败:', error);
      return '';
    }
  }

  async batchAnalyzeNodes(
    nodes: GraphNode[],
    codeMap: Map<string, string>
  ): Promise<Map<string, string>> {
    if (!this.provider) {
      return new Map();
    }

    // 过滤已缓存的节点
    const filesToAnalyze = nodes
      .filter((node) => {
        const code = codeMap.get(node.filePath);
        if (!code) return false;
        const cacheKey = this.getCacheKey(node.filePath, code);
        return !this.cache.has(cacheKey);
      })
      .map((node) => ({
        path: node.filePath,
        content: codeMap.get(node.filePath)!,
      }));

    if (filesToAnalyze.length === 0) {
      // 全部命中缓存
      const results = new Map<string, string>();
      nodes.forEach((node) => {
        const code = codeMap.get(node.filePath);
        if (code) {
          const cacheKey = this.getCacheKey(node.filePath, code);
          const cached = this.cache.get(cacheKey);
          if (cached) {
            results.set(node.filePath, cached);
          }
        }
      });
      return results;
    }

    try {
      const results = await this.provider.batchAnalyze(filesToAnalyze);

      // 更新缓存
      results.forEach((description, filePath) => {
        const code = codeMap.get(filePath);
        if (code) {
          const cacheKey = this.getCacheKey(filePath, code);
          this.cache.set(cacheKey, description);
        }
      });

      return results;
    } catch (error) {
      console.error('批量 LLM 分析失败:', error);
      return new Map();
    }
  }

  private getCacheKey(filePath: string, code: string): string {
    // 使用文件路径和代码内容的哈希作为缓存键
    const hash = this.simpleHash(code);
    return `${filePath}:${hash}`;
  }

  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }
}

/**
 * OpenAI Provider
 */
class OpenAIProvider implements LLMProvider {
  private apiKey: string;
  private baseURL = 'https://api.openai.com/v1';
  private maxRetries = 2; // 最多重试2次

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  /**
   * 带重试的 fetch 请求
   */
  private async fetchWithRetry(
    url: string,
    options: RequestInit,
    timeout: number,
    retries: number = this.maxRetries
  ): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // 如果是速率限制错误 (429) 且还有重试次数,等待后重试
      if (response.status === 429 && retries > 0) {
        clearTimeout(timeoutId);
        const retryAfter = parseInt(response.headers.get('Retry-After') || '2', 10);
        console.log(`速率限制,等待 ${retryAfter} 秒后重试...`);
        await this.sleep(retryAfter * 1000);
        return this.fetchWithRetry(url, options, timeout, retries - 1);
      }

      // 如果是服务器错误 (>=500) 且还有重试次数,重试
      if (response.status >= 500 && retries > 0) {
        clearTimeout(timeoutId);
        console.log(`服务器错误 ${response.status},1秒后重试...`);
        await this.sleep(1000);
        return this.fetchWithRetry(url, options, timeout, retries - 1);
      }

      return response;
    } catch (error: any) {
      clearTimeout(timeoutId);

      // 超时错误
      if (error.name === 'AbortError') {
        throw new Error('请求超时');
      }

      // 网络错误且还有重试次数
      if (retries > 0) {
        console.log('网络错误,1秒后重试...');
        await this.sleep(1000);
        return this.fetchWithRetry(url, options, timeout, retries - 1);
      }

      throw error;
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async analyze(code: string, filePath: string): Promise<string> {
    const prompt = this.buildPrompt(code, filePath);

    try {
      const response = await this.fetchWithRetry(
        `${this.baseURL}/chat/completions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
              {
                role: 'system',
                content: '你是一个代码分析助手,负责生成简洁的模块功能描述(不超过50字)。',
              },
              { role: 'user', content: prompt },
            ],
            max_tokens: 100,
            temperature: 0.3,
          }),
        },
        30000 // 30秒超时
      );

      if (!response.ok) {
        throw new Error(`OpenAI API 错误: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content?.trim() || '';
    } catch (error: any) {
      console.error('LLM 分析失败:', filePath, error.message);
      throw error;
    }
  }

  async batchAnalyze(files: Array<{ path: string; content: string }>): Promise<Map<string, string>> {
    // 批量分析 (合并多个文件到一个请求)
    const batchPrompt = this.buildBatchPrompt(files);

    // 批量分析需要更长时间: 至少60秒,每个文件额外10秒
    const timeout = Math.max(60000, files.length * 10000);

    try {
      const response = await this.fetchWithRetry(
        `${this.baseURL}/chat/completions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
              {
                role: 'system',
                content:
                  '你是一个代码分析助手。为每个文件生成简洁的功能描述(不超过50字)。以JSON格式返回: {"文件路径": "描述"}',
              },
              { role: 'user', content: batchPrompt },
            ],
            max_tokens: files.length * 80,
            temperature: 0.3,
          }),
        },
        timeout
      );

      if (!response.ok) {
        throw new Error(`OpenAI API 错误: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content?.trim() || '{}';

      // 解析 JSON 响应
      try {
        const parsed = JSON.parse(content);
        return new Map(Object.entries(parsed));
      } catch (parseError) {
        console.error('解析 LLM 响应失败:', parseError);
        return new Map();
      }
    } catch (error: any) {
      console.error(`批量 LLM 分析失败 (${files.length} 个文件):`, error.message);
      throw error;
    }
  }

  private buildPrompt(code: string, filePath: string): string {
    return `分析以下代码文件的功能(不超过50字):

文件: ${filePath}

代码:
\`\`\`
${code.substring(0, 2000)}
\`\`\`

请用中文简洁描述这个模块的主要功能。`;
  }

  private buildBatchPrompt(files: Array<{ path: string; content: string }>): string {
    const filesText = files
      .map((f, i) => {
        return `文件 ${i + 1}: ${f.path}
\`\`\`
${f.content.substring(0, 1500)}
\`\`\``;
      })
      .join('\n\n');

    return `分析以下代码文件,为每个文件生成简洁的功能描述(不超过50字):

${filesText}

以 JSON 格式返回: {"文件路径": "描述"}`;
  }
}

/**
 * Claude Provider (占位实现)
 */
class ClaudeProvider implements LLMProvider {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async analyze(code: string, filePath: string): Promise<string> {
    // TODO: 实现 Claude API 调用
    return '';
  }

  async batchAnalyze(files: Array<{ path: string; content: string }>): Promise<Map<string, string>> {
    // TODO: 实现 Claude 批量分析
    return new Map();
  }
}
