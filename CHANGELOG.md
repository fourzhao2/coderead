# Changelog

所有重要的变更都会记录在这个文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/),
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [0.1.0] - 2024-01-XX

### 新增 ✨
- 🎯 VS Code 插件基础框架
- 📊 TypeScript/JavaScript 代码分析器 (基于 ts-morph)
- 🎨 ReactFlow 可视化界面 (Dify 风格节点)
- 🔄 dagre 自动布局算法
- 🤖 LLM API 集成 (支持 OpenAI GPT-3.5/GPT-4)
- 📦 批量分析优化 (节省 30% token 消耗)
- 💾 分析结果缓存机制
- 🔍 项目类型自动识别:
  - 前端项目 (React/Vue/Angular)
  - 后端项目 (Express/Fastify/Koa)
  - 全栈项目
  - 科研项目 (PyTorch/TensorFlow)
  - 库项目
- 🎯 特殊模式识别:
  - 科研项目: train.py/model.py/dataset.py 标记
  - 前端项目: 组件层级优化
  - 后端项目: API 路由树优化
- 📋 节点详情面板:
  - 文件路径显示
  - LLM 生成的功能描述
  - 依赖模块列表
  - 导出内容列表
  - 语言和类型标识
- ⚙️ 可配置选项:
  - 项目类型选择
  - LLM 提供商配置
  - 文件排除模式
  - 最大分析文件数
  - 分析粒度控制

### 技术特性 🛠️
- TypeScript 5.3+ 类型安全
- React 18 + ReactFlow 11
- Vite 5 快速构建
- esbuild 高效打包
- ts-morph 精确分析
- dagre 智能布局

### 文档 📚
- README.md 项目介绍
- USAGE.md 使用指南
- LICENSE MIT 许可证
- CHANGELOG.md 变更日志

## [未来计划] - Roadmap

### v0.2.0 - 增强功能
- [ ] Python 代码分析器 (使用 jedi)
- [ ] tree-sitter 多语言支持
- [ ] 函数级别调用链分析
- [ ] 跳转到文件功能
- [ ] 导出图表 (PNG/SVG/Mermaid)

### v0.3.0 - 性能优化
- [ ] Web Worker 后台分析
- [ ] 增量分析 (只分析变更文件)
- [ ] 虚拟化渲染 (大型项目优化)
- [ ] 搜索/过滤节点功能

### v0.4.0 - 高级功能
- [ ] Claude API 支持
- [ ] 本地 LLM 模型支持
- [ ] 自定义节点样式
- [ ] 多项目对比分析
- [ ] 代码度量统计

---

## 版本说明

### 版本号规则
- **主版本号 (Major)**: 不兼容的 API 修改
- **次版本号 (Minor)**: 向下兼容的功能性新增
- **修订号 (Patch)**: 向下兼容的问题修正

### 更新类型标记
- ✨ 新增: 新功能
- 🐛 修复: Bug 修复
- 🔧 优化: 性能优化
- 📝 文档: 文档更新
- ♻️ 重构: 代码重构
- 🔒 安全: 安全性修复
- ⚠️ 废弃: 即将移除的特性

[0.1.0]: https://github.com/yourusername/code-visualizer/releases/tag/v0.1.0
