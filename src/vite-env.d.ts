/// <reference types="vite/client" />

interface Tag {
  id: number;
  name: string;
  color: string;
  createdAt: Date;
}

interface Todo {
  id: number;
  title: string;
  content: string;
  isFinished: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate?: Date;
  tags: Tag[];
  createdAt: Date;
  updatedAt: Date;
}

interface Window {
  electron: {
    todo: {
      getAll: (filters?: any) => Promise<Todo[]>;
      create: (data: Partial<Todo> & { tags?: number[] }) => Promise<Todo>;
      update: (
        id: number,
        data: Partial<Todo> & { tags?: number[] }
      ) => Promise<Todo>;
      delete: (id: number) => Promise<void>;
    };
    tag: {
      getAll: () => Promise<Tag[]>;
      create: (data: { name: string; color: string }) => Promise<Tag>;
      delete: (id: number) => Promise<void>;
    };
  };
}
