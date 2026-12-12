import React, { useState } from 'react';
import { Plus, Trash2, FolderOpen, ArrowRight } from 'lucide-react';
import { Category, NavSection, Task } from '../types';

interface CategoriesViewProps {
  categories: Category[];
  tasks: Task[];
  onAddCategory: (name: string, color: Category['color']) => void;
  onDeleteCategory: (id: string) => void;
  onSelectCategory: (section: NavSection) => void;
}

const COLOR_DOT_CLASSES: Record<Category['color'], string> = {
  violet: 'bg-violet-500',
  sky: 'bg-sky-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  slate: 'bg-slate-500',
};

const COLOR_OPTIONS: { id: Category['color']; label: string }[] = [
  { id: 'violet', label: 'Binafsha' },
  { id: 'sky', label: "Och ko'k" },
  { id: 'emerald', label: 'Yashil' },
  { id: 'amber', label: 'Sariq' },
  { id: 'rose', label: 'Pushti' },
  { id: 'slate', label: 'Kulrang' },
];

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  tasks,
  onAddCategory,
  onDeleteCategory,
  onSelectCategory,
}) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState<Category['color']>('violet');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAddCategory(trimmed, color);
    setName('');
  };

  return (
    <div className="space-y-6">
      {/* Create New Category Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white/90 dark:bg-[#141931]/90 backdrop-blur-md border border-white/75 dark:border-slate-700/60 p-5 shadow-sm space-y-4"
      >
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
          Yangi maxsus toifa yaratish
        </h3>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Masalan: Universitet, Loyiha X, Sayohat..."
            maxLength={32}
            className="flex-1 h-10 px-4 text-sm rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
          />

          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700">
            {COLOR_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setColor(opt.id)}
                title={opt.label}
                aria-label={opt.label}
                className={`w-5 h-5 rounded-full ${COLOR_DOT_CLASSES[opt.id]} transition-transform ${
                  color === opt.id
                    ? 'ring-2 ring-offset-2 ring-violet-500 dark:ring-offset-slate-900 scale-110'
                    : 'opacity-70 hover:opacity-100'
                }`}
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={!name.trim()}
            className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#8B5CF6] disabled:opacity-40 text-white text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Qo‘shish</span>
          </button>
        </div>
      </form>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const catTasks = tasks.filter((t) => t.categoryId === cat.id);
          const activeCount = catTasks.filter((t) => !t.completed).length;
          const doneCount = catTasks.filter((t) => t.completed).length;

          return (
            <div
              key={cat.id}
              className="group rounded-2xl bg-white/90 dark:bg-[#141931]/90 backdrop-blur-md border border-white/75 dark:border-slate-700/60 p-5 shadow-sm hover:border-violet-300 dark:hover:border-violet-500/50 transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-3.5 h-3.5 rounded-full shrink-0 ${COLOR_DOT_CLASSES[cat.color]}`}
                  />
                  <h4 className="font-display text-base font-bold text-slate-900 dark:text-slate-50 truncate">
                    {cat.name}
                  </h4>
                </div>

                {categories.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteCategory(cat.id)}
                    aria-label={`${cat.name} toifasini o'chirish`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                  {activeCount} faol · {doneCount} bajarilgan
                </span>
                <button
                  type="button"
                  onClick={() => onSelectCategory(`category:${cat.id}`)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Ochish</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
