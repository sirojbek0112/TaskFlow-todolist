import React from 'react';
import {
  Home,
  Sun,
  CalendarClock,
  Star,
  CheckCircle2,
  LayoutGrid,
  CalendarDays,
  StickyNote,
  Layers,
  Bell,
  Bot,
  Moon,
  X,
} from 'lucide-react';
import { NavSection, Task, ThemeMode } from '../types';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  tasks: Task[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  todayISO: string;
  onOpenAiChat: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  tasks,
  theme,
  onToggleTheme,
  isOpenMobile,
  onCloseMobile,
  todayISO,
  onOpenAiChat,
}) => {
  const todayCount = tasks.filter((t) => !t.completed && t.dueDate === todayISO).length;
  const upcomingCount = tasks.filter((t) => !t.completed && t.dueDate > todayISO).length;
  const importantCount = tasks.filter((t) => !t.completed && t.priority === 'high').length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const allCount = tasks.length;
  const reminderCount = tasks.filter((t) => !t.completed && Boolean(t.reminderAt)).length;

  const primaryItems: {
    id: NavSection;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }[] = [
    { id: 'dashboard', label: 'Bosh sahifa', icon: <Home className="w-4 h-4" /> },
    {
      id: 'today',
      label: 'Bugun',
      icon: <Sun className="w-4 h-4 text-amber-300" />,
      count: todayCount,
    },
    {
      id: 'upcoming',
      label: 'Kelgusi vazifalar',
      icon: <CalendarClock className="w-4 h-4" />,
      count: upcomingCount,
    },
    {
      id: 'important',
      label: 'Muhim vazifalar',
      icon: <Star className="w-4 h-4 text-amber-300" />,
      count: importantCount,
    },
    {
      id: 'completed',
      label: 'Bajarilganlar',
      icon: <CheckCircle2 className="w-4 h-4" />,
      count: completedCount,
    },
    {
      id: 'all',
      label: 'Barcha vazifalar',
      icon: <LayoutGrid className="w-4 h-4" />,
      count: allCount,
    },
  ];

  const secondaryItems: {
    id: NavSection;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }[] = [
    { id: 'calendar', label: 'Taqvim', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'notes', label: 'Qaydlar', icon: <StickyNote className="w-4 h-4" /> },
    { id: 'categories', label: 'Toifalar', icon: <Layers className="w-4 h-4" /> },
    {
      id: 'reminders',
      label: 'Eslatmalar',
      icon: <Bell className="w-4 h-4" />,
      count: reminderCount,
    },
  ];

  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const sidebarContent = (
    <aside className="relative flex flex-col h-full w-[248px] bg-gradient-to-b from-[#0E0B26] via-[#130F36] to-[#1B1348] text-indigo-100 border-r border-white/10 select-none overflow-hidden">
      {/* Ambient Violet Glows */}
      <div
        className="pointer-events-none absolute -top-20 -left-16 w-56 h-56 rounded-full bg-violet-600/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-12 w-56 h-56 rounded-full bg-indigo-500/25 blur-3xl"
        aria-hidden="true"
      />

      {/* Brand Header */}
      <div className="relative px-5 pt-6 pb-5 flex flex-col items-center text-center shrink-0">
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Menyuni yopish"
          className="lg:hidden absolute right-3 top-3 p-1.5 rounded-lg text-indigo-200/70 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="flex flex-col items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-2xl p-1"
        >
          <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#7C68FF] via-[#6D28D9] to-[#4338CA] flex items-center justify-center text-white shadow-lg shadow-violet-600/40 ring-1 ring-white/25 group-hover:scale-105 transition-transform duration-150">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-6 h-6"
              aria-hidden="true"
            >
              <path d="M5 12.5l4.5 4.5L19 7" />
            </svg>
          </span>
          <span className="mt-2.5 font-display text-lg font-bold tracking-tight text-white">
            TaskFlow
          </span>
          <span className="text-[11px] text-indigo-200/65 mt-0.5">
            Orzular sari bir qadam!
          </span>
        </button>
      </div>

      {/* Main Navigation */}
      <div className="relative flex-1 overflow-y-auto px-3 pb-3 space-y-4">
        <nav aria-label="Asosiy bo'limlar" className="space-y-1">
          {primaryItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#6D28D9] to-[#7C3AED] text-white shadow-md shadow-violet-600/35 ring-1 ring-white/20'
                    : 'text-indigo-100/75 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  <span className={isActive ? 'text-white' : 'text-indigo-200/75'}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`font-mono-num text-[11px] ml-2 ${
                      isActive ? 'text-white/90 font-semibold' : 'text-indigo-200/50'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="h-px bg-white/10 mx-2" />

        {/* Secondary Navigation */}
        <nav aria-label="Reja va vositalar" className="space-y-1">
          {secondaryItems.map((item) => {
            const isActive =
              activeSection === item.id ||
              (item.id === 'categories' && activeSection.startsWith('category:'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#6D28D9] to-[#7C3AED] text-white shadow-md shadow-violet-600/35 ring-1 ring-white/20'
                    : 'text-indigo-100/75 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  <span className={isActive ? 'text-white' : 'text-indigo-200/75'}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`font-mono-num text-[11px] ml-2 ${
                      isActive ? 'text-white/90 font-semibold' : 'text-indigo-200/50'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom AI Assistant Card & Theme Switcher */}
      <div className="relative px-3.5 pb-4 pt-2 space-y-3.5 shrink-0">
        <div className="rounded-2xl bg-white/[0.06] border border-white/12 p-3.5 text-center backdrop-blur-sm">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500/30 to-sky-400/30 border border-white/15 flex items-center justify-center mx-auto text-amber-300">
            <Bot className="w-4 h-4" />
          </div>
          <p className="mt-2 font-display text-xs font-semibold text-amber-300">
            AI Yordamchi
          </p>
          <p className="mt-1 text-[11px] text-indigo-100/65 leading-snug">
            Savol bering va vazifalarni bir zumda ro‘yxatga qo‘shing
          </p>
          <button
            type="button"
            onClick={() => {
              onOpenAiChat();
              onCloseMobile();
            }}
            className="mt-3 w-full py-2 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#8B5CF6] text-white text-xs font-semibold shadow-md shadow-violet-600/30 transition-all active:scale-[0.98]"
          >
            AI Chatni ochish
          </button>
        </div>

        {/* Light / Dark Mode Switch */}
        <div className="flex items-center justify-center gap-3 py-1">
          <Sun
            className={`w-4 h-4 transition-colors ${
              theme === 'light' ? 'text-amber-300' : 'text-indigo-200/40'
            }`}
          />
          <button
            type="button"
            role="switch"
            aria-checked={theme === 'dark'}
            aria-label={
              theme === 'dark' ? "Yorug' rejimga o'tish" : "Qorong'i rejimga o'tish"
            }
            onClick={onToggleTheme}
            className="relative w-11 h-6 rounded-full bg-white/15 border border-white/20 p-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <span
              className={`block w-4.5 h-4.5 rounded-full bg-gradient-to-r from-violet-400 to-sky-300 shadow-sm transition-transform duration-200 ${
                theme === 'dark' ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
          <Moon
            className={`w-4 h-4 transition-colors ${
              theme === 'dark' ? 'text-sky-300' : 'text-indigo-200/45'
            }`}
          />
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <div className="hidden lg:block shrink-0 h-screen sticky top-0">{sidebarContent}</div>

      {/* Mobile drawer overlay */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px] transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
