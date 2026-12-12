import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Plus, CalendarDays } from 'lucide-react';
import { Category, Priority, Task } from '../types';
import {
  UZBEK_MONTHS,
  UZBEK_WEEKDAYS_SHORT_MON,
  formatUzbekDateLong,
  getTodayISO,
  toISODateString,
} from '../utils/uzbekLocale';
import { TaskCard } from './TaskCard';

interface CalendarViewProps {
  tasks: Task[];
  categories: Category[];
  onToggleComplete: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onQuickAdd: (title: string, dueDate: string, priority?: Priority) => void;
  onOpenNewTaskForDate: (dateISO: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  categories,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onQuickAdd,
  onOpenNewTaskForDate,
}) => {
  const todayISO = getTodayISO();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [quickTitle, setQuickTitle] = useState('');

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  // Build tasks lookup by ISO date
  const tasksByDate = new Map<string, Task[]>();
  tasks.forEach((t) => {
    if (!t.dueDate) return;
    const list = tasksByDate.get(t.dueDate) || [];
    list.push(t);
    tasksByDate.set(t.dueDate, list);
  });

  // Compute Monday-first 42-day grid
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
  const jsDay = firstDayOfMonth.getDay(); // 0=Sun..6=Sat
  const mondayOffset = (jsDay + 6) % 7; // 0=Mon..6=Sun
  const gridStartDate = new Date(viewYear, viewMonth, 1 - mondayOffset);

  const calendarDays = Array.from({ length: 42 }, (_, idx) => {
    const dt = new Date(gridStartDate);
    dt.setDate(gridStartDate.getDate() + idx);
    const iso = toISODateString(dt);
    return {
      iso,
      dayNumber: dt.getDate(),
      inCurrentMonth: dt.getMonth() === viewMonth,
      isToday: iso === todayISO,
      tasks: (tasksByDate.get(iso) || []).sort((a, b) => a.order - b.order),
    };
  });

  const handlePrevMonth = () => {
    setDirection(-1);
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setDirection(1);
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    const today = new Date();
    setDirection(today.getFullYear() * 12 + today.getMonth() >= viewYear * 12 + viewMonth ? 1 : -1);
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedDate(todayISO);
  };

  const selectedDayTasks = (tasksByDate.get(selectedDate) || []).sort(
    (a, b) => a.order - b.order
  );

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickTitle.trim();
    if (!trimmed) return;
    onQuickAdd(trimmed, selectedDate, 'medium');
    setQuickTitle('');
  };

  const monthKey = `${viewYear}-${viewMonth}`;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Monthly Calendar Grid */}
      <section className="xl:col-span-8 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#131926] p-4 sm:p-6 overflow-hidden">
        {/* Calendar Header Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
              {UZBEK_MONTHS[viewMonth]}{' '}
              <span className="font-mono-num font-semibold text-slate-500 dark:text-slate-400">
                {viewYear}
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleGoToday}
              className="h-8 px-3 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-violet-50 hover:text-violet-700 dark:hover:bg-violet-500/20 dark:hover:text-violet-300 transition-colors"
            >
              Bugun
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Oldingi oy"
                className="w-8 h-8 rounded-lg flex items-center justify-center border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Keyingi oy"
                className="w-8 h-8 rounded-lg flex items-center justify-center border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
          {UZBEK_WEEKDAYS_SHORT_MON.map((day) => (
            <div
              key={day}
              className="text-center text-xs font-medium text-slate-400 dark:text-slate-500 py-1.5"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Animated Month Grid */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={monthKey}
            initial={{ opacity: 0, x: direction * 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -18 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-7 gap-1 sm:gap-2"
          >
            {calendarDays.map((cell) => {
              const isSelected = cell.iso === selectedDate;
              const activeCount = cell.tasks.filter((t) => !t.completed).length;
              const doneCount = cell.tasks.filter((t) => t.completed).length;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso)}
                  className={`min-h-[68px] sm:min-h-[88px] p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition-all duration-150 ${
                    isSelected
                      ? 'border-violet-500 bg-violet-50/70 dark:bg-violet-500/15 ring-2 ring-violet-500/20'
                      : cell.isToday
                      ? 'border-sky-400 dark:border-sky-500/70 bg-sky-50/50 dark:bg-sky-500/10'
                      : cell.inCurrentMonth
                      ? 'border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700'
                      : 'border-transparent bg-slate-50/50 dark:bg-slate-900/20 opacity-45 hover:opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`font-mono-num text-xs sm:text-sm font-semibold w-6 h-6 rounded-lg flex items-center justify-center ${
                        cell.isToday
                          ? 'bg-gradient-to-br from-violet-600 to-sky-500 text-white'
                          : isSelected
                          ? 'text-violet-700 dark:text-violet-300'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>

                    {cell.tasks.length > 0 && (
                      <span className="font-mono-num text-[10px] text-slate-400 dark:text-slate-500 hidden sm:inline">
                        {cell.tasks.length}
                      </span>
                    )}
                  </div>

                  {/* Task Previews (Desktop) & Dots (Mobile) */}
                  <div className="mt-1 space-y-1 w-full">
                    {/* Mobile compact indicators */}
                    <div className="flex sm:hidden items-center gap-1 flex-wrap">
                      {activeCount > 0 && (
                        <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                      )}
                      {doneCount > 0 && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      )}
                    </div>

                    {/* Desktop/Tablet compact lines */}
                    <div className="hidden sm:block space-y-0.5">
                      {cell.tasks.slice(0, 2).map((t) => (
                        <div
                          key={t.id}
                          className={`text-[11px] leading-tight truncate px-1 py-0.5 rounded ${
                            t.completed
                              ? 'line-through text-slate-400 dark:text-slate-500 bg-slate-100/70 dark:bg-slate-800/50'
                              : t.priority === 'high'
                              ? 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/15'
                              : 'text-slate-700 dark:text-slate-200 bg-slate-100/90 dark:bg-slate-800/80'
                          }`}
                        >
                          {t.title}
                        </div>
                      ))}
                      {cell.tasks.length > 2 && (
                        <div className="text-[10px] font-mono-num text-slate-400 dark:text-slate-500 pl-1">
                          +{cell.tasks.length - 2} ta yana
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Right: Selected Day Tasks Inspector */}
      <aside className="xl:col-span-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#131926] p-5 space-y-4">
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200/70 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-violet-600 dark:text-violet-400">
              {selectedDate === todayISO ? 'Bugungi sana' : 'Tanlangan sana'}
            </p>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50 mt-0.5">
              {formatUzbekDateLong(selectedDate)}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onOpenNewTaskForDate(selectedDate)}
            className="h-8 px-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Vazifa</span>
          </button>
        </div>

        {/* Quick Add for Selected Date */}
        <form onSubmit={handleQuickAddSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Shu kunga vazifa qo‘shish..."
            className="flex-1 h-9 px-3 text-xs sm:text-sm rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
          />
          <button
            type="submit"
            disabled={!quickTitle.trim()}
            aria-label="Qo'shish"
            className="h-9 px-3 rounded-xl bg-slate-900 dark:bg-violet-600 hover:bg-slate-800 dark:hover:bg-violet-700 disabled:opacity-40 text-white text-xs font-medium transition-colors"
          >
            Qo‘shish
          </button>
        </form>

        {selectedDayTasks.length === 0 ? (
          <div className="py-8 text-center">
            <CalendarDays className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Bu kunda vazifalar yo‘q
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Tanlangan sanaga reja qo‘shish uchun yuqoridagi maydondan foydalaning.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-0.5">
            <AnimatePresence initial={false}>
              {selectedDayTasks.map((task) => (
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
        )}
      </aside>
    </div>
  );
};
