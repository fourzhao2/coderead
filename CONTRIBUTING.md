# 开发指南

本文档面向希望为 Code Visualizer 贡献代码的开发者。

## 🏗️ 项目结构

```
code-visualizer/
├── src/                          # 插件后端 (Node.js 环境)
│   ├── extension.ts              # 插件入口
│   ├── types.ts                  # 类型定义
│   ├── analyzer/                 # 代码分析模块
│   │   ├── projectAnalyzer.ts    # 项目分析器
│   │   ├── detector.ts           # 项目类型检测
│   │   └── typescript.ts         # TS/JS 分析器
│   ├── llm/                      # LLM 集成
│   │   └── client.ts             # LLM 客户端
│   └── webview/
│       └── provider.ts           # Webview 提供者
├── webview/                      # React 前端 (浏览器环境)
│   ├── src/
│   │   ├── App.tsx               # 主应用
│   │   ├── types.ts              # 前端类型
│   │   ├── components/           # React 组件
│   │   │   ├── GraphView.tsx     # 图表视图
│   │   │   ├── NodeTypes.tsx     # 自定义节点
│   │   │   ├── DetailPanel.tsx   # 详情面板
│   │   │   └── Controls.tsx      # 控制栏
│   │   └── utils/
│   │       └── layout.ts         # 布局算法
│   ├── package.json
│   └── vite.config.ts
├── dist/                         # 构建输出
├── package.json                  # 插件配置
├── tsconfig.json                 # TypeScript 配置
└── README.md
```

## 🛠️ 开发环境设置

### 前置要求
- Node.js 18+
- npm 8+
- VS Code 1.85+

### 安装依赖

```bash
# 根目录依赖
npm install

# Webview 依赖
cd webview
npm install
cd ..
```

### 开发模式

```bash
# 终端 1: 监听插件后端
npm run watch:extension

# 终端 2: 监听 Webview 前端
npm run watch:webview

# 在 VS Code 中按 F5 启动调试
```

### 构建

```bash
# 完整构建
npm run build

# 只构建插件
npm run build:extension

# 只构建 Webview
npm run build:webview
```

### 打包发布

```bash
# 安装 vsce
npm install -g vsce

# 打包为 .vsix
vsce package

# 安装到 VS Code
code --install-extension code-visualizer-0.1.0.vsix
```

## 📝 代码规范

### TypeScript 规范
- 使用严格模式 (`strict: true`)
- 优先使用接口 (interface) 而非类型别名
- 为所有函数添加返回类型
- 使用 async/await 而非 Promise.then()

### 命名约定
- 文件名: camelCase (如 `projectAnalyzer.ts`)
- 类名: PascalCase (如 `ProjectAnalyzer`)
- 函数/变量: camelCase (如 `analyzeProject`)
- 常量: UPPER_SNAKE_CASE (如 `MAX_FILES`)

### 注释规范
```typescript
/**
 * 分析项目代码结构
 * @param rootPath 项目根路径
 * @returns 图数据结构
 */
async analyze(rootPath: string): Promise<GraphData> {
  // 实现...
}
```

## 🧩 架构设计

### 插件后端 (Extension Host)

#### 职责
- 文件系统访问
- 代码静态分析
- LLM API 调用
- Webview 管理

#### 关键类

**ProjectAnalyzer** - 项目分析器
```typescript
class ProjectAnalyzer {
  async analyze(): Promise<GraphData> {
    // 1. 检测项目类型
    // 2. 扫描文件
    // 3. 分析依赖关系
    // 4. LLM 增强 (可选)
    // 5. 返回图数据
  }
}
```

**TypeScriptAnalyzer** - TS/JS 分析器
```typescript
class TypeScriptAnalyzer {
  async analyze(filePath: string): Promise<{
    dependencies: Dependency[];
    exports: string[];
  }> {
    // 使用 ts-morph 解析代码
  }
}
```

**LLMClient** - LLM 客户端
```typescript
class LLMClient {
  async batchAnalyzeNodes(
    nodes: GraphNode[],
    codeMap: Map<string, string>
  ): Promise<Map<string, string>> {
    // 批量调用 LLM API
    // 缓存结果
  }
}
```

### Webview 前端 (React)

#### 职责
- 图表渲染
- 用户交互
- 状态管理
- 与插件通信

#### 关键组件

