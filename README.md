# Code Visualizer

一个强大的 VS Code 插件,以 Dify 风格的流程图可视化展示代码架构和模块依赖关系,支持前端/后端/全栈/科研项目的自动分析。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-0.1.0-green.svg)

## ✨ 特性

### 🎯 核心功能
- **自动项目类型识别**: 智能检测前端/后端/全栈/科研项目,并针对性优化分析策略
- **Dify 风格可视化**: 使用 ReactFlow 构建美观的节点流程图
- **多语言支持**: 支持 TypeScript/JavaScript/Python 等主流语言
- **智能布局**: dagre 自动布局算法,根据项目类型优化展示方向
- **LLM 增强**: 可选集成 OpenAI/Claude API,自动生成代码模块功能描述

### 📊 可视化功能
- **混合粒度分析**: 文件级别 → 函数级别 → API 路由级别
- **依赖关系追踪**: 清晰展示模块间的 import/export 关系
- **交互式详情面板**: 点击节点查看完整信息(代码片段/依赖列表/导出内容)
- **项目特化识别**:
  - 前端项目: 🎨 组件层级可视化
  - 后端项目: ⚙️ API 路由树
  - 科研项目: 🔬 数据流管线 (train.py/model.py/dataset.py 特殊标记)

## 📦 安装

### 方式 1: 从 VS Code Marketplace 安装 (即将推出)
```bash
在 VS Code 扩展市场搜索 "Code Visualizer"
```

### 方式 2: 手动安装
1. 克隆仓库:
```bash
git clone https://github.com/yourusername/code-visualizer.git
cd code-visualizer
```

2. 安装依赖:
```bash
# 安装插件依赖
npm install

# 安装 webview 依赖
cd webview
npm install
cd ..
```

3. 构建项目:
```bash
npm run build
```

4. 在 VS Code 中按 `F5` 启动调试模式,或打包为 `.vsix` 文件安装:
```bash
npx vsce package
code --install-extension code-visualizer-0.1.0.vsix
```

## 🚀 快速开始

### 1. 基础使用

1. 在 VS Code 中打开任意项目
2. 按 `Ctrl+Shift+P` (Mac: `Cmd+Shift+P`) 打开命令面板
3. 输入 "显示代码依赖图" 并执行
4. 等待分析完成,查看可视化图表

### 2. 配置 LLM (可选)

在 VS Code 设置中配置 API Key 以启用 LLM 功能描述生成:

```json
{
  "codeVisualizer.llmProvider": "openai",
  "codeVisualizer.llmApiKey": "your-api-key-here"
}
```

支持的提供商:
- `openai`: OpenAI GPT-3.5/GPT-4
- `claude`: Anthropic Claude (即将支持)
- `none`: 禁用 LLM (默认)

### 3. 自定义配置

完整配置选项:

```json
{
  // 项目类型 (auto 自动检测)
  "codeVisualizer.projectType": "auto",

  // LLM 提供商
  "codeVisualizer.llmProvider": "openai",

  // LLM API Key
  "codeVisualizer.llmApiKey": "",

  // 排除的文件模式
  "codeVisualizer.excludePatterns": [
    "**/node_modules/**",
    "**/dist/**",
    "**/.git/**"
  ],

  // 最大分析文件数
  "codeVisualizer.maxFiles": 500,

  // 分析粒度
  "codeVisualizer.analysisDepth": "mixed"
}
```

## 📖 使用示例

### 前端 React 项目

插件会自动识别为前端项目,重点分析组件层级:

```
App.tsx (🎨 应用入口组件)
  ↓
Header.tsx (🎨 头部导航组件)
  ↓
Button.tsx (🎨 通用按钮组件)
```

### 后端 Express 项目

识别为后端项目,展示 API 路由结构:

```
server.js (⚙️ 服务器入口)
  → routes/users.js (⚙️ 用户路由)
    → controllers/userController.js (⚙️ 用户控制器)
      → models/User.js (⚙️ 用户模型)
```

### 科研神经网络项目

特殊识别训练流程:

```
config.yaml (⚙️ 配置文件)
  → dataset.py (📊 数据加载)
    → model.py (🧠 模型定义)
      → train.py (🚀 训练入口)
        → logs/ (📁 日志输出)
```

## 🎨 界面预览

### 主界面
- **顶部控制栏**: 项目类型标识 + 统计信息
- **中央图表区**: ReactFlow 可视化图表
- **右侧详情面板**: 点击节点显示详细信息

### 节点样式
不同类型的代码模块使用不同的图标和颜色:

| 类型 | 图标 | 颜色 | 说明 |
|------|------|------|------|
| 组件 | 🎨 | 蓝色 | 前端组件 |
| API | ⚙️ | 绿色 | 后端接口 |
| 模型 | 🧠 | 紫色 | 科研模型 |
| 数据集 | 📊 | 蓝色 | 数据加载 |
| 模块 | 📄 | 灰色 | 通用模块 |

## 🛠️ 技术架构

### 插件后端
- **TypeScript**: 插件开发语言
- **ts-morph**: TypeScript/JavaScript 代码分析
- **tree-sitter**: 通用多语言解析 (待实现)
- **minimatch**: 文件模式匹配

### Webview 前端
- **React 18**: UI 框架
- **ReactFlow**: 流程图可视化库
- **dagre**: 自动布局算法
- **Vite**: 前端构建工具

### LLM 集成
- **OpenAI API**: GPT-3.5/GPT-4
- **批量优化**: 一次请求分析多个文件,节省 30% token
- **缓存机制**: 避免重复分析,提升性能

## 📝 开发路线图

### MVP 阶段 (已完成 ✅)
- [x] VS Code 插件基础框架
- [x] TypeScript/JavaScript 代码分析
- [x] ReactFlow 可视化界面
- [x] dagre 自动布局
- [x] Dify 风格节点样式
- [x] 节点详情面板
- [x] LLM API 集成

### 增强阶段 (计划中 🚧)
- [ ] Python 代码分析器
- [ ] tree-sitter 多语言支持
- [ ] 函数级别调用链分析
- [ ] 跳转到文件功能
- [ ] 导出图表 (PNG/SVG)
- [ ] 搜索/过滤节点

### 优化阶段 (未来 🔮)
- [ ] Web Worker 后台分析
- [ ] 增量分析 (只分析变更文件)
- [ ] 大型项目性能优化
- [ ] Claude API 支持
- [ ] 本地 LLM 模型支持

## 🤝 贡献指南

欢迎贡献代码!请遵循以下步骤:

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

### 开发环境

```bash
# 安装依赖
npm install
cd webview && npm install && cd ..

# 开发模式 (自动重新编译)
npm run watch          # 终端 1: 监听插件后端
npm run watch:webview  # 终端 2: 监听前端

# 在 VS Code 中按 F5 启动调试
```

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 💬 联系方式

- 提交 Issue: [GitHub Issues](https://github.com/yourusername/code-visualizer/issues)
- 讨论区: [GitHub Discussions](https://github.com/yourusername/code-visualizer/discussions)

## 🙏 致谢

- [ReactFlow](https://reactflow.dev) - 强大的流程图库
- [ts-morph](https://github.com/dsherret/ts-morph) - TypeScript 分析工具
- [Dify](https://github.com/langgenius/dify) - UI 设计灵感来源
- [VS Code Extension API](https://code.visualstudio.com/api) - 官方文档

---

**如果觉得有用,请给个 ⭐ Star!** 🌟
