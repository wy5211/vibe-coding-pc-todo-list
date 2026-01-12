# Electron Todo App 开发计划

根据已确认的 PRD 和技术架构文档，我制定了以下开发计划。

## 1. 环境与依赖配置
- **安装后端依赖**: `typeorm`, `sqlite3`, `reflect-metadata` (用于数据库和 ORM)。
- **构建配置**:
  - 创建 `electron/tsconfig.json` (配置 Node.js 环境编译选项)。
  - 修改 `package.json` 添加 `main` 入口和 `dev` 启动脚本 (使用 `concurrently` 同时运行 Vite 和 Electron)。

## 2. Electron 主进程开发 (Main Process)
- **目录结构**:
  - `electron/main/`: 主进程代码
  - `electron/preload/`: 预加载脚本
- **数据库实现**:
  - 配置 TypeORM 数据源 (`DataSource`).
  - 定义 `Todo` 和 `Tag` 实体类。
- **IPC 通信**:
  - 实现 `Todo` 相关的 CRUD 处理器 (`handle('todo:getAll')` 等)。
  - 实现 `Tag` 相关的 CRUD 处理器。
- **应用生命周期**:
  - 实现 `createWindow` 函数，加载 Vite 开发服务器地址或生产环境文件。
  - 注册 IPC 处理器。

## 3. 预加载脚本 (Preload)
- 使用 `contextBridge` 安全暴露 IPC API 给渲染进程。
- 定义 TypeScript 类型声明 `src/vite-env.d.ts` 以支持 `window.electron` 智能提示。

## 4. 渲染进程开发 (React + Vite)
- **状态管理**: 使用 React Hooks + Context 或 Zustand 管理任务列表状态。
- **组件开发**:
  - `Sidebar`: 展示筛选器和标签列表。
  - `TodoList`: 展示任务列表 (支持分组)。
  - `TodoItem`: 单个任务项 (支持完成、删除、编辑触发)。
  - `EditModal`: 任务编辑/新建弹窗。
- **交互逻辑**:
  - 调用 IPC 接口获取和更新数据。
  - 实现搜索防抖。
  - 实现标签管理功能。

## 5. 样式与验证
- 使用 Tailwind CSS 实现响应式布局 (侧边栏 + 主内容区)。
- 验证所有 PRD 功能点 (CRUD、筛选、排序、标签)。

确认后，我将按此顺序开始编码。