**App** - 主应用
```tsx
function App() {
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  // 监听插件消息
  useEffect(() => {
    window.addEventListener('message', handleMessage);
  }, []);

  return (
    <div>
      <Controls />
      <GraphView onNodeClick={setSelectedNode} />
      {selectedNode && <DetailPanel node={selectedNode} />}
    </div>
  );
}
```

**GraphView** - 图表视图
```tsx
function GraphView({ graphData, onNodeClick }: GraphViewProps) {
  // 转换为 ReactFlow 格式
  const { nodes, edges } = useMemo(() => {
    return getLayoutedElements(graphData.nodes, graphData.edges);
  }, [graphData]);

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodeClick={onNodeClick}
    />
  );
}
```

### 通信机制

**插件 → Webview**
```typescript
// 插件端
panel.webview.postMessage({
  type: 'initGraph',
  data: graphData
});

// Webview 端
window.addEventListener('message', (event) => {
  const message = event.data;
  if (message.type === 'initGraph') {
    setGraphData(message.data);
  }
});
```

**Webview → 插件**
```typescript
// Webview 端
vscode.postMessage({
  command: 'openFile',
  filePath: '/path/to/file.ts'
});

// 插件端
panel.webview.onDidReceiveMessage((message) => {
  if (message.command === 'openFile') {
    vscode.workspace.openTextDocument(message.filePath);
  }
});
```

## 🧪 测试

### 手动测试清单

#### 基础功能
- [ ] 打开项目并执行分析命令
- [ ] 检查图表正确渲染
- [ ] 验证项目类型识别准确
- [ ] 测试节点点击交互
- [ ] 验证详情面板显示正确

#### TypeScript 项目
- [ ] 分析 React 项目
- [ ] 分析 Express 项目
- [ ] 分析 Monorepo 项目

#### Python 项目 (未来)
- [ ] 分析 Flask 项目
- [ ] 分析 PyTorch 训练代码

#### LLM 功能
- [ ] 配置 OpenAI API Key
- [ ] 验证功能描述生成
- [ ] 测试批量分析性能
- [ ] 验证缓存机制

#### 边界情况
- [ ] 空项目
- [ ] 单文件项目
- [ ] 大型项目 (>500 文件)
- [ ] 循环依赖
- [ ] 动态 import

## 🐛 调试技巧

### VS Code 调试

1. 打开 `Run and Debug` 面板
2. 选择 "Run Extension"
3. 按 F5 启动调试
4. 在新窗口中打开测试项目

### 查看日志

```typescript
// 插件端
console.log('调试信息'); // 输出到调试控制台

// Webview 端
console.log('调试信息'); // 输出到开发者工具控制台 (F12)
```

### Webview 开发者工具

- 在 Webview 面板右键 → "打开开发者工具"
- 或使用命令: "Developer: Open Webview Developer Tools"

## 🔧 常见开发任务

### 添加新的代码分析器

1. 在 `src/analyzer/` 创建新文件 (如 `python.ts`)
2. 实现分析器接口:
```typescript
export class PythonAnalyzer {
  async analyze(filePath: string): Promise<{
    dependencies: Dependency[];
    exports: string[];
  }> {
    // 使用 Python AST 解析
  }
}
```
3. 在 `ProjectAnalyzer` 中集成

### 添加新的节点类型

1. 更新 `types.ts` 中的 `NodeType`
2. 在 `NodeTypes.tsx` 的 `getNodeStyle()` 添加样式
3. 在 `projectAnalyzer.ts` 的 `inferNodeType()` 添加识别逻辑

### 添加新的 LLM 提供商

1. 在 `src/llm/client.ts` 实现新的 Provider 类
2. 在 `LLMClient.initializeProvider()` 添加初始化逻辑
3. 更新 `package.json` 的配置选项

## 📚 参考资源

### VS Code 扩展开发
- [VS Code Extension API](https://code.visualstudio.com/api)
- [Webview API Guide](https://code.visualstudio.com/api/extension-guides/webview)

### 代码分析
- [ts-morph Documentation](https://ts-morph.com/)
- [TypeScript Compiler API](https://github.com/microsoft/TypeScript/wiki/Using-the-Compiler-API)
- [tree-sitter](https://tree-sitter.github.io/tree-sitter/)

### 可视化
- [ReactFlow Documentation](https://reactflow.dev/)
- [dagre Layout](https://github.com/dagrejs/dagre)

### LLM API
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)
- [Anthropic Claude API](https://docs.anthropic.com/claude/reference)

---

**有问题?** 在 GitHub Discussions 提问或查看现有 Issues!
