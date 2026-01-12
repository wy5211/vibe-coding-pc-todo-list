## 1. 架构设计

```mermaid
graph TD
    A[Electron Main Process] --> B[SQLite Database]
    A --> C[IPC Handlers]
    C --> D[Preload Script]
    D --> E[React Renderer]
    
    subgraph "Electron Main Process"
        A
        B
        C
        F[Window Management]
        G[App Lifecycle]
    end
    
    subgraph "Electron Preload"
        D
    end
    
    subgraph "React Frontend"
        E
        H[Pages]
        I[Components]
        J[Hooks]
        K[Store]
    end
```

## 2. 技术描述

- **桌面框架**: Electron@27 + TypeScript
- **渲染进程**: React@18 + Vite@5 + TypeScript
- **样式方案**: Tailwind CSS@3
- **本地数据库**: SQLite3 + TypeORM@0.3
- **初始化工具**: vite-init
- **后端**: 无（本地数据库）

## 3. 路由定义

| 路由 | 用途 |
|-----|------|
| / | 主界面，任务列表和管理 |
| /todo/edit/:id | 任务编辑页面 |
| /todo/new | 新建任务页面 |
| /tags | 标签管理页面 |

## 4. IPC 通信定义

### 4.1 任务相关 IPC

**获取所有任务**
```
ipcRenderer.invoke('todo:getAll', filters)
```

参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| filters | object | false | 筛选条件对象 |

响应：
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| todos | Todo[] | 任务数组 |

**创建任务**
```
ipcRenderer.invoke('todo:create', todoData)
```

参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| title | string | true | 任务标题 |
| content | string | true | 任务内容 |
| priority | string | false | 优先级（低/中/高） |
| dueDate | Date | false | 截止日期 |
| tags | number[] | false | 标签ID数组 |

**更新任务**
```
ipcRenderer.invoke('todo:update', id, todoData)
```

**删除任务**
```
ipcRenderer.invoke('todo:delete', id)
```

### 4.2 标签相关 IPC

**获取所有标签**
```
ipcRenderer.invoke('tag:getAll')
```

**创建标签**
```
ipcRenderer.invoke('tag:create', tagData)
```

参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| name | string | true | 标签名称 |
| color | string | true | 标签颜色（十六进制） |

## 5. 主进程架构

```mermaid
graph TD
    A[Main Process] --> B[Database Service]
    A --> C[IPC Controller]
    A --> D[Window Manager]
    
    B --> E[TypeORM]
    E --> F[SQLite]
    
    C --> G[Todo IPC]
    C --> H[Tag IPC]
    
    G --> B
    H --> B
    
    subgraph "Main Process Services"
        B
        C
        D
    end
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    TODO ||--o{ TODO_TAG : contains
    TAG ||--o{ TODO_TAG : contains
    
    TODO {
        number id PK
        string title
        string content
        boolean isFinished
        string priority
        datetime dueDate
        datetime createdAt
        datetime updatedAt
    }
    
    TAG {
        number id PK
        string name
        string color
        datetime createdAt
    }
    
    TODO_TAG {
        number todoId FK
        number tagId FK
    }
```

### 6.2 数据定义语言

**任务表 (todos)**
```sql
CREATE TABLE todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    is_finished BOOLEAN DEFAULT FALSE,
    priority VARCHAR(10) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    due_date DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_todos_created_at ON todos(created_at DESC);
CREATE INDEX idx_todos_priority ON todos(priority);
CREATE INDEX idx_todos_due_date ON todos(due_date);
```

**标签表 (tags)**
```sql
CREATE TABLE tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    color VARCHAR(7) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**任务标签关联表 (todo_tags)**
```sql
CREATE TABLE todo_tags (
    todo_id INTEGER NOT NULL,
    tag_id INTEGER NOT NULL,
    PRIMARY KEY (todo_id, tag_id),
    FOREIGN KEY (todo_id) REFERENCES todos(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

CREATE INDEX idx_todo_tags_todo_id ON todo_tags(todo_id);
CREATE INDEX idx_todo_tags_tag_id ON todo_tags(tag_id);
```

**初始化标签数据**
```sql
INSERT INTO tags (name, color) VALUES 
('工作', '#3B82F6'),
('个人', '#10B981'),
('紧急', '#EF4444'),
('重要', '#F59E0B');
```