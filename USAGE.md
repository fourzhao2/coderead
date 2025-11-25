# Code Visualizer 使用指南

## 📚 目录
- [快速开始](#快速开始)
- [功能详解](#功能详解)
- [配置说明](#配置说明)
- [常见问题](#常见问题)
- [最佳实践](#最佳实践)

## 快速开始

### 第一次使用

1. **安装插件**
   - 在 VS Code 扩展市场搜索 "Code Visualizer"
   - 或者从源码手动安装

2. **打开项目**
   - 在 VS Code 中打开任意代码项目

3. **启动分析**
   - 按 `Ctrl+Shift+P` (Mac: `Cmd+Shift+P`)
   - 输入 "显示代码依赖图"
   - 回车执行

4. **查看结果**
   - 等待几秒钟,可视化图表将自动显示
   - 可以拖拽/缩放查看不同区域
   - 点击节点查看详细信息

## 功能详解

### 1. 项目类型自动识别

插件会自动分析项目结构并识别类型:

#### 前端项目 🎨
**识别条件**:
- 存在 `components/` 目录
- `package.json` 包含 react/vue/angular
- 存在 `.tsx/.vue` 文件

**优化行为**:
- 组件层级从上到下展示
- 重点标注组件模块
- 分析 props 传递关系

#### 后端项目 ⚙️
**识别条件**:
- 存在 `routes/`, `controllers/`, `models/` 目录
- `package.json` 包含 express/fastify/koa

**优化行为**:
- API 路由从左到右展示
- 突出显示控制器和路由
- 追踪数据流向

#### 科研项目 🔬
**识别条件**:
- 存在 `train.py`, `model.py`, `dataset.py`
- `requirements.txt` 包含 torch/tensorflow

**优化行为**:
- 数据流管线可视化
- 特殊图标标记:
  - 🚀 训练入口
  - 🧠 模型定义
  - 📊 数据加载
  - ⚙️ 配置文件

#### 全栈项目 🔄
**识别条件**:
- 同时具备前端和后端特征
- 存在 `client/` 和 `server/` 目录

**优化行为**:
- 分层展示前后端模块
- 标注 API 调用关系

### 2. 可视化交互

#### 图表操作
- **拖拽**: 鼠标左键拖动节点或画布
- **缩放**: 鼠标滚轮或使用右下角控制按钮
- **适应屏幕**: 点击 "Fit View" 按钮

#### 节点交互
- **点击节点**: 在右侧显示详情面板
- **节点样式**: 不同类型用不同图标和颜色
- **连线动画**: import 关系用动画连线

#### 详情面板
显示节点的完整信息:
- 📄 文件路径 (点击可跳转)
- 🎯 功能说明 (LLM 生成)
- 📦 依赖模块列表
- 📤 导出内容列表
- 💻 代码片段预览
- ⚡ 函数列表
- 🔷 类列表

### 3. LLM 功能描述

启用 LLM 后,插件会自动为每个模块生成功能描述。

#### 配置 OpenAI

```json
{
  "codeVisualizer.llmProvider": "openai",
  "codeVisualizer.llmApiKey": "sk-xxxx"
}
```

#### 工作原理

1. **静态分析**: 使用 ts-morph 提取代码结构
2. **批量处理**: 一次请求分析多个文件 (节省 30% token)
3. **LLM 理解**: 调用 OpenAI API 生成功能描述
4. **缓存优化**: 文件未修改时直接使用缓存结果

#### 描述示例

```typescript
// auth.js
export function login(username, password) {
  return authenticateUser(username, password);
}

// LLM 生成描述:
// "用户认证模块: 处理登录逻辑,验证用户名和密码"
```

#### Token 消耗

| 项目规模 | 文件数 | 预估 Token | 成本 (GPT-3.5) |
|---------|--------|-----------|---------------|
| 小型 | 10-50 | 5K-20K | $0.01-0.04 |
| 中型 | 50-200 | 20K-80K | $0.04-0.16 |
| 大型 | 200-500 | 80K-200K | $0.16-0.40 |

## 配置说明

### 完整配置项

```json
{
  // ========== 项目类型 ==========
  // 可选值: "auto" | "frontend" | "backend" | "fullstack" | "scientific"
  "codeVisualizer.projectType": "auto",

  // ========== LLM 设置 ==========
  // 可选值: "openai" | "claude" | "none"
  "codeVisualizer.llmProvider": "none",

  // OpenAI API Key
  "codeVisualizer.llmApiKey": "",

  // ========== 分析范围 ==========
  // 排除的文件模式 (支持 glob 语法)
  "codeVisualizer.excludePatterns": [
    "**/node_modules/**",
    "**/dist/**",
    "**/build/**",
    "**/.git/**",
    "**/coverage/**",
    "**/__pycache__/**"
  ],

  // 最大分析文件数
  "codeVisualizer.maxFiles": 500,

  // ========== 分析粒度 ==========
  // 可选值: "file" | "function" | "mixed"
  "codeVisualizer.analysisDepth": "mixed"
}
```

### 推荐配置

#### 小型项目 (<100 文件)
```json
{
  "codeVisualizer.maxFiles": 200,
  "codeVisualizer.llmProvider": "openai",
  "codeVisualizer.analysisDepth": "mixed"
}
```

#### 大型项目 (>500 文件)
```json
{
  "codeVisualizer.maxFiles": 500,
  "codeVisualizer.llmProvider": "none",
  "codeVisualizer.analysisDepth": "file",
  "codeVisualizer.excludePatterns": [
    "**/node_modules/**",
    "**/dist/**",
    "**/tests/**",
    "**/examples/**"
  ]
}
```

#### 科研项目
```json
{
  "codeVisualizer.projectType": "scientific",
  "codeVisualizer.llmProvider": "openai",
  "codeVisualizer.maxFiles": 100
}
```

## 常见问题

### Q1: 分析时间太长怎么办?

**解决方案**:
1. 减少 `maxFiles` 配置值
2. 添加更多排除模式到 `excludePatterns`
3. 禁用 LLM (`llmProvider: "none"`)
4. 使用 `analysisDepth: "file"` 只分析文件级别

### Q2: 图表太复杂看不清?

**解决方案**:
1. 使用鼠标滚轮缩放查看局部
2. 点击 "Fit View" 按钮自动适应
3. 添加排除模式,减少分析文件数
4. 未来版本会支持搜索/过滤功能

### Q3: LLM 分析失败?

**可能原因**:
- API Key 未配置或无效
- 网络连接问题
- API 配额用尽

**解决方案**:
1. 检查 API Key 是否正确
2. 查看 VS Code 输出面板的错误信息
3. 暂时禁用 LLM 功能

### Q4: 某些文件没有被分析?

**可能原因**:
- 文件在 `excludePatterns` 中
- 超过 `maxFiles` 限制
- 文件类型不支持

**解决方案**:
1. 检查排除模式配置
2. 增加 `maxFiles` 值
3. 查看支持的文件类型列表

### Q5: 依赖关系不准确?

**可能原因**:
- 使用了别名导入 (如 `@/components`)
- 动态 import 无法静态分析
- 第三方库依赖未处理

**改进计划**:
- 支持 tsconfig.json 路径别名解析
- 支持 webpack/vite alias 配置
- 过滤第三方库依赖

## 最佳实践

### 1. 定期更新分析

代码变更后,重新运行分析:
```
Ctrl+Shift+P → "显示代码依赖图"
```

### 2. 合理配置排除模式

排除不必要的文件可以提升性能:
```json
{
  "codeVisualizer.excludePatterns": [
    "**/node_modules/**",
    "**/test/**",
    "**/docs/**",
    "**/*.spec.ts",
    "**/*.test.js"
  ]
}
```

### 3. 按需启用 LLM

- 小型项目: 启用 LLM,获得详细描述
- 大型项目: 禁用 LLM,提升分析速度
- 原型项目: 可选启用,了解代码结构

### 4. 利用详情面板

点击节点查看:
- 完整依赖列表 → 了解模块耦合度
- 导出内容 → 查看模块提供的功能
- 代码片段 → 快速预览实现

### 5. 结合其他工具

- **VS Code 原生功能**: 使用 "Go to Definition" 深入代码
- **Git History**: 查看模块历史变更
- **Code Lens**: 查看引用关系

---

**更多问题?** 请访问 [GitHub Issues](https://github.com/yourusername/code-visualizer/issues)
