import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  GripVertical,
  Pencil,
  Trash2,
  Bell,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { Category, Priority, Task } from '../types';
import {
  PRIORITY_LABELS,
  formatReminderLabel,
  formatUzbekShortDate,
  isOverdue,
} from '../utils/uzbekLocale';

interface TaskCardProps {
  task: Task;
  category?: Category;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  draggable?: boolean;
  isDragging?: boolean;
  isDragOver?: boolean;
  onDragStart?: (id: string) => void;
  onDragOver?: (e: React.DragEvent, id: string) => void;
  onDrop?: (id: string) => void;
  onDragEnd?: () => void;
  onMoveStep?: (id: string, direction: 'up' | 'down') => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
}

const PRIORITY_TEXT_COLOR: Record<Priority, string> = {
  high: 'text-rose-600 dark:text-rose-400 font-medium',
  medium: 'text-amber-600 dark:text-amber-400 font-medium',
  low: 'text-sky-600 dark:text-sky-400',
};

const CATEGORY_TEXT_DOT: Record<Category['color'], string> = {
  violet: 'bg-violet-500',
  sky: 'bg-sky-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  slate: 'bg-slate-500',
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  category,
  onToggleComplete,
  onEdit,
  onDelete,
  draggable = false,
  isDragging = false,
  isDragOver = false,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onMoveStep,
  canMoveUp,
  canMoveDown,
}) => {
  const [expanded, setExpanded] = useState(false);
  const overdue = isOverdue(task.dueDate, task.completed);

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: isDragging ? 0.45 : 1, y: 0 }}
      exit={{ opacity: 0, y: -4, transition: { duration: 0.15 } }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      draggable={draggable}
      onDragStart={() => onDragStart?.(task.id)}
      onDragOver={(e) => {
        if (!draggable) return;
        e.preventDefault();
        onDragOver?.(e, task.id);
      }}
      onDrop={(e) => {
        if (!draggable) return;
        e.preventDefault();
        onDrop?.(task.id);
      }}
      onDragEnd={() => onDragEnd?.()}
      className={`group relative rounded-xl border transition-all duration-150 ${
        isDragOver
          ? 'border-violet-500 ring-2 ring-violet-500/20 bg-violet-50/40 dark:bg-violet-500/10'
          : task.completed
          ? 'border-slate-200/70 dark:border-slate-800/70 bg-slate-50/70 dark:bg-slate-900/40'
          : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#131926] hover:border-violet-300/80 dark:hover:border-violet-500/40 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-3.5">
        {/* Drag Handle */}
        {draggable && (
          <div
            title="Tartibni o'zgartirish uchun sudrang"
            className="hidden sm:flex items-center pt-1 text-slate-300 dark:text-slate-600 group-hover:text-slate-400 dark:group-hover:text-slate-400 cursor-grab active:cursor-grabbing shrink-0"
          >
            <GripVertical className="w-4 h-4" />
          </div>
        )}

        {/* Animated Completion Checkbox */}
        <button
          type="button"
          onClick={() => onToggleComplete(task.id)}
          aria-label={
            task.completed
              ? `"${task.title}" vazifasini bajarilmagan deb belgilash`
              : `"${task.title}" vazifasini bajarilgan deb belgilash`
          }
          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all duration-150 active:scale-90 ${
            task.completed
              ? 'bg-violet-600 border-violet-600 text-white'
              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-violet-500 dark:hover:border-violet-400'
          }`}
        >
          {task.completed && (
            <motion.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              <Check className="w-3.5 h-3.5 stroke-[2.6]" />
            </motion.span>
          )}
        </button>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => (task.note ? setExpanded((v) => !v) : onEdit(task))}
              className={`text-left text-sm sm:text-[15px] font-medium leading-snug transition-colors break-words ${
                task.completed
                  ? 'line-through text-slate-400 dark:text-slate-500'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {task.title}
            </button>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-0.5 shrink-0 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity duration-150">
              {draggable && onMoveStep && (
                <>
                  <button
                    type="button"
                    disabled={!canMoveUp}
                    onClick={() => onMoveStep(task.id, 'up')}
                    aria-label="Yuqoriga surish"
                    className="sm:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={!canMoveDown}
                    onClick={() => onMoveStep(task.id, 'down')}
                    aria-label="Pastga surish"
                    className="sm:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
              {task.note && (
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  aria-label={expanded ? 'Izohni yopish' : "Izohni ko'rish"}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {expanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label="Vazifani tahrirlash"
                title="Tahrirlash"
                className="p-1.5 rounded-lg text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(task.id)}
                aria-label="Vazifani o'chirish"
                title="O'chirish"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Unboxed Clean Typographic Metadata Line */}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            {category && (
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${CATEGORY_TEXT_DOT[category.color]}`}
                />
                <span>{category.name}</span>
              </span>
            )}

            {category && <span aria-hidden="true">·</span>}

            <span className={PRIORITY_TEXT_COLOR[task.priority]}>
              {PRIORITY_LABELS[task.priority]} muhimlik
            </span>

            {task.dueDate && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={`font-mono-num ${
                    overdue
                      ? 'text-rose-600 dark:text-rose-400 font-medium'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {overdue ? 'Muddati o‘tgan: ' : ''}
                  {formatUzbekShortDate(task.dueDate)}
                  {task.dueTime ? `, ${task.dueTime}` : ''}
                </span>
              </>
            )}

            {task.reminderAt && !task.completed && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-mono-num">
                  <Bell className="w-3 h-3" />
                  <span>{formatReminderLabel(task.reminderAt)}</span>
                </span>
              </>
            )}
          </div>

          {/* Note Preview or Full Note */}
          {task.note && (
            <p
              className={`mt-2 text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed ${
                expanded ? 'whitespace-pre-wrap' : 'line-clamp-1'
              }`}
            >
              {task.note}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
};
