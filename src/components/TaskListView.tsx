import React, { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  Plus,
  Trash2,
  ArrowUpDown,
  Search,
  Inbox,
  X,
} from 'lucide-react';
import {
  Category,
  FilterStatus,
  NavSection,
  Priority,
  SortOption,
  Task,
} from '../types';
import {
  PRIORITY_WEIGHT,
  formatUzbekDateLong,
  getTodayISO,
} from '../utils/uzbekLocale';
import { TaskCard } from './TaskCard';
import { CelebrationBanner } from './CelebrationBanner';

interface TaskListViewProps {
  section: NavSection;
  tasks: Task[];
  categories: Category[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onToggleComplete: (id: string) => void;
  onQuickAdd: (
    title: string,
    dueDate: string,
    priority?: Priority,
    categoryId?: string
  ) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onClearCompleted: () => void;
  onReorderTasks: (draggedId: string, targetId: string) => void;
  onMoveStep: (id: string, direction: 'up' | 'down', visibleIds: string[]) => void;
}

export const TaskListView: React.FC<TaskListViewProps> = ({
  section,
  tasks,
  categories,
  searchQuery,
  onSearchChange,
  onToggleComplete,
  onQuickAdd,
  onEditTask,
  onDeleteTask,
  onClearCompleted,
  onReorderTasks,
  onMoveStep,
}) => {
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [sortOption, setSortOption] = useState<SortOption>('manual');
  const [quickTitle, setQuickTitle] = useState('');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const todayISO = getTodayISO();
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const isCategorySection = section.startsWith('category:');
  const activeCategoryId = isCategorySection ? section.replace('category:', '') : '';

  // Base filter by section
  const sectionTasks = tasks.filter((t) => {
    if (section === 'today') return t.dueDate === todayISO;
    if (section === 'upcoming') return t.dueDate > todayISO;
    if (section === 'important') return t.priority === 'high';
    if (section === 'completed') return t.completed;
    if (isCategorySection) return t.categoryId === activeCategoryId;
    return true; // 'all'
  });

  // Search filter
  const query = searchQuery.trim().toLowerCase();
  const searchedTasks = query
    ? sectionTasks.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.note.toLowerCase().includes(query) ||
          (categoryMap.get(t.categoryId)?.name.toLowerCase().includes(query) ?? false)
      )
    : sectionTasks;

  // Status filter (disabled on 'completed' view since all are completed)
  const statusFiltered =
    section === 'completed'
      ? searchedTasks
      : searchedTasks.filter((t) => {
          if (filterStatus === 'active') return !t.completed;
          if (filterStatus === 'completed') return t.completed;
          return true;
        });

  // Sort
  const sortedTasks = [...statusFiltered].sort((a, b) => {
    if (sortOption === 'priority-desc') {
      return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
    }
    if (sortOption === 'priority-asc') {
      return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
    }
    if (sortOption === 'dueDate') {
      const da = a.dueDate || '9999-12-31';
      const db = b.dueDate || '9999-12-31';
      return da.localeCompare(db);
    }
    return a.order - b.order;
  });

  const canDragReorder = sortOption === 'manual' && !query && section !== 'upcoming';
  const totalCompletedInSystem = tasks.filter((t) => t.completed).length;

