import { create } from 'zustand';

interface TodoState {
  todos: Todo[];
  tags: Tag[];
  filters: {
    status: 'all' | 'completed' | 'uncompleted';
    priority?: string;
    tagId?: number;
    search?: string;
    dateRange?: { start: Date; end: Date };
    sort?: string;
  };
  loading: boolean;
  fetchTodos: () => Promise<void>;
  fetchTags: () => Promise<void>;
  setFilter: (key: keyof TodoState['filters'], value: any) => void;
  addTodo: (data: Partial<Todo> & { tags?: number[] }) => Promise<void>;
  updateTodo: (
    id: number,
    data: Partial<Todo> & { tags?: number[] }
  ) => Promise<void>;
  deleteTodo: (id: number) => Promise<void>;
  toggleTodo: (id: number) => Promise<void>;
  addTag: (data: { name: string; color: string }) => Promise<void>;
  deleteTag: (id: number) => Promise<void>;
}

export const useTodoStore = create<TodoState>((set, get) => ({
  todos: [],
  tags: [],
  filters: { status: 'all' },
  loading: false,

  fetchTodos: async () => {
    set({ loading: true });
    try {
      const { filters } = get();
      const todos = await window.electron.todo.getAll(filters);
      set({ todos });
    } catch (error) {
      console.error('Failed to fetch todos:', error);
    } finally {
      set({ loading: false });
    }
  },

  fetchTags: async () => {
    try {
      const tags = await window.electron.tag.getAll();
      set({ tags });
    } catch (error) {
      console.error('Failed to fetch tags:', error);
    }
  },

  setFilter: (key, value) => {
    set((state) => ({ filters: { ...state.filters, [key]: value } }));
    get().fetchTodos();
  },

  addTodo: async (data) => {
    await window.electron.todo.create(data);
    get().fetchTodos();
  },

  updateTodo: async (id, data) => {
    await window.electron.todo.update(id, data);
    get().fetchTodos();
  },

  deleteTodo: async (id) => {
    await window.electron.todo.delete(id);
    get().fetchTodos();
  },

  toggleTodo: async (id) => {
    const todo = get().todos.find((t) => t.id === id);
    if (todo) {
      await window.electron.todo.update(id, { isFinished: !todo.isFinished });
      get().fetchTodos();
    }
  },

  addTag: async (data) => {
    await window.electron.tag.create(data);
    get().fetchTags();
  },

  deleteTag: async (id) => {
    await window.electron.tag.delete(id);
    get().fetchTags();
  },
}));
