import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Clock, Bell, Flag, Folder } from 'lucide-react';
import { Category, Priority, Task } from '../types';
import { PRIORITY_LABELS, getTodayISO } from '../utils/uzbekLocale';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<Task, 'id' | 'completed' | 'completedAt' | 'order' | 'createdAt'>, editingId?: string) => void;
  editingTask: Task | null;
  categories: Category[];
  defaultDate?: string;
  defaultCategoryId?: string;
  defaultPriority?: Priority;
}

const PRIORITIES: Priority[] = ['low', 'medium', 'high'];

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingTask,
  categories,
  defaultDate,
  defaultCategoryId,
  defaultPriority,
}) => {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [dueDate, setDueDate] = useState(getTodayISO());
  const [dueTime, setDueTime] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [reminderAt, setReminderAt] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingTask) {
      setTitle(editingTask.title);
      setNote(editingTask.note);
      setDueDate(editingTask.dueDate);
      setDueTime(editingTask.dueTime);
      setPriority(editingTask.priority);
      setCategoryId(editingTask.categoryId || categories[0]?.id || '');
      setReminderAt(editingTask.reminderAt);
    } else {
      setTitle('');
      setNote('');
      setDueDate(defaultDate !== undefined ? defaultDate : getTodayISO());
      setDueTime('');
      setPriority(defaultPriority || 'medium');
      setCategoryId(defaultCategoryId || categories[0]?.id || '');
      setReminderAt('');
    }
  }, [isOpen, editingTask, categories, defaultDate, defaultCategoryId, defaultPriority]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Iltimos, vazifa sarlavhasini kiriting.');
      return;
    }

    onSave(
      {
        title: trimmedTitle,
        note: note.trim(),
        dueDate,
        dueTime,
        priority,
        categoryId,
        reminderAt,
        reminderNotified:
          editingTask && editingTask.reminderAt === reminderAt
            ? editingTask.reminderNotified
            : false,
      },
      editingTask?.id
    );
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg rounded-2xl bg-white dark:bg-[#131926] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/80 dark:border-slate-800">
              <h2
                id="task-modal-title"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-50"
              >
                {editingTask ? 'Vazifani tahrirlash' : 'Yangi vazifa yaratish'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Oynani yopish"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label
                  htmlFor="task-title-input"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Vazifa nomi
                </label>
                <input
                  id="task-title-input"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Masalan: Haftalik hisobotni tayyorlash"
                  autoFocus
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-all"
                />
                {error && (
                  <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{error}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="task-note-input"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Izoh (ixtiyoriy)
                </label>
                <textarea
                  id="task-note-input"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  placeholder="Vazifa tafsilotlari, havolalar yoki qo‘shimcha eslatmalar..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-all resize-none"
                />
              </div>

              {/* Priority Segmented Control */}
              <div>
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
                  <Flag className="w-3.5 h-3.5 text-slate-400" />
                  Muhimlik darajasi
                </span>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800">
                  {PRIORITIES.map((p) => {
                    const active = priority === p;
                    const activeClass =
                      p === 'high'
                        ? 'bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 shadow-sm'
                        : p === 'medium'
                        ? 'bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-400 shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-400 shadow-sm';
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={`py-2 px-3 rounded-lg text-xs font-medium transition-all duration-150 ${
                          active
                            ? activeClass
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {PRIORITY_LABELS[p]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date, Time, Category, Reminder */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="task-date-input"
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Muddat sanasi
                  </label>
                  <input
                    id="task-date-input"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/40 font-mono-num"
                  />
                </div>

                <div>
                  <label
                    htmlFor="task-time-input"
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Vaqti (ixtiyoriy)
                  </label>
                  <input
                    id="task-time-input"
                    type="time"
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/40 font-mono-num"
                  />
                </div>

                <div>
                  <label
                    htmlFor="task-category-input"
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    <Folder className="w-3.5 h-3.5 text-slate-400" />
                    Toifa
                  </label>
                  <select
                    id="task-category-input"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="task-reminder-input"
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    <Bell className="w-3.5 h-3.5 text-slate-400" />
                    Eslatma vaqti
                  </label>
                  <input
                    id="task-reminder-input"
                    type="datetime-local"
                    value={reminderAt}
                    onChange={(e) => setReminderAt(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/40 font-mono-num"
                  />
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-medium rounded-xl bg-violet-600 hover:bg-violet-700 active:scale-[0.98] text-white shadow-sm shadow-violet-600/20 transition-all"
                >
                  {editingTask ? 'Saqlash' : 'Vazifa qo‘shish'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
