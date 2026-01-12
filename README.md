# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config({
  extends: [
    // Remove ...tseslint.configs.recommended and replace with this
    ...tseslint.configs.recommendedTypeChecked,
    // Alternatively, use this for stricter rules
    ...tseslint.configs.strictTypeChecked,
    // Optionally, add this for stylistic rules
    ...tseslint.configs.stylisticTypeChecked,
  ],
  languageOptions: {
    // other options...
    parserOptions: {
      project: ['./tsconfig.node.json', './tsconfig.app.json'],
      tsconfigRootDir: import.meta.dirname,
    },
  },
});
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x';
import reactDom from 'eslint-plugin-react-dom';

export default tseslint.config({
  extends: [
    // other configs...
    // Enable lint rules for React
    reactX.configs['recommended-typescript'],
    // Enable lint rules for React DOM
    reactDom.configs.recommended,
  ],
  languageOptions: {
    // other options...
    parserOptions: {
      project: ['./tsconfig.node.json', './tsconfig.app.json'],
      tsconfigRootDir: import.meta.dirname,
    },
  },
});
```

1. 帮我做一个 PC 客户端的代办清单应用，支持 mac 和 windows；

2. 技术方案（强约束）
   2.1 技术栈

- 桌面框架：Electron
- 主进程：TypeScript
- 渲染进程：React + Vite
- 样式方案：Tailwind CSS
- 本地数据库：SQLite
- ORM：TypeORM

2.2 架构设计
Electron
├── main（TS）
│ ├── app lifecycle
│ ├── window / tray / shortcut
│ ├── database（TypeORM + SQLite）
│ └── IPC handlers
├── preload（TS）
│ └── 安全暴露 IPC API
└── renderer（React + Vite）
├── pages
├── components
├── hooks
├── store（状态管理）
└── tailwind styles

2.3 数据模型（示例）
Todo Entity
id
title
description
completed
priority
dueDate
createdAt
updatedAt

Tag Entity
id
name
color

3. 功能需求
   3.1 Todo 基础功能（核心）
   支持新增任务，任务标题和内容不能为空；

- 表的设计参考市面上的代办清单应用，包含以下字段：
  id: 主键，自增
  title: 任务标题
  content: 任务内容
  create_time: 创建时间
  update_time: 更新时间
  is_finished: 是否完成
  priority: 优先级（低 / 中 / 高）
  tags: 标签（tags，可多选）

编辑任务:

- 支持修改 Todo 的所有字段
- 支持点击列表项或快捷键进入编辑状态

删除 Todo

- 支持点击列表项或快捷键删除 Todo
- 支持批量删除选中的 Todo
- 删除前二次确认

完成 / 取消完成

- Todo 支持完成状态切换
- 完成后的 Todo：
  - 样式置灰 / 划线
  - 默认折叠或单独分组展示

3.2 Todo 列表管理
3.2.1 列表视图
默认列表：

- 全部
- 今日
- 未完成
- 已完成

3.2.2 筛选功能

- 按状态筛选（完成 / 未完成）
- 按优先级筛选
- 按标签筛选
- 按截止日期范围筛选

3.2.3 排序规则

- 创建时间（默认）
- 截止日期
- 优先级

3.3 搜索功能

- 支持关键词搜索（title / description）
- 实时搜索（防抖）

3.4 标签（Tags）管理

- 支持创建标签
- 支持删除标签
- 标签颜色可选
- 支持为 Todo 分配多个标签
- 列表视图中展示 Todo 对应的标签
- 标签可用于筛选
