import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, X, Check } from 'lucide-react';
import { Task } from '../types';

interface ReminderToastProps {
  activeReminders: Task[];
  onDismiss: (taskId: string) => void;
  onCompleteTask: (taskId: string) => void;
  onSnooze: (taskId: string) => void;
}

export const ReminderToast: React.FC<ReminderToastProps> = ({
  activeReminders,
  onDismiss,
  onCompleteTask,
  onSnooze,
}) => {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)]">
      <AnimatePresence>
        {activeReminders.map((task) => (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-sky-200 dark:border-sky-500/40 bg-white dark:bg-[#131926] shadow-xl p-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-sky-100 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                    Eslatma vaqti keldi
                  </span>
                  <button
                    type="button"
                    onClick={() => onDismiss(task.id)}
                    aria-label="Eslatmani yopish"
                    className="p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                  {task.title}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onCompleteTask(task.id)}
                    className="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-medium inline-flex items-center gap-1 transition-colors"
                  >
                    <Check className="w-3 h-3" />
                    <span>Bajarildi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSnooze(task.id)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors"
                  >
                    +15 daqiqa
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
