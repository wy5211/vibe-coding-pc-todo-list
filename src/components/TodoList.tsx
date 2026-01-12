import { useTodoStore } from '../store/useTodoStore';
import { format } from 'date-fns';
import {
  Check,
  Trash2,
  Edit2,
  Calendar,
  Search,
  ArrowUpDown,
  Trash,
  CheckSquare,
  Square,
} from 'lucide-react';
import { clsx } from 'clsx';
import { useState } from 'react';
import { EditModal } from './EditModal';

export function TodoList() {
  const { todos, toggleTodo, deleteTodo, setFilter, filters } = useTodoStore();
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const handleEdit = (todo: Todo) => {
    if (isSelectionMode) {
      toggleSelection(todo.id);
      return;
    }
    setEditingTodo(todo);
    setIsModalOpen(true);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter('search', e.target.value);
  };

  const handleSort = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilter('sort', e.target.value);
  };

  const toggleSelection = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('确定要删除这个任务吗？')) {
      await deleteTodo(id);
    }
  };

  const handleBatchDelete = async () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`确定要删除选中的 ${selectedIds.length} 个任务吗？`)) {
      // Since we don't have a batch delete API yet, we'll do it in parallel
      await Promise.all(selectedIds.map((id) => deleteTodo(id)));
      setSelectedIds([]);
      setIsSelectionMode(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === todos.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(todos.map((t) => t.id));
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between space-x-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="搜索任务..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 bg-gray-50"
            onChange={handleSearch}
          />
        </div>

        <div className="flex items-center space-x-2">
          <div className="relative flex items-center">
            <ArrowUpDown
              size={16}
              className="absolute left-2 text-gray-500 pointer-events-none"
            />
            <select
              className="pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:border-blue-500 appearance-none bg-white"
              onChange={handleSort}
              value={filters.sort || ''}
            >
              <option value="">默认排序</option>
              <option value="dueDate">截止日期</option>
              <option value="priority">优先级</option>
            </select>
          </div>

          <button
            onClick={() => {
              setIsSelectionMode(!isSelectionMode);
              setSelectedIds([]);
            }}
            className={clsx(
              'p-2 rounded-lg transition-colors border',
              isSelectionMode
                ? 'bg-blue-50 border-blue-200 text-blue-600'
                : 'border-gray-200 text-gray-500 hover:bg-gray-50'
            )}
            title="批量选择"
          >
            <CheckSquare size={18} />
          </button>

          {isSelectionMode && selectedIds.length > 0 && (
            <button
              onClick={handleBatchDelete}
              className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 transition-colors"
              title="删除选中"
            >
              <Trash size={18} />
            </button>
          )}

          <button
            onClick={() => {
              setEditingTodo(null);
              setIsModalOpen(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <span className="whitespace-nowrap">新建任务</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {isSelectionMode && todos.length > 0 && (
          <div className="flex items-center px-4 py-2 mb-2 bg-gray-50 rounded-lg text-sm text-gray-500">
            <button
              onClick={toggleSelectAll}
              className="flex items-center space-x-2 hover:text-gray-700"
            >
              {selectedIds.length === todos.length ? (
                <CheckSquare size={16} />
              ) : (
                <Square size={16} />
              )}
              <span>
                全选 ({selectedIds.length}/{todos.length})
              </span>
            </button>
          </div>
        )}

        {todos.length === 0 ? (
          <div className="text-center text-gray-500 mt-20">
            <p>没有找到任务</p>
          </div>
        ) : (
          todos.map((todo) => (
            <div
              key={todo.id}
              className={clsx(
                'group bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow flex items-start space-x-4',
                todo.isFinished && 'opacity-60 bg-gray-50'
              )}
            >
              <button
                onClick={() =>
                  isSelectionMode
                    ? toggleSelection(todo.id)
                    : toggleTodo(todo.id)
                }
                className={clsx(
                  'mt-1 w-5 h-5 rounded border flex items-center justify-center transition-colors',
                  isSelectionMode
                    ? selectedIds.includes(todo.id)
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-gray-300'
                    : todo.isFinished
                    ? 'bg-blue-500 border-blue-500 text-white'
                    : 'border-gray-300 hover:border-blue-500'
                )}
              >
                {isSelectionMode
                  ? selectedIds.includes(todo.id) && <CheckSquare size={14} />
                  : todo.isFinished && <Check size={14} />}
              </button>

              <div
                className="flex-1 min-w-0 cursor-pointer"
                onClick={() => handleEdit(todo)}
              >
                <div className="flex items-center space-x-2 mb-1">
                  <h3
                    className={clsx(
                      'font-medium text-gray-900 truncate',
                      todo.isFinished && 'line-through text-gray-500'
                    )}
                  >
                    {todo.title}
                  </h3>
                  <span
                    className={clsx(
                      'text-xs px-2 py-0.5 rounded-full',
                      todo.priority === 'high'
                        ? 'bg-red-100 text-red-700'
                        : todo.priority === 'medium'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-green-100 text-green-700'
                    )}
                  >
                    {todo.priority === 'high'
                      ? '紧急'
                      : todo.priority === 'medium'
                      ? '中'
                      : '低'}
                  </span>
                </div>
                <p className="text-sm text-gray-500 line-clamp-2 mb-2">
                  {todo.content}
                </p>
                <div className="flex items-center space-x-4 text-xs text-gray-400">
                  {todo.dueDate && (
                    <div className="flex items-center space-x-1">
                      <Calendar size={12} />
                      <span>
                        {format(new Date(todo.dueDate), 'yyyy-MM-dd')}
                      </span>
                    </div>
                  )}
                  {todo.tags.length > 0 && (
                    <div className="flex items-center space-x-2">
                      {todo.tags.map((tag) => (
                        <span
                          key={tag.id}
                          className="flex items-center space-x-1"
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: tag.color }}
                          ></span>
                          <span>{tag.name}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleEdit(todo)}
                  className="p-2 text-gray-400 hover:text-blue-600"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => handleDelete(todo.id)}
                  className="p-2 text-gray-400 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <EditModal
          todo={editingTodo}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}
