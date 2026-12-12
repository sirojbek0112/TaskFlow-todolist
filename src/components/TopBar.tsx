import React, { useState, useRef, useEffect } from 'react';
import { Menu, Search, Bell, ChevronDown, X, Check, User, Mail } from 'lucide-react';
import { NavSection, Task } from '../types';
import { formatReminderLabel, getUserInitials } from '../utils/uzbekLocale';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  userName: string;
  userEmail: string;
  userEmoji: string;
  onUpdateProfile: (name: string, email: string, emoji: string) => void;
  tasks: Task[];
  onOpenMobileMenu: () => void;
  onNavigate: (section: NavSection) => void;
  onEditTask: (task: Task) => void;
  isHeroView?: boolean;
}

const EMOJI_PRESETS = ['👋', '🚀', '✨', '☀️', '🎯', '💼'];

export const TopBar: React.FC<TopBarProps> = ({
  searchQuery,
  onSearchChange,
  userName,
  userEmail,
  userEmoji,
  onUpdateProfile,
  tasks,
  onOpenMobileMenu,
  onNavigate,
  onEditTask,
  isHeroView = true,
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const [draftName, setDraftName] = useState(userName);
  const [draftEmail, setDraftEmail] = useState(userEmail);
  const [draftEmoji, setDraftEmoji] = useState(userEmoji);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Sync draft when external props change
  useEffect(() => {
    setDraftName(userName);
    setDraftEmail(userEmail);
    setDraftEmoji(userEmoji);
  }, [userName, userEmail, userEmoji]);

  // Ctrl + K keyboard shortcut to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const upcomingReminders = tasks
    .filter((t) => !t.completed && Boolean(t.reminderAt))
    .sort((a, b) => a.reminderAt.localeCompare(b.reminderAt));

  const initials = getUserInitials(userName);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim() || 'Sirojbek';
    const cleanEmail = draftEmail.trim() || 'sirojbek.ish.uchun@gmail.com';
    const cleanEmoji = draftEmoji.trim() || '👋';
    onUpdateProfile(cleanName, cleanEmail, cleanEmoji);
    setIsProfileOpen(false);
  };

  return (
    <header className="relative z-30 px-4 sm:px-6 lg:px-8 pt-4 pb-2 flex items-center justify-between gap-3 sm:gap-6">
      {/* Left: Mobile Menu + Frosted Search Pill */}
      <div className="flex items-center gap-2.5 flex-1 max-w-md min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Navigatsiyani ochish"
          className={`lg:hidden w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
            isHeroView
              ? 'bg-white/25 hover:bg-white/35 text-white backdrop-blur-md border border-white/30'
              : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700'
          }`}
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Vazifalarni qidirish..."
            aria-label="Vazifalarni qidirish"
            className="w-full h-10 pl-10 pr-20 text-sm rounded-full bg-white/80 dark:bg-[#161B33]/85 backdrop-blur-md border border-white/60 dark:border-white/15 text-slate-800 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-400/60 transition-all"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Qidiruvni tozalash"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-slate-200/75 dark:bg-white/10 text-[11px] font-medium text-slate-600 dark:text-slate-300 font-mono-num absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
              Ctrl + K
            </span>
          )}
        </div>
      </div>

      {/* Right: Notification Bell + User Profile Pill */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setIsNotifOpen((v) => !v);
              setIsProfileOpen(false);
            }}
            aria-label="Eslatmalar"
            className="relative w-10 h-10 rounded-full bg-white/80 dark:bg-[#161B33]/85 backdrop-blur-md border border-white/60 dark:border-white/15 flex items-center justify-center text-slate-700 dark:text-slate-200 shadow-sm hover:bg-white dark:hover:bg-[#1E2444] transition-colors"
          >
            <Bell className="w-4 h-4" />
            {upcomingReminders.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-mono-num font-bold flex items-center justify-center shadow-sm">
                {upcomingReminders.length}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white dark:bg-[#14192E] border border-slate-200/90 dark:border-slate-700/80 shadow-2xl p-4 z-50">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
                  Eslatmalar
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('reminders');
                    setIsNotifOpen(false);
                  }}
                  className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline"
                >
                  Barchasi
                </button>
              </div>
              {upcomingReminders.length === 0 ? (
                <p className="py-5 text-center text-xs text-slate-500 dark:text-slate-400">
                  Faol eslatmalar hozircha yo‘q
                </p>
              ) : (
                <div className="mt-2 divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto">
                  {upcomingReminders.slice(0, 5).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        onEditTask(t);
                        setIsNotifOpen(false);
                      }}
                      className="w-full py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-lg px-2 -mx-1 transition-colors"
                    >
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                        {t.title}
                      </p>
                      <p className="text-[11px] text-sky-600 dark:text-sky-400 font-mono-num mt-0.5">
                        {formatReminderLabel(t.reminderAt)}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Profile Avatar & Editor Popover */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setIsProfileOpen((v) => !v);
              setIsNotifOpen(false);
            }}
            aria-label="Foydalanuvchi profili"
            className="h-10 pl-1.5 pr-2.5 rounded-full bg-white/80 dark:bg-[#161B33]/85 backdrop-blur-md border border-white/60 dark:border-white/15 flex items-center gap-1.5 shadow-sm hover:bg-white dark:hover:bg-[#1E2444] transition-colors"
          >
            <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#3730A3] to-[#6D28D9] text-white text-xs font-display font-bold flex items-center justify-center">
              {initials}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
          </button>

          {isProfileOpen && (
            <form
              onSubmit={handleSaveProfile}
              className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white dark:bg-[#14192E] border border-slate-200/90 dark:border-slate-700/80 shadow-2xl p-4 space-y-3.5 z-50"
            >
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#3730A3] to-[#6D28D9] text-white text-sm font-display font-bold flex items-center justify-center shrink-0">
                  {getUserInitials(draftName)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-50 truncate">
                    {draftName || 'Sirojbek'} {draftEmoji}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {draftEmail || 'sirojbek.ish.uchun@gmail.com'}
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-name-input"
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                >
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Foydalanuvchi nomi</span>
                </label>
                <input
                  id="profile-name-input"
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={28}
                  placeholder="Masalan: Sirojbek"
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-email-input"
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                >
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>Email manzili</span>
                </label>
                <input
                  id="profile-email-input"
                  type="email"
                  value={draftEmail}
                  onChange={(e) => setDraftEmail(e.target.value)}
                  placeholder="sirojbek.ish.uchun@gmail.com"
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Salomlashuv emojisi
                </span>
                <div className="flex items-center gap-1.5">
                  {EMOJI_PRESETS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setDraftEmoji(em)}
                      className={`w-8 h-8 rounded-lg text-base flex items-center justify-center transition-all ${
                        draftEmoji === em
                          ? 'bg-violet-100 dark:bg-violet-500/25 ring-2 ring-violet-500'
                          : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Profilni saqlash</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </header>
  );
};