  const sectionTotal = sectionTasks.length;
  const sectionCompleted = sectionTasks.filter((t) => t.completed).length;
  const showCelebration =
    section !== 'completed' &&
    sectionTotal > 0 &&
    sectionCompleted === sectionTotal &&
    filterStatus !== 'active' &&
    !query;

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickTitle.trim();
    if (!trimmed) return;
    const defaultDate =
      section === 'today'
        ? todayISO
        : section === 'upcoming'
        ? new Date(Date.now() + 86400000).toISOString().slice(0, 10)
        : todayISO;
    const defaultPriority: Priority = section === 'important' ? 'high' : 'medium';
    const defaultCat = isCategorySection ? activeCategoryId : undefined;
    onQuickAdd(trimmed, defaultDate, defaultPriority, defaultCat);
    setQuickTitle('');
  };

  const visibleIds = sortedTasks.map((t) => t.id);

  // Group upcoming tasks by dueDate
  const upcomingGroups: { date: string; label: string; items: Task[] }[] = [];
  if (section === 'upcoming') {
    const map = new Map<string, Task[]>();
    sortedTasks.forEach((t) => {
      const list = map.get(t.dueDate) || [];
      list.push(t);
      map.set(t.dueDate, list);
    });
    Array.from(map.keys())
      .sort()
      .forEach((date) => {
        upcomingGroups.push({
          date,
          label: formatUzbekDateLong(date),
          items: map.get(date) || [],
        });
      });
  }

  return (
    <div className="space-y-5">
      {/* Mobile Search Bar */}
      <div className="md:hidden relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Vazifa qidirish..."
          className="w-full h-10 pl-9 pr-8 text-sm rounded-xl bg-white dark:bg-[#131926] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Qidiruvni tozalash"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Controls Toolbar: Filters, Sorting, Clear Completed */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {section !== 'completed' ? (
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-800">
            {(
              [
                { id: 'all', label: 'Hammasi' },
                { id: 'active', label: 'Bajarilmagan' },
                { id: 'completed', label: 'Bajarilgan' },
              ] as { id: FilterStatus; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  filterStatus === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-sm text-slate-500 dark:text-slate-400 font-mono-num">
            Jami {sectionTotal} ta bajarilgan vazifa
          </div>
        )}

        <div className="flex items-center gap-2.5 ml-auto">
          <div className="relative inline-flex items-center">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              aria-label="Saralash tartibi"
              className="h-9 pl-8 pr-3 text-xs font-medium rounded-xl bg-white dark:bg-[#131926] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
            >
              <option value="manual">Qo‘lda tartib (Sudrash)</option>
              <option value="priority-desc">Muhimlik: Yuqoridan pastga</option>
              <option value="priority-asc">Muhimlik: Pastdan yuqoriga</option>
              <option value="dueDate">Muddat bo‘yicha</option>
            </select>
          </div>

          {totalCompletedInSystem > 0 && (
            <button
              type="button"
              onClick={onClearCompleted}
              className="h-9 px-3.5 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Bajarilganlarni tozalash</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick Add Bar (hidden on Completed view) */}
      {section !== 'completed' && (
        <form onSubmit={handleQuickAddSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Yangi vazifa nomini yozing va Enter bosing..."
            aria-label="Tezkor vazifa qo'shish"
            className="flex-1 h-10 px-4 text-sm rounded-xl bg-white dark:bg-[#131926] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-all"
          />
          <button
            type="submit"
            disabled={!quickTitle.trim()}
            className="h-10 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white text-sm font-medium inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Qo‘shish</span>
          </button>
        </form>
      )}

      {/* Section Progress Line */}
      {section !== 'completed' && sectionTotal > 0 && (
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex-1 h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-sky-500 transition-all duration-300"
              style={{
                width: `${Math.round((sectionCompleted / sectionTotal) * 100)}%`,
              }}
            />
          </div>
          <span className="font-mono-num whitespace-nowrap">
            {sectionCompleted} / {sectionTotal} bajarildi
          </span>
        </div>
      )}

      {/* Congratulatory Animation */}
      {showCelebration && (
        <CelebrationBanner
          title="Bu bo‘limdagi barcha vazifalar yakunlandi!"
          subtitle="Barcha belgilangan ishlar muvaffaqiyatli bajarildi. Samaradorligingiz bilan tabriklaymiz."
        />
      )}

      {/* Task List / Empty State */}
      {sortedTasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-[#131926]/50 p-10 text-center">
          <Inbox className="w-9 h-9 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {query
              ? 'Qidiruv bo‘yicha mos vazifalar topilmadi'
              : 'Bu bo‘limda hozircha vazifalar mavjud emas'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {query
              ? 'Boshqa kalit so‘z bilan qidirib ko‘ring.'
              : 'Yangi vazifa qo‘shish uchun yuqoridagi tezkor maydondan foydalaning.'}
          </p>
        </div>
      ) : section === 'upcoming' ? (
        <div className="space-y-6">
          {upcomingGroups.map((group) => (
            <div key={group.date} className="space-y-2.5">
              <h3 className="font-display text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
                {group.label} · <span className="font-mono-num">{group.items.length} ta</span>
              </h3>
              <div className="space-y-2.5">
                <AnimatePresence initial={false}>
                  {group.items.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      category={categoryMap.get(task.categoryId)}
                      onToggleComplete={onToggleComplete}
                      onEdit={onEditTask}
                      onDelete={onDeleteTask}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {sortedTasks.map((task, idx) => (
              <TaskCard
                key={task.id}
                task={task}
                category={categoryMap.get(task.categoryId)}
                onToggleComplete={onToggleComplete}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                draggable={canDragReorder}
                isDragging={draggedId === task.id}
                isDragOver={dragOverId === task.id && draggedId !== task.id}
                onDragStart={(id) => setDraggedId(id)}
                onDragOver={(_, id) => setDragOverId(id)}
                onDrop={(targetId) => {
                  if (draggedId && draggedId !== targetId) {
                    onReorderTasks(draggedId, targetId);
                  }
                  setDraggedId(null);
                  setDragOverId(null);
                }}
                onDragEnd={() => {
                  setDraggedId(null);
                  setDragOverId(null);
                }}
                onMoveStep={(id, dir) => onMoveStep(id, dir, visibleIds)}
                canMoveUp={idx > 0}
                canMoveDown={idx < sortedTasks.length - 1}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
