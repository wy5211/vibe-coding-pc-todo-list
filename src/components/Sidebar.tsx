import { useTodoStore } from '../store/useTodoStore';
import {
  LayoutList,
  Calendar,
  CheckCircle2,
  Circle,
  Tag as TagIcon,
  Plus,
  X,
} from 'lucide-react';
import { clsx } from 'clsx';
import { useState } from 'react';

export function Sidebar() {
  const { tags, filters, setFilter, addTag, deleteTag } = useTodoStore();
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#3B82F6');

  const handleAddTag = async () => {
    if (newTagName) {
      await addTag({ name: newTagName, color: newTagColor });
      setNewTagName('');
      setIsAddingTag(false);
    }
  };

  const navItems = [
    { key: 'all', label: '全部', icon: LayoutList },
    { key: 'today', label: '今日', icon: Calendar },
    { key: 'uncompleted', label: '未完成', icon: Circle },
    { key: 'completed', label: '已完成', icon: CheckCircle2 },
  ];

  const handleFilterClick = (key: string) => {
    if (key === 'today') {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      setFilter('dateRange', { start, end });
      setFilter('status', 'all');
    } else {
      setFilter('dateRange', undefined);
      setFilter('status', key as any);
    }
    setFilter('tagId', undefined);
  };

  return (
    <div className="w-64 bg-gray-50 h-full border-r border-gray-200 flex flex-col p-4 select-none">
      <div className="space-y-1 mb-6">
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => handleFilterClick(item.key)}
            className={clsx(
              'w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              (filters.status as string) === item.key &&
                !filters.tagId &&
                !filters.dateRange &&
                item.key !== 'today'
                ? 'bg-blue-100 text-blue-700'
                : filters.dateRange && item.key === 'today'
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-700 hover:bg-gray-100'
            )}
          >
            <item.icon size={18} />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <div className="mb-6">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-3">
          优先级
        </h3>
        <div className="space-y-1">
          {[
            { key: 'high', label: '紧急', color: 'text-red-600' },
            { key: 'medium', label: '中', color: 'text-yellow-600' },
            { key: 'low', label: '低', color: 'text-green-600' },
          ].map((priority) => (
            <button
              key={priority.key}
              onClick={() => setFilter('priority', filters.priority === priority.key ? undefined : priority.key)}
              className={clsx(
                'w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-colors',
                filters.priority === priority.key
                  ? 'bg-gray-200 text-gray-900'
                  : 'text-gray-600 hover:bg-gray-100'
              )}
            >
              <Circle size={14} className={priority.color} fill="currentColor" fillOpacity={0.2} />
              <span>{priority.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between mb-2 px-3">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          标签
        </h3>
        <button
          onClick={() => setIsAddingTag(!isAddingTag)}
          className="text-gray-400 hover:text-blue-600"
        >
          <Plus size={14} />
        </button>
      </div>

      <div className="space-y-1 overflow-y-auto flex-1">
        {tags.map((tag) => (
          <div
            key={tag.id}
            className="group flex items-center justify-between"
          >
            <button
              onClick={() => setFilter('tagId', tag.id)}
              className={clsx(
                'flex-1 flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-colors',
                filters.tagId === tag.id
                  ? 'bg-gray-200 text-gray-900'
                  : 'text-gray-600 hover:bg-gray-100'
              )}
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: tag.color }}
              ></span>
              <span>{tag.name}</span>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteTag(tag.id);
              }}
              className="hidden group-hover:block p-1 text-gray-400 hover:text-red-500"
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>

      {isAddingTag && (
        <div className="mt-4 p-3 bg-white border border-gray-200 rounded-lg shadow-sm">
          <input
            type="text"
            placeholder="标签名称"
            className="w-full text-sm border-gray-300 rounded mb-2 px-2 py-1 focus:outline-none focus:border-blue-500 border"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
          />
          <div className="flex justify-between items-center">
            <input
              type="color"
              value={newTagColor}
              onChange={(e) => setNewTagColor(e.target.value)}
              className="w-6 h-6 rounded cursor-pointer border-none"
            />
            <button
              onClick={handleAddTag}
              className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
            >
              添加
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
