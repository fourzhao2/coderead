# Code Visualizer 运行指南

这份文档将指导你如何安装、构建和运行 Code Visualizer 插件。

---

## 📋 环境要求

在开始之前，请确保你的电脑已安装以下软件：

| 软件 | 最低版本 | 检查命令 |
|------|----------|----------|
| **Node.js** | 18.0+ | `node --version` |
| **npm** | 8.0+ | `npm --version` |
| **VS Code** | 1.85+ | `code --version` |

如果没有安装 Node.js，请访问 https://nodejs.org/ 下载安装。

---

## 🚀 快速开始 (3 步)

### 第 1 步：安装依赖

打开终端，进入项目目录，运行以下命令：

```bash
# 进入项目目录
cd d:\gal\coderead

# 安装插件后端依赖
npm install

# 安装 Webview 前端依赖
cd webview
npm install
cd ..
```

### 第 2 步：构建项目

```bash
# 构建整个项目（插件 + Webview）
npm run build
```

如果构建成功，你会看到：
- `dist/extension.js` - 插件后端代码
- `dist/webview.js` - Webview 前端代码
- `dist/webview.css` - Webview 样式

### 第 3 步：运行插件

1. **用 VS Code 打开项目**
   ```bash
   code d:\gal\coderead
   ```

2. **启动调试**
   - 按 `F5` 键
   - 或者点击左侧 "运行和调试" 图标 → 点击 "Run Extension"

3. **在新窗口中测试**
   - 一个新的 VS Code 窗口会打开（标题显示 "[Extension Development Host]"）
   - 在这个新窗口中打开任意代码项目

4. **执行命令**
   - 按 `Ctrl+Shift+P`（Mac: `Cmd+Shift+P`）
   - 输入 "显示代码依赖图"
   - 按回车执行

5. **查看结果**
   - 等待几秒钟，可视化图表会显示在一个新面板中
   - 可以拖拽、缩放、点击节点查看详情

---

## 📁 完整目录结构

```
d:\gal\coderead\
├── src\                      # 插件后端代码
│   ├── extension.ts          # 插件入口
│   ├── types.ts              # 类型定义
│   ├── analyzer\             # 代码分析模块
│   │   ├── projectAnalyzer.ts
│   │   ├── detector.ts
│   │   └── typescript.ts
│   ├── llm\                  # LLM 集成
│   │   └── client.ts
│   └── webview\
│       └── provider.ts
├── webview\                  # React 前端
│   ├── src\
│   │   ├── App.tsx
│   │   ├── components\
│   │   └── utils\
│   ├── package.json
│   └── vite.config.ts
├── dist\                     # 构建输出 (构建后生成)
├── package.json              # 主配置文件
├── tsconfig.json
└── README.md
```

---

## 🛠️ 开发模式

如果你想修改代码并实时看到效果，使用开发模式：

### 方式 1：两个终端 (推荐)

**终端 1 - 监听插件后端：**
```bash
cd d:\gal\coderead
npm run watch:extension
```

**终端 2 - 监听 Webview 前端：**
```bash
cd d:\gal\coderead\webview
npm run dev
```

**然后在 VS Code 中按 F5 启动调试**

### 方式 2：同时启动

```bash
cd d:\gal\coderead
npm run watch
```

> ⚠️ 注意：这种方式在 Windows 上可能有问题，推荐使用方式 1

### 代码修改后

1. 保存文件
2. watch 模式会自动重新编译
3. 在调试窗口按 `Ctrl+R`（Mac: `Cmd+R`）重新加载插件
4. 或者重启调试会话（按 F5）

---

## ⚙️ 配置 LLM（可选）

如果你想启用 AI 功能描述生成，需要配置 LLM API：

### 方法 1：VS Code 设置界面

1. 打开设置：`Ctrl+,`（Mac: `Cmd+,`）
2. 搜索 "Code Visualizer"
3. 设置以下选项：
   - **Llm Provider**: 选择 `openai`
   - **Llm Api Key**: 输入你的 OpenAI API Key

### 方法 2：settings.json

打开 VS Code 的 `settings.json`，添加：

```json
{
  "codeVisualizer.llmProvider": "openai",
  "codeVisualizer.llmApiKey": "sk-你的OpenAI密钥"
}
```

### API Key 获取

