# 快速入门指南

## 📦 安装步骤

### 1. 安装依赖

```bash
# 安装根目录依赖
npm install

# 安装 Webview 前端依赖
cd webview
npm install
cd ..
```

### 2. 开发模式

#### 方式 A: 单独启动 (推荐)

```bash
# 终端 1: 监听插件后端变化
npm run watch:extension

# 终端 2: 监听 Webview 前端变化
npm run watch:webview

# 按 F5 在 VS Code 中启动调试
```

#### 方式 B: 同时启动

```bash
npm run watch

# 然后按 F5 启动调试
```

### 3. 构建生产版本

```bash
npm run build
```

## 🧪 测试插件

### 启动调试

1. 在 VS Code 中打开项目
2. 按 `F5` 或点击 "Run" → "Start Debugging"
3. 新的 VS Code 窗口会打开 (Extension Development Host)
4. 在新窗口中打开一个测试项目

### 运行命令

1. 按 `Ctrl+Shift+P` (Mac: `Cmd+Shift+P`)
2. 输入 "显示代码依赖图"
3. 等待分析完成

### 查看结果

- 可视化图表会显示在 Webview 面板中
- 可以拖拽、缩放、点击节点查看详情
- 右上角显示项目统计信息

## ⚙️ 配置 LLM (可选)

### 启用 OpenAI

1. 打开设置: `Ctrl+,` (Mac: `Cmd+,`)
2. 搜索 "Code Visualizer"
3. 设置:
   - `Llm Provider`: 选择 "openai"
   - `Llm Api Key`: 输入你的 OpenAI API Key

或者在 `settings.json` 中添加:

\`\`\`json
{
  "codeVisualizer.llmProvider": "openai",
  "codeVisualizer.llmApiKey": "sk-your-api-key-here"
}
\`\`\`

## 🐛 调试技巧

### 查看插件日志

1. 打开调试控制台: `View` → `Debug Console`
2. 查看 `console.log()` 输出

### 查看 Webview 日志

1. 在 Webview 面板右键
2. 选择 "打开开发者工具"
3. 查看 Console 标签

### 常见问题

#### 问题: "Cannot find module 'ts-morph'"

**解决**: 运行 `npm install`

#### 问题: Webview 显示空白

**解决**:
1. 检查 `webview/dist/` 目录是否存在
2. 运行 `npm run build:webview`
3. 重启调试会话

#### 问题: 分析失败

**解决**:
1. 检查项目是否包含 TypeScript/JavaScript 文件
2. 查看调试控制台的错误信息
3. 确认文件权限

## 📝 测试清单

### 基础功能测试

- [ ] 打开小型 TypeScript 项目 (<50 文件)
- [ ] 执行 "显示代码依赖图" 命令
- [ ] 验证图表正确显示
- [ ] 点击节点,检查详情面板
- [ ] 拖拽和缩放图表
- [ ] 检查项目类型识别 (顶部控制栏)

### 项目类型测试

- [ ] 测试 React 前端项目
- [ ] 测试 Express 后端项目
- [ ] 测试全栈 Monorepo
- [ ] 测试 Python 科研项目 (未来)

### LLM 功能测试

- [ ] 配置 OpenAI API Key
- [ ] 启用 LLM
- [ ] 重新分析项目
- [ ] 验证节点显示功能描述

### 边界情况测试

- [ ] 空项目
- [ ] 单文件项目
- [ ] 大型项目 (>500 文件)
- [ ] 包含循环依赖的项目
- [ ] 包含动态 import 的代码

## 🚀 发布插件

### 打包为 .vsix

```bash
# 安装 vsce
npm install -g @vscode/vsce

# 打包
vsce package

# 输出: code-visualizer-0.1.0.vsix
```

### 本地安装

```bash
code --install-extension code-visualizer-0.1.0.vsix
```

### 发布到 Marketplace (未来)

```bash
# 创建 Personal Access Token
# https://dev.azure.com/

# 登录
vsce login <publisher-name>

# 发布
vsce publish
```

## 📚 相关文档

- [README.md](README.md) - 项目介绍
- [USAGE.md](USAGE.md) - 详细使用指南
- [CONTRIBUTING.md](CONTRIBUTING.md) - 开发文档
- [CODE_REVIEW.md](CODE_REVIEW.md) - 代码审查报告

## 💡 开发提示

### 修改代码后

1. 保存文件
2. watch 模式会自动重新编译
3. 在调试窗口按 `Ctrl+R` (Mac: `Cmd+R`) 重新加载插件
4. 或重启调试会话 (F5)

### 修改 Webview 代码后

1. Vite 会自动热重载
2. 或在 Webview 面板刷新 (右键 → Reload)

### 性能分析

```bash
# 构建时分析包大小
npm run build:extension -- --metafile=meta.json
```

---

**遇到问题?** 查看 [GitHub Issues](https://github.com/yourusername/code-visualizer/issues)
