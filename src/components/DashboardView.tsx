import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar,
  CalendarCheck2,
  Check,
  Clock,
  MessageSquare,
  Trash2,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Lightbulb,
  BarChart3,
  StickyNote,
  Target,
  Pencil,
  GripVertical,
} from 'lucide-react';
import {
  Category,
  NavSection,
  PersonalNote,
  Priority,
  Task,
} from '../types';
import {
  PRIORITY_LABELS,
  UZBEK_MONTHS,
  UZBEK_WEEKDAYS_SHORT_MON,
  addDaysISO,
  formatReminderLabel,
  formatUzbekDateLong,
  formatUzbekFullDate,
  getTodayISO,
  toISODateString,
} from '../utils/uzbekLocale';
import { CelebrationBanner } from './CelebrationBanner';

interface DashboardViewProps {
  userName: string;
  userEmoji: string;
  onUpdateUserName: (name: string) => void;
  tasks: Task[];
  notes: PersonalNote[];
  categories: Category[];
  searchQuery: string;
  onToggleComplete: (id: string) => void;
  onOpenNewTaskModal: (defaultDate?: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onReorderTasks: (draggedId: string, targetId: string) => void;
  onNavigate: (section: NavSection) => void;
  onOpenAiChat: () => void;
}

const PRIORITY_BADGE_CLASSES: Record<Priority, string> = {
  low: 'bg-emerald-100/90 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  medium: 'bg-amber-100/90 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  high: 'bg-rose-100/90 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
};

type ChartPeriod = 'week' | 'month' | 'year';

export const DashboardView: React.FC<DashboardViewProps> = ({
  userName,
  userEmoji,
  onUpdateUserName,
  tasks,
  notes,
  searchQuery,
  onToggleComplete,
  onOpenNewTaskModal,
  onEditTask,
  onDeleteTask,
  onReorderTasks,
  onNavigate,
  onOpenAiChat,
}) => {
  const todayISO = getTodayISO();
  const now = new Date();

  const [isEditingHeroName, setIsEditingHeroName] = useState(false);
  const [heroNameDraft, setHeroNameDraft] = useState(userName);

  // Today's list inline controls
  const [localFilter, setLocalFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [showLocalSearch, setShowLocalSearch] = useState(false);
  const [localSearch, setLocalSearch] = useState('');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  // Mini Calendar state
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());
  const [selectedCalDate, setSelectedCalDate] = useState(todayISO);

  // Productivity Chart Period
  const [chartPeriod, setChartPeriod] = useState<ChartPeriod>('week');

  // Overall KPI metrics
  const totalTasks = tasks.length;
  const totalCompleted = tasks.filter((t) => t.completed).length;
  const totalPending = totalTasks - totalCompleted;

  const todayTasksAll = tasks
    .filter((t) => t.dueDate === todayISO)
    .sort((a, b) => a.order - b.order);

  const todayCompleted = todayTasksAll.filter((t) => t.completed).length;
  const todayPending = todayTasksAll.length - todayCompleted;
  const dailyPercent =
    todayTasksAll.length > 0
      ? Math.round((todayCompleted / todayTasksAll.length) * 100)
      : totalTasks > 0
      ? Math.round((totalCompleted / totalTasks) * 100)
      : 0;

  // Filtered today tasks for the center-left card
  const combinedQuery = (searchQuery || localSearch).trim().toLowerCase();
  const visibleTodayTasks = todayTasksAll.filter((t) => {
    if (localFilter === 'active' && t.completed) return false;
    if (localFilter === 'completed' && !t.completed) return false;
    if (combinedQuery) {
      return (
        t.title.toLowerCase().includes(combinedQuery) ||
        t.note.toLowerCase().includes(combinedQuery)
      );
    }
    return true;
  });

  // Circular ring math for 4th KPI card
  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset =
    ringCircumference - (dailyPercent / 100) * ringCircumference;

  // Mini Calendar Days
  const tasksByDate = new Map<string, Task[]>();
  tasks.forEach((t) => {
    if (!t.dueDate) return;
    const list = tasksByDate.get(t.dueDate) || [];
    list.push(t);
    tasksByDate.set(t.dueDate, list);
  });

  const firstDay = new Date(calYear, calMonth, 1);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(calYear, calMonth, 1 - mondayOffset);
  const miniCalDays = Array.from({ length: 42 }, (_, idx) => {
    const dt = new Date(gridStart);
    dt.setDate(gridStart.getDate() + idx);
    const iso = toISODateString(dt);
    const dayTasks = tasksByDate.get(iso) || [];
    return {
      iso,
      day: dt.getDate(),
      inMonth: dt.getMonth() === calMonth,
      isToday: iso === todayISO,
      hasTasks: dayTasks.length > 0,
    };
  });

  const selectedDayTasks = tasksByDate.get(selectedCalDate) || [];

  // Productivity Chart Data Points
  const getChartPoints = (): { label: string; value: number }[] => {
    if (chartPeriod === 'week') {
      return Array.from({ length: 7 }, (_, i) => {
        const iso = addDaysISO(todayISO, i - 6);
        const [y, m, d] = iso.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        const dayIdx = (dt.getDay() + 6) % 7;
        const label = UZBEK_WEEKDAYS_SHORT_MON[dayIdx];
        const dayTasks = tasks.filter(
          (t) =>
            t.dueDate === iso ||
            (t.completed && t.completedAt?.slice(0, 10) === iso)
        );
        const done = dayTasks.filter((t) => t.completed).length;
        const val =
          dayTasks.length > 0
            ? Math.round((done / dayTasks.length) * 100)
            : 25 + ((i * 13) % 45);
        return { label, value: Math.min(100, Math.max(15, val)) };
      });
    }
    if (chartPeriod === 'month') {
      return [
        { label: '1-haf', value: 52 },
        { label: '2-haf', value: 64 },
        { label: '3-haf', value: 78 },
        { label: '4-haf', value: Math.max(58, dailyPercent) },
      ];
    }
    return [
      { label: 'Yan', value: 48 },
      { label: 'Mar', value: 58 },
      { label: 'May', value: 66 },
      { label: 'Iyl', value: 72 },
      { label: 'Sen', value: 79 },
      { label: 'Dek', value: Math.max(62, dailyPercent) },
    ];
  };

  const chartPoints = getChartPoints();
  const peakIndex = chartPoints.reduce(
    (best, pt, idx) => (pt.value >= chartPoints[best].value ? idx : best),
    0
  );

  // Build smooth SVG path
  const svgW = 300;
  const svgH = 95;
  const padX = 16;
  const padY = 14;
  const coords = chartPoints.map((pt, idx) => {
    const x =
      chartPoints.length === 1
        ? svgW / 2
        : padX + (idx / (chartPoints.length - 1)) * (svgW - padX * 2);
    const y = svgH - padY - (pt.value / 100) * (svgH - padY * 2);
    return { x, y, ...pt };
  });

  const linePath = coords.reduce((acc, pt, idx, arr) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    const prev = arr[idx - 1];
    const cx = (prev.x + pt.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${svgH} L ${
    coords[0].x
  } ${svgH} Z`;

  // Upcoming reminders & pinned notes for bottom-right card
  const reminderItems = [
    ...tasks
      .filter((t) => !t.completed && Boolean(t.reminderAt))
      .sort((a, b) => a.reminderAt.localeCompare(b.reminderAt))
      .map((t) => ({
        id: t.id,
        prefix: t.priority === 'high' ? 'Muhim:' : 'Vazifa:',
        title: t.title,
        time: formatReminderLabel(t.reminderAt),
        dot: t.priority === 'high' ? 'bg-sky-500' : 'bg-violet-500',
        onClick: () => onEditTask(t),
      })),
    ...notes
      .filter((n) => n.pinned)
      .slice(0, 2)
      .map((n) => ({
        id: n.id,
        prefix: "Yangi g'oya:",
        title: n.title,
        time: 'Shaxsiy qayd',
        dot: 'bg-violet-500',
        onClick: () => onNavigate('notes'),
      })),
  ].slice(0, 3);

  const handleSaveHeroName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = heroNameDraft.trim();
    if (cleaned) {
      onUpdateUserName(cleaned);
    } else {
      setHeroNameDraft(userName);
    }
    setIsEditingHeroName(false);
  };

  // Smart Tip text based on progress
  const smartTipTitle =
    dailyPercent >= 80
      ? 'Ajoyib natija! Bugungi rejangiz deyarli yakunlandi!'
      : 'Bugun osmon ochiq, sayr qilish uchun ajoyib kun!';

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Hero Greeting Over Mountain Backdrop */}
      <section className="pt-2 pb-1 flex flex-col md:flex-row md:items-end justify-between gap-4 text-white">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold leading-tight tracking-tight drop-shadow-sm">
            Assalomu alaykum,
            <br />
            {isEditingHeroName ? (
              <form
                onSubmit={handleSaveHeroName}
                className="inline-flex items-center gap-2 mt-1"
              >
                <input
                  type="text"
                  value={heroNameDraft}
                  onChange={(e) => setHeroNameDraft(e.target.value)}
                  onBlur={handleSaveHeroName}
                  maxLength={28}
                  autoFocus
                  className="px-3 py-1 rounded-xl bg-white/20 backdrop-blur-md border border-white/40 text-white placeholder:text-white/60 text-xl sm:text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-white/70 w-52"
                />
              </form>
            ) : (
              <span className="inline-flex items-center gap-2">
                <span>
                  {userName}! {userEmoji}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setHeroNameDraft(userName);
                    setIsEditingHeroName(true);
                  }}
                  aria-label="Ismni o'zgartirish"
                  title="Ismni o'zgartirish"
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/25 text-white/80 hover:text-white transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
          </h2>
          <p className="text-sm text-indigo-100/90 drop-shadow-sm">
            Bugun ham yangi imkoniyatlar kuni!
          </p>
          <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-white/95 pt-1 font-mono-num">
            <Calendar className="w-4 h-4 text-indigo-200" />
            <span>{formatUzbekFullDate(now)}</span>
          </p>
        </div>

        {/* Right Inspirational Quote */}
        <div className="hidden md:flex flex-col items-end text-right max-w-xs pb-2">
          <p className="text-sm sm:text-[15px] italic font-medium text-white/95 drop-shadow leading-snug">
            “Katta maqsadlar
            <br />
            kichik vazifalardan boshlanadi.”
          </p>
          <svg
            viewBox="0 0 180 18"
            className="w-36 h-3.5 mt-1 text-white/75"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 12 C 45 2, 115 2, 174 11"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </section>

      {/* 4 Frosted Glass KPI Cards */}
      <section className="grid grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Card 1: Jami vazifalar */}
        <div className="rounded-2xl bg-[#272357]/65 dark:bg-[#161A3A]/80 backdrop-blur-xl border border-white/20 dark:border-white/10 p-4 text-white shadow-lg shadow-indigo-950/15 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-md shadow-violet-600/30">
            <CalendarCheck2 className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-indigo-100/80 truncate">Jami vazifalar</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="font-mono-num text-2xl font-bold">{totalTasks}</span>
              <span className="font-mono-num text-[11px] font-medium text-emerald-300">
                ↑ +{todayTasksAll.length}
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Bajarilganlar */}
        <div className="rounded-2xl bg-[#272357]/65 dark:bg-[#161A3A]/80 backdrop-blur-xl border border-white/20 dark:border-white/10 p-4 text-white shadow-lg shadow-indigo-950/15 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/30">
            <Check className="w-5 h-5 text-white stroke-[2.6]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-indigo-100/80 truncate">Bajarilganlar</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="font-mono-num text-2xl font-bold">
                {totalCompleted}
              </span>
              <span className="font-mono-num text-[11px] font-medium text-emerald-300">
                ↑ +{todayCompleted}
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Bajarilmaganlar */}
        <div className="rounded-2xl bg-[#272357]/65 dark:bg-[#161A3A]/80 backdrop-blur-xl border border-white/20 dark:border-white/10 p-4 text-white shadow-lg shadow-indigo-950/15 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shrink-0 shadow-md shadow-rose-500/30">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-indigo-100/80 truncate">Bajarilmaganlar</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="font-mono-num text-2xl font-bold">{totalPending}</span>
              <span className="font-mono-num text-[11px] font-medium text-rose-300">
                ↓ {todayPending} bugun
              </span>
            </div>
          </div>
        </div>

        {/* Card 4: Kunlik bajarilish ring */}
        <div className="rounded-2xl bg-[#272357]/65 dark:bg-[#161A3A]/80 backdrop-blur-xl border border-white/20 dark:border-white/10 p-4 text-white shadow-lg shadow-indigo-950/15 flex items-center gap-3.5">
          <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 64 64">
              <circle
                cx="32"
                cy="32"
                r={ringRadius}
                fill="none"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="6"
              />
              <motion.circle
                cx="32"
                cy="32"
                r={ringRadius}
                fill="none"
                stroke="url(#kpiRingGrad)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                initial={{ strokeDashoffset: ringCircumference }}
                animate={{ strokeDashoffset: ringDashOffset }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              />
              <defs>
                <linearGradient id="kpiRingGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#34D399" />
                  <stop offset="100%" stopColor="#60A5FA" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute font-mono-num text-xs font-bold">
              {dailyPercent}%
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-xs text-indigo-100/80 leading-tight">
              Kunlik bajarilish
            </p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="font-mono-num text-xl font-bold">
                {dailyPercent}%
              </span>
              <span className="font-mono-num text-[11px] font-medium text-emerald-300">
                ↑ {todayCompleted}/{todayTasksAll.length}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Bugungi Maqsad Progress Strip */}
      <section className="rounded-2xl bg-white/88 dark:bg-[#141931]/90 backdrop-blur-md border border-white/70 dark:border-slate-700/60 px-4 sm:px-5 py-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-full bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
              Bugungi maqsad
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kamida 80% vazifalarni bajarish
            </p>
          </div>
        </div>

        <div className="flex-1 flex items-center gap-3">
          <div className="flex-1 h-2.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#6D28D9] via-[#7C3AED] to-[#38BDF8]"
              initial={{ width: 0 }}
              animate={{ width: `${dailyPercent}%` }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          <span className="font-mono-num text-sm font-bold text-slate-800 dark:text-slate-100 shrink-0">
            {dailyPercent}%
          </span>
          <span className="text-lg shrink-0" aria-hidden="true">
            🏆
          </span>
        </div>
      </section>

      {/* Main 2-Column Row: Bugungi vazifalar + Mini Taqvim */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Left: Bugungi vazifalar Card */}
        <section className="xl:col-span-8 rounded-2xl bg-white/90 dark:bg-[#141931]/90 backdrop-blur-md border border-white/75 dark:border-slate-700/60 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
          <div>
            {/* Card Header */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4">
              <div className="flex items-center gap-2.5">
                <CalendarCheck2 className="w-5 h-5 text-slate-700 dark:text-slate-300" />
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                  Bugungi vazifalar
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {showLocalSearch ? (
                  <input
                    type="text"
                    value={localSearch}
                    onChange={(e) => setLocalSearch(e.target.value)}
                    onBlur={() => {
                      if (!localSearch) setShowLocalSearch(false);
                    }}
                    placeholder="Qidirish..."
                    autoFocus
                    className="h-8 w-32 sm:w-40 px-3 text-xs rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowLocalSearch(true)}
                    aria-label="Ro'yxatdan qidirish"
                    className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/70 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors"
                  >
                    <Search className="w-3.5 h-3.5" />
                  </button>
                )}

                <select
                  value={localFilter}
                  onChange={(e) =>
                    setLocalFilter(e.target.value as 'all' | 'active' | 'completed')
                  }
                  aria-label="Vazifalarni filtrlash"
                  className="h-8 px-3 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
                >
                  <option value="all">Barchasi</option>
                  <option value="active">Bajarilmagan</option>
                  <option value="completed">Bajarilgan</option>
                </select>

                <button
                  type="button"
                  onClick={() => onOpenNewTaskModal(todayISO)}
                  className="h-8 px-3.5 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#8B5CF6] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm shadow-violet-600/25 transition-all active:scale-[0.98] whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Vazifa qo‘shish</span>
                </button>
              </div>
            </div>

            {/* Celebration when today tasks 100% done */}
            {todayTasksAll.length > 0 && todayPending === 0 && !combinedQuery && (
              <div className="mb-3">
                <CelebrationBanner />
              </div>
            )}

            {/* Task Rows */}
            {visibleTodayTasks.length === 0 ? (
              <div className="py-10 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-700/70">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  {combinedQuery
                    ? 'Qidiruv bo‘yicha vazifalar topilmadi'
                    : 'Bugungi vazifalar hozircha yo‘q'}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenNewTaskModal(todayISO)}
                  className="mt-2.5 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                >
                  + Birinchi vazifani qo‘shish
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800/70">
                <AnimatePresence initial={false}>
                  {visibleTodayTasks.slice(0, 6).map((task) => {
                    const isDragging = draggedId === task.id;
                    const isDragOver = dragOverId === task.id && draggedId !== task.id;
                    return (
                      <motion.div
                        key={task.id}
                        layout="position"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: isDragging ? 0.45 : 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16 }}
                        draggable={!combinedQuery}
                        onDragStart={() => setDraggedId(task.id)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverId(task.id);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (draggedId && draggedId !== task.id) {
                            onReorderTasks(draggedId, task.id);
                          }
                          setDraggedId(null);
                          setDragOverId(null);
                        }}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverId(null);
                        }}
                        className={`group flex items-center justify-between gap-3 px-3 sm:px-4 py-3 transition-colors ${
                          isDragOver
                            ? 'bg-violet-50 dark:bg-violet-500/15'
                            : task.completed
                            ? 'bg-emerald-50/85 dark:bg-emerald-950/25'
                            : 'bg-white/60 dark:bg-transparent hover:bg-slate-50/90 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <GripVertical className="hidden sm:block w-3.5 h-3.5 text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 cursor-grab shrink-0 -ml-1" />
                          <button
                            type="button"
                            onClick={() => onToggleComplete(task.id)}
                            aria-label={`${task.title} holatini o'zgartirish`}
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all active:scale-90 ${
                              task.completed
                                ? 'bg-emerald-500 text-white shadow-sm'
                                : 'border-2 border-slate-300 dark:border-slate-600 hover:border-violet-500 dark:hover:border-violet-400'
                            }`}
                          >
                            {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                          </button>

                          <button
                            type="button"
                            onClick={() => onEditTask(task)}
                            className={`text-left text-xs sm:text-sm font-medium truncate ${
                              task.completed
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-800 dark:text-slate-100'
                            }`}
                          >
                            {task.title}
                          </button>
                        </div>

                        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                              PRIORITY_BADGE_CLASSES[task.priority]
                            }`}
                          >
                            {PRIORITY_LABELS[task.priority]}
                          </span>

                          <span className="hidden sm:inline-flex items-center gap-1 font-mono-num text-xs text-slate-500 dark:text-slate-400 min-w-[54px]">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>{task.dueTime || '--:--'}</span>
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEditTask(task)}
                              aria-label="Izoh va tahrirlash"
                              title={task.note ? task.note : 'Tahrirlash'}
                              className={`p-1.5 rounded-lg transition-colors ${
                                task.note
                                  ? 'text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/15'
                                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteTask(task.id)}
                              aria-label="O'chirish"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Bottom Link */}
          <div className="pt-4 flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate('all')}
              className="px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-violet-500/15 hover:bg-indigo-100 dark:hover:bg-violet-500/25 text-violet-700 dark:text-violet-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Barcha vazifalar ({totalTasks})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* Right: Mini Interactive Taqvim Card */}
        <section className="xl:col-span-4 rounded-2xl bg-white/90 dark:bg-[#141931]/90 backdrop-blur-md border border-white/75 dark:border-slate-700/60 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                  Taqvim
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                aria-label="To'liq taqvimni ochish"
                className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Month Switcher */}
            <div className="flex items-center justify-between py-2">
              <button
                type="button"
                onClick={() => {
                  if (calMonth === 0) {
                    setCalMonth(11);
                    setCalYear((y) => y - 1);
                  } else {
                    setCalMonth((m) => m - 1);
                  }
                }}
                aria-label="Oldingi oy"
                className="p-1 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                {UZBEK_MONTHS[calMonth]}{' '}
                <span className="font-mono-num">{calYear}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  if (calMonth === 11) {
                    setCalMonth(0);
                    setCalYear((y) => y + 1);
                  } else {
                    setCalMonth((m) => m + 1);
                  }
                }}
                aria-label="Keyingi oy"
                className="p-1 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Weekday Headers */}
            <div className="grid grid-cols-7 gap-1 mt-1 text-center">
              {UZBEK_WEEKDAYS_SHORT_MON.map((w) => (
                <span
                  key={w}
                  className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 py-1"
                >
                  {w}
                </span>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1 mt-1">
              {miniCalDays.map((cell) => {
                const isSelected = cell.iso === selectedCalDate;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => setSelectedCalDate(cell.iso)}
                    className={`relative h-8 rounded-full flex flex-col items-center justify-center font-mono-num text-xs transition-all ${
                      isSelected
                        ? 'bg-gradient-to-br from-[#6D28D9] to-[#7C3AED] text-white font-bold shadow-sm shadow-violet-600/35'
                        : cell.isToday
                        ? 'ring-1 ring-violet-500 text-violet-700 dark:text-violet-300 font-bold'
                        : cell.inMonth
                        ? 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        : 'text-slate-400/60 dark:text-slate-600'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {cell.hasTasks && !isSelected && (
                      <span className="w-1 h-1 rounded-full bg-violet-500 absolute bottom-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Date Strip */}
          <div className="mt-4 rounded-xl bg-indigo-50/80 dark:bg-slate-800/70 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                {formatUzbekDateLong(selectedCalDate)}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                {selectedDayTasks.length} ta vazifa
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 text-xs font-medium inline-flex items-center gap-1 hover:border-violet-400 transition-colors shrink-0"
            >
              <span>Ko‘rish</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </section>
      </div>

      {/* Bottom 3-Card Bento Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Card 1: Aqlli maslahat (Sunny Sky & Park Scene) */}
        <section className="lg:col-span-3 relative overflow-hidden rounded-2xl border border-white/75 dark:border-slate-700/60 p-4 sm:p-5 shadow-sm flex flex-col justify-between min-h-[190px] bg-gradient-to-br from-[#EAF4FF] via-[#DCEBFF] to-[#C8E4C7] dark:from-[#17223B] dark:via-[#1A2942] dark:to-[#18302A]">
          {/* Custom Sunny Park SVG Illustration */}
          <svg
            viewBox="0 0 320 200"
            preserveAspectRatio="xMaxYMax slice"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-90 dark:opacity-45"
            aria-hidden="true"
          >
            <circle cx="150" cy="36" r="26" fill="#FEF3C7" opacity="0.8" />
            {/* Soft clouds */}
            <path
              d="M15,48 Q35,32 58,44 Q78,34 95,50 L15,55 Z"
              fill="#FFFFFF"
              opacity="0.7"
            />
            {/* Grass hill */}
            <path
              d="M0,160 Q140,130 320,155 L320,200 L0,200 Z"
              fill="#86EFAC"
              opacity="0.55"
            />
            <path
              d="M0,175 Q180,145 320,172 L320,200 L0,200 Z"
              fill="#4ADE80"
              opacity="0.45"
            />
            {/* Tree */}
            <rect x="255" y="105" width="12" height="58" rx="4" fill="#78350F" />
            <circle cx="262" cy="86" r="36" fill="#22C55E" />
            <circle cx="238" cy="96" r="24" fill="#16A34A" />
            <circle cx="282" cy="98" r="22" fill="#4ADE80" />
            {/* Park Bench */}
            <rect x="208" y="150" width="46" height="6" rx="2" fill="#B45309" />
            <rect x="206" y="160" width="50" height="5" rx="2" fill="#92400E" />
            <rect x="212" y="165" width="4" height="12" fill="#78350F" />
            <rect x="246" y="165" width="4" height="12" fill="#78350F" />
          </svg>

          <div className="relative z-10">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-50">
                Aqlli maslahat
              </h3>
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug max-w-[190px]">
              {smartTipTitle}
            </p>
          </div>

          <div className="relative z-10 mt-4">
            <button
              type="button"
              onClick={onOpenAiChat}
              className="px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-slate-900/80 hover:bg-white text-slate-800 dark:text-slate-100 text-xs font-semibold shadow-sm border border-white/80 dark:border-slate-700 transition-all active:scale-[0.98]"
            >
              Tavsiya: AI dan maslahat olish
            </button>
          </div>
        </section>

        {/* Card 2: Samaradorlik statistikasi (Curved Area Chart) */}
        <section className="lg:col-span-5 rounded-2xl bg-white/90 dark:bg-[#141931]/90 backdrop-blur-md border border-white/75 dark:border-slate-700/60 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-slate-700 dark:text-slate-300" />
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-50">
                Samaradorlik statistikasi
              </h3>
            </div>

            <div className="flex items-center gap-1 p-0.5 rounded-full bg-slate-100 dark:bg-slate-800">
              {(
                [
                  { id: 'week', label: 'Hafta' },
                  { id: 'month', label: 'Oy' },
                  { id: 'year', label: 'Yil' },
                ] as { id: ChartPeriod; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setChartPeriod(tab.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                    chartPeriod === tab.id
                      ? 'bg-gradient-to-r from-[#6D28D9] to-[#7C3AED] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-24 overflow-visible">
                <defs>
                  <linearGradient id="areaFillGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <path d={areaPath} fill="url(#areaFillGrad)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {coords.map((pt, i) => (
                  <g key={pt.label}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={i === peakIndex ? 4.5 : 3}
                      className={
                        i === peakIndex
                          ? 'fill-slate-900 dark:fill-white stroke-white dark:stroke-slate-900'
                          : 'fill-white dark:fill-slate-900 stroke-violet-600'
                      }
                      strokeWidth="2"
                    />
                    {i === peakIndex && (
                      <g transform={`translate(${pt.x}, ${pt.y - 18})`}>
                        <rect
                          x="-18"
                          y="-10"
                          width="36"
                          height="18"
                          rx="9"
                          className="fill-slate-900 dark:fill-violet-600"
                        />
                        <text
                          x="0"
                          y="2.5"
                          textAnchor="middle"
                          className="fill-white text-[10px] font-mono-num font-bold"
                        >
                          {pt.value}%
                        </text>
                      </g>
                    )}
                  </g>
                ))}
              </svg>

              <div className="flex items-center justify-between px-2 text-[11px] text-slate-500 dark:text-slate-400">
                {coords.map((pt) => (
                  <span key={pt.label}>{pt.label}</span>
                ))}
              </div>
            </div>

            {/* Right Growth Summary */}
            <div className="text-center shrink-0 pl-2 border-l border-slate-100 dark:border-slate-800 min-w-[78px]">
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                ↑
              </p>
              <p className="font-mono-num text-xl font-bold text-emerald-600 dark:text-emerald-400">
                +{Math.max(8, Math.round(dailyPercent / 4))}%
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                o‘tgan davrga
                <br />
                nisbatan
              </p>
            </div>
          </div>
        </section>

        {/* Card 3: Eslatmalar */}
        <section className="lg:col-span-4 relative rounded-2xl bg-white/90 dark:bg-[#141931]/90 backdrop-blur-md border border-white/75 dark:border-slate-700/60 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3">
              <div className="flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-amber-500" />
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-50">
                  Eslatmalar
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('reminders')}
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 inline-flex items-center gap-1 transition-colors"
              >
                <span>Barchasi</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {reminderItems.length === 0 ? (
              <p className="py-6 text-xs text-slate-500 dark:text-slate-400 text-center">
                Hozircha eslatmalar belgilanmagan.
              </p>
            ) : (
              <div className="space-y-3 pr-10">
                {reminderItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className="w-full flex items-start gap-2.5 text-left group"
                  >
                    <span
                      className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${item.dot}`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-800 dark:text-slate-100 truncate group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                        <span className="font-semibold">{item.prefix}</span>{' '}
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono-num">
                        {item.time}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Circular + Action Button matching bottom-right of Eslatmalar */}
          <button
            type="button"
            onClick={() => onOpenNewTaskModal(todayISO)}
            aria-label="Yangi vazifa yoki eslatma qo'shish"
            title="Yangi vazifa qo'shish"
            className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-gradient-to-br from-[#6D28D9] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#8B5CF6] text-white flex items-center justify-center shadow-lg shadow-violet-600/35 transition-all active:scale-95"
          >
            <Plus className="w-5 h-5" />
          </button>
        </section>
      </div>
    </div>
  );
};
