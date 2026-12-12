import React from 'react';
import { Bell, Plus, Check, Pencil, Trash2 } from 'lucide-react';
import { Category, Task } from '../types';
import { PRIORITY_LABELS, formatReminderLabel } from '../utils/uzbekLocale';

interface RemindersViewProps {
  tasks: Task[];
  categories: Category[];
  onToggleComplete: (id: string) => void;
  onEditTask: (task: Task) => void;
  onClearReminder: (id: string) => void;
  onOpenNewTaskModal: () => void;
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  tasks,
  categories,
  onToggleComplete,
  onEditTask,
  onClearReminder,
  onOpenNewTaskModal,
}) => {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const reminderTasks = tasks
    .filter((t) => Boolean(t.reminderAt))
    .sort((a, b) => a.reminderAt.localeCompare(b.reminderAt));

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white/90 dark:bg-[#141931]/90 backdrop-blur-md border border-white/75 dark:border-slate-700/60 p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
            Rejalashtirilgan eslatmalar
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Vaqt kelganda ekranda avtomatik eslatma xabarnomasi ko‘rsatiladi.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewTaskModal}
          className="h-9 px-4 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#8B5CF6] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Eslatmali vazifa qo‘shish</span>
        </button>
      </div>

      {reminderTasks.length === 0 ? (
        <div className="rounded-2xl bg-white/85 dark:bg-[#141931]/85 border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center">
          <Bell className="w-9 h-9 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Hozircha eslatmalar belgilanmagan
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Vazifa yaratish yoki tahrirlash oynasida “Eslatma vaqti” ni belgilang.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {reminderTasks.map((task) => {
            const cat = categoryMap.get(task.categoryId);
            return (
              <div
                key={task.id}
                className="rounded-2xl bg-white/90 dark:bg-[#141931]/90 backdrop-blur-md border border-white/75 dark:border-slate-700/60 px-4 py-3.5 shadow-sm flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleComplete(task.id)}
                    aria-label="Vazifa holatini o'zgartirish"
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                      task.completed
                        ? 'bg-emerald-500 text-white'
                        : 'border-2 border-slate-300 dark:border-slate-600 hover:border-violet-500'
                    }`}
                  >
                    {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                  </button>

                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        task.completed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono-num">
                      <span className="text-sky-600 dark:text-sky-400 font-medium">
                        {formatReminderLabel(task.reminderAt)}
                      </span>
                      {cat ? ` · ${cat.name}` : ''} · {PRIORITY_LABELS[task.priority]}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditTask(task)}
                    aria-label="Tahrirlash"
                    className="p-2 rounded-lg text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/15 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onClearReminder(task.id)}
                    aria-label="Eslatmani olib tashlash"
                    title="Eslatmani o'chirish"
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