1. 访问 https://platform.openai.com/
2. 登录或注册账号
3. 进入 API Keys 页面
4. 创建新的 API Key

> 💡 如果不配置 LLM，插件仍然可以正常工作，只是不会显示 AI 生成的功能描述。

---

## 🔧 常见问题

### 问题 1：`npm install` 失败

**解决方案：**
```bash
# 清除 npm 缓存
npm cache clean --force

# 删除 node_modules 重新安装
rmdir /s /q node_modules
npm install
```

### 问题 2：找不到模块 "ts-morph"

**解决方案：**
```bash
cd d:\gal\coderead
npm install ts-morph
```

### 问题 3：Webview 显示空白

**解决方案：**
1. 确保已运行 `npm run build`
2. 检查 `dist/` 目录是否存在 `webview.js` 和 `webview.css`
3. 如果不存在，单独构建 webview：
   ```bash
   cd webview
   npm run build
   ```

### 问题 4：按 F5 没有反应

**解决方案：**
1. 确保用 VS Code 打开的是项目根目录 `d:\gal\coderead`
2. 创建调试配置文件 `.vscode/launch.json`：
   ```json
   {
     "version": "0.2.0",
     "configurations": [
       {
         "name": "Run Extension",
         "type": "extensionHost",
         "request": "launch",
         "args": [
           "--extensionDevelopmentPath=${workspaceFolder}"
         ]
       }
     ]
   }
   ```
3. 重启 VS Code

### 问题 5：分析失败或没有节点

**可能原因：**
- 项目中没有 TypeScript/JavaScript 文件
- 文件被排除在分析范围外

**解决方案：**
1. 检查配置中的 `excludePatterns`
2. 确保项目包含 `.ts`、`.tsx`、`.js`、`.jsx` 文件
3. 查看 VS Code 的 "调试控制台" 获取错误信息

### 问题 6：LLM 分析失败

**可能原因：**
- API Key 未配置或无效
- 网络连接问题
- API 配额用尽

**解决方案：**
1. 检查 API Key 是否正确
2. 检查网络连接
3. 暂时将 `llmProvider` 设为 `none` 禁用 LLM

---

## 📝 所有 npm 命令

| 命令 | 说明 |
|------|------|
| `npm install` | 安装依赖 |
| `npm run build` | 完整构建 |
| `npm run build:extension` | 只构建插件后端 |
| `npm run build:webview` | 只构建 Webview 前端 |
| `npm run watch` | 开发模式（同时监听） |
| `npm run watch:extension` | 监听插件后端 |
| `npm run lint` | 代码检查 |

---

## 📦 打包发布（可选）

如果你想将插件打包成 `.vsix` 文件分享给别人：

```bash
# 安装 vsce 工具
npm install -g @vscode/vsce

# 打包
vsce package

# 输出: code-visualizer-0.1.0.vsix
```

安装打包后的插件：
```bash
code --install-extension code-visualizer-0.1.0.vsix
```

---

## 🎯 使用提示

### 适合分析的项目
- ✅ TypeScript/JavaScript 项目
- ✅ React/Vue/Angular 前端项目
- ✅ Express/Fastify/Koa 后端项目
- ✅ Node.js 库项目

### 暂不支持
- ❌ Python 项目（计划中）
- ❌ Go/Java/C++ 项目（计划中）

### 最佳实践
1. **小项目**（<100 文件）：可以启用 LLM
2. **大项目**（>500 文件）：建议禁用 LLM，加快分析速度
3. **第一次使用**：先在小项目上测试

---

## 📞 获取帮助

如果遇到其他问题：

1. 查看 [CODE_REVIEW.md](CODE_REVIEW.md) - 代码审查报告
2. 查看 [QUICKSTART.md](QUICKSTART.md) - 快速入门指南
3. 查看 VS Code 的 "调试控制台" 获取错误日志
4. 在项目中提 Issue

---

## ✅ 检查清单

开始使用前，确保完成以下步骤：

- [ ] Node.js 18+ 已安装
- [ ] `npm install` 在根目录执行成功
- [ ] `npm install` 在 webview 目录执行成功
- [ ] `npm run build` 执行成功
- [ ] 用 VS Code 打开项目根目录
- [ ] 按 F5 能够启动调试窗口
- [ ] 在测试项目中执行 "显示代码依赖图" 命令

---

祝你使用愉快！🎉
