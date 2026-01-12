import { useEffect } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { TodoList } from '@/components/TodoList';
import { useTodoStore } from '@/store/useTodoStore';

export default function Home() {
  const { fetchTodos, fetchTags } = useTodoStore();

  useEffect(() => {
    fetchTodos();
    fetchTags();
  }, [fetchTodos, fetchTags]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white text-gray-900 font-sans">
      <Sidebar />
      <TodoList />
    </div>
  );
}
