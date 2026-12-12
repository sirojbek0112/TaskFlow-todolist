import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, X, Bot, Plus } from 'lucide-react';
import {
  Category,
  ChatAddedNote,
  ChatAddedTask,
  ChatMessage,
  ChatSession,
  NavSection,
  NoteTone,
  PersonalNote,
  Priority,
  Task,
  ThemeMode,
} from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  INITIAL_CATEGORIES,
  createInitialNotes,
  createInitialTasks,
} from './data/initialData';
import { generateId, getTodayISO } from './utils/uzbekLocale';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { HeroMountainBackdrop } from './components/HeroMountainBackdrop';
import { DashboardView } from './components/DashboardView';
import { TaskListView } from './components/TaskListView';
import { CalendarView } from './components/CalendarView';
import { NotesView } from './components/NotesView';
import { CategoriesView } from './components/CategoriesView';
import { RemindersView } from './components/RemindersView';
import { TaskModal } from './components/TaskModal';
import { ReminderToast } from './components/ReminderToast';
import { AiChatDrawer } from './components/AiChatDrawer';

interface UndoState {
  message: string;
  previousTasks: Task[];
}

export default function App() {
  const [theme, setTheme] = useLocalStorage<ThemeMode>('taskflow_theme', 'light');
  const [userName, setUserName] = useLocalStorage<string>('taskflow_username', 'Sirojbek');
  const [userEmail, setUserEmail] = useLocalStorage<string>(
    'taskflow_useremail',
    'sirojbek.ish.uchun@gmail.com'
  );
  const [userEmoji, setUserEmoji] = useLocalStorage<string>('taskflow_useremoji', '👋');

  const [categories, setCategories] = useLocalStorage<Category[]>(
    'taskflow_categories',
    INITIAL_CATEGORIES
  );
  const [tasks, setTasks] = useLocalStorage<Task[]>('taskflow_tasks', createInitialTasks);
  const [notes, setNotes] = useLocalStorage<PersonalNote[]>(
    'taskflow_notes',
    createInitialNotes
  );

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Task Modal state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalDefaultDate, setModalDefaultDate] = useState<string | undefined>(undefined);

  // Active Reminder Toast IDs
  const [activeReminderIds, setActiveReminderIds] = useState<string[]>([]);

  // Undo Toast state
  const [undoState, setUndoState] = useState<UndoState | null>(null);

  // AI Chat Drawer state (multi-session persistent history)
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);
  const [chatSessions, setChatSessions] = useLocalStorage<ChatSession[]>(
    'taskflow_ai_sessions',
    () => {
      const nowIso = new Date().toISOString();
      try {
        const legacyRaw = window.localStorage.getItem('taskflow_ai_chat');
        if (legacyRaw) {
          const legacyMsgs = JSON.parse(legacyRaw) as ChatMessage[];
          if (Array.isArray(legacyMsgs) && legacyMsgs.length > 0) {
            const firstUser = legacyMsgs.find((m) => m.role === 'user');
            return [
              {
                id: generateId('chat'),
                title: (firstUser?.content || 'Oldingi suhbat').slice(0, 48),
                messages: legacyMsgs,
                createdAt: legacyMsgs[0].createdAt || nowIso,
                updatedAt: legacyMsgs[legacyMsgs.length - 1].createdAt || nowIso,
              },
            ];
          }
        }
      } catch {
        // Ignore parse errors
      }
      return [
        {
          id: generateId('chat'),
          title: 'Yangi suhbat',
          messages: [],
          createdAt: nowIso,
          updatedAt: nowIso,
        },
      ];
    }
  );
  const [activeChatSessionId, setActiveChatSessionId] = useLocalStorage<string>(
    'taskflow_ai_active_session',
    () => chatSessions[0]?.id || ''
  );

  // Ensure activeChatSessionId always points to an existing session
  useEffect(() => {
    if (chatSessions.length === 0) {
      const nowIso = new Date().toISOString();
      const fresh: ChatSession = {
        id: generateId('chat'),
        title: 'Yangi suhbat',
        messages: [],
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setChatSessions([fresh]);
      setActiveChatSessionId(fresh.id);
    } else if (!chatSessions.some((s) => s.id === activeChatSessionId)) {
      setActiveChatSessionId(chatSessions[0].id);
    }
  }, [chatSessions, activeChatSessionId, setChatSessions, setActiveChatSessionId]);

  const handleNewChatSession = useCallback(() => {
    const existingEmpty = chatSessions.find((s) => s.messages.length === 0);
    if (existingEmpty) {
      setActiveChatSessionId(existingEmpty.id);
      return;
    }
    const nowIso = new Date().toISOString();
    const fresh: ChatSession = {
      id: generateId('chat'),
      title: 'Yangi suhbat',
      messages: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setChatSessions((prev) => [fresh, ...prev]);
    setActiveChatSessionId(fresh.id);
  }, [chatSessions, setActiveChatSessionId, setChatSessions]);

  const handleDeleteChatSession = useCallback(
    (sessionId: string) => {
      setChatSessions((prev) => {
        const remaining = prev.filter((s) => s.id !== sessionId);
        if (remaining.length === 0) {
          const nowIso = new Date().toISOString();
          const fresh: ChatSession = {
            id: generateId('chat'),
            title: 'Yangi suhbat',
            messages: [],
            createdAt: nowIso,
            updatedAt: nowIso,
          };
          setActiveChatSessionId(fresh.id);
          return [fresh];
        }
        if (sessionId === activeChatSessionId) {
          setActiveChatSessionId(remaining[0].id);
        }
        return remaining;
      });
    },
    [activeChatSessionId, setActiveChatSessionId, setChatSessions]
  );

  const handleUpdateSessionMessages = useCallback(
    (sessionId: string, updater: (prev: ChatMessage[]) => ChatMessage[]) => {
      const nowIso = new Date().toISOString();
      setChatSessions((prev) =>
        prev.map((session) => {
          if (session.id !== sessionId) return session;
          const updatedMsgs = updater(session.messages);
          const firstUserMsg = updatedMsgs.find((m) => m.role === 'user');
          const nextTitle = firstUserMsg
            ? firstUserMsg.content.slice(0, 48)
            : session.title;
          return {
            ...session,
            title: nextTitle,
            messages: updatedMsgs,
            updatedAt: nowIso,
          };
        })
      );
    },
    [setChatSessions]
  );

  const todayISO = getTodayISO();

  // Upgrade legacy default placeholder name once if user hasn't customized it
  useEffect(() => {
    if (userName === 'Foydalanuvchi') {
      setUserName('Sirojbek');
    }
  }, [userName, setUserName]);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Check reminders every 15 seconds
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const currentLocalISO = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
        now.getDate()
      )}T${pad(now.getHours())}:${pad(now.getMinutes())}`;

      const dueIds: string[] = [];
      tasks.forEach((t) => {
        if (
          !t.completed &&
          t.reminderAt &&
          !t.reminderNotified &&
          t.reminderAt <= currentLocalISO
        ) {
          dueIds.push(t.id);
        }
      });

      if (dueIds.length > 0) {
        setActiveReminderIds((prev) => Array.from(new Set([...prev, ...dueIds])));
        setTasks((prev) =>
          prev.map((t) =>
            dueIds.includes(t.id) ? { ...t, reminderNotified: true } : t
          )
        );
      }
    };

    checkReminders();
    const timer = window.setInterval(checkReminders, 15000);
    return () => window.clearInterval(timer);
  }, [tasks, setTasks]);

  // Auto-hide undo toast after 5 seconds
  useEffect(() => {
    if (!undoState) return;
    const t = window.setTimeout(() => setUndoState(null), 5000);
    return () => window.clearTimeout(t);
  }, [undoState]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleUpdateProfile = (name: string, email: string, emoji: string) => {
    setUserName(name);
    setUserEmail(email);
    setUserEmoji(emoji);
  };

  // Task CRUD
  const handleToggleComplete = useCallback(
    (id: string) => {
      const nowIso = new Date().toISOString();
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                completed: !t.completed,
                completedAt: !t.completed ? nowIso : null,
              }
            : t
        )
      );
      setActiveReminderIds((prev) => prev.filter((rId) => rId !== id));
    },
    [setTasks]
  );

  const handleQuickAdd = useCallback(
    (
      title: string,
      dueDate: string,
      priority: Priority = 'medium',
      categoryId?: string
    ) => {
      const nowIso = new Date().toISOString();
      setTasks((prev) => {
        const minOrder = prev.reduce((min, t) => Math.min(min, t.order), 0);
        const newTask: Task = {
          id: generateId('task'),
          title,
          note: '',
          completed: false,
          completedAt: null,
          dueDate,
          dueTime: '',
          priority,
          categoryId: categoryId || categories[0]?.id || 'cat_work',
          reminderAt: '',
          reminderNotified: false,
          order: minOrder - 1,
          createdAt: nowIso,
        };
        return [newTask, ...prev];
      });
    },
    [categories, setTasks]
  );

  const handleSaveTaskModal = useCallback(
    (
      data: Omit<Task, 'id' | 'completed' | 'completedAt' | 'order' | 'createdAt'>,
      editingId?: string
    ) => {
      if (editingId) {
        setTasks((prev) =>
          prev.map((t) => (t.id === editingId ? { ...t, ...data } : t))
        );
      } else {
        const nowIso = new Date().toISOString();
        setTasks((prev) => {
          const minOrder = prev.reduce((min, t) => Math.min(min, t.order), 0);
          const newTask: Task = {
            id: generateId('task'),
            ...data,
            completed: false,
            completedAt: null,
            order: minOrder - 1,
            createdAt: nowIso,
          };
          return [newTask, ...prev];
        });
      }
    },
    [setTasks]
  );

  const handleDeleteTask = useCallback(
    (id: string) => {
      const target = tasks.find((t) => t.id === id);
      if (target) {
        setUndoState({
          message: `“${target.title}” o‘chirildi`,
          previousTasks: tasks,
        });
      }
      setTasks((prev) => prev.filter((t) => t.id !== id));
      setActiveReminderIds((prev) => prev.filter((rId) => rId !== id));
    },
    [tasks, setTasks]
  );

  const handleClearCompleted = useCallback(() => {
    const completedCount = tasks.filter((t) => t.completed).length;
    if (completedCount === 0) return;
    setUndoState({
      message: `${completedCount} ta bajarilgan vazifa tozalandi`,
      previousTasks: tasks,
    });
    setTasks((prev) => prev.filter((t) => !t.completed));
  }, [tasks, setTasks]);

  const handleClearReminder = useCallback(
    (id: string) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, reminderAt: '', reminderNotified: false } : t
        )
      );
      setActiveReminderIds((prev) => prev.filter((rId) => rId !== id));
    },
    [setTasks]
  );

  const handleUndo = () => {
    if (!undoState) return;
    setTasks(undoState.previousTasks);
    setUndoState(null);
  };

  // Drag & Drop reordering
  const handleReorderTasks = useCallback(
    (draggedId: string, targetId: string) => {
      setTasks((prev) => {
        const ordered = [...prev].sort((a, b) => a.order - b.order);
        const fromIndex = ordered.findIndex((t) => t.id === draggedId);
        const toIndex = ordered.findIndex((t) => t.id === targetId);
        if (fromIndex === -1 || toIndex === -1) return prev;

        const [moved] = ordered.splice(fromIndex, 1);
        ordered.splice(toIndex, 0, moved);

        return ordered.map((t, idx) => ({ ...t, order: idx }));
      });
    },
    [setTasks]
  );

  const handleMoveStep = useCallback(
    (id: string, direction: 'up' | 'down', visibleIds: string[]) => {
      const idx = visibleIds.indexOf(id);
      if (idx === -1) return;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= visibleIds.length) return;
      handleReorderTasks(id, visibleIds[swapIdx]);
    },
    [handleReorderTasks]
  );

  // Category CRUD
  const handleAddCategory = (name: string, color: Category['color']) => {
    const newCat: Category = {
      id: generateId('cat'),
      name,
      color,
    };
    setCategories((prev) => [...prev, newCat]);
  };

  const handleDeleteCategory = (id: string) => {
    if (categories.length <= 1) return;
    const fallbackId = categories.find((c) => c.id !== id)?.id || '';
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setTasks((prev) =>
      prev.map((t) => (t.categoryId === id ? { ...t, categoryId: fallbackId } : t))
    );
    if (activeSection === `category:${id}`) {
      setActiveSection('categories');
    }
  };

  // Notes CRUD
  const handleAddNote = (title: string, content: string, tone: NoteTone) => {
    const nowIso = new Date().toISOString();
    const newNote: PersonalNote = {
      id: generateId('note'),
      title,
      content,
      pinned: false,
      tone,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setNotes((prev) => [newNote, ...prev]);
  };

  const handleUpdateNote = (
    id: string,
    title: string,
    content: string,
    tone: NoteTone
  ) => {
    const nowIso = new Date().toISOString();
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, title, content, tone, updatedAt: nowIso } : n
      )
    );
  };

  const handleTogglePinNote = (id: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n))
    );
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  // AI Task & Note insertion handlers
  const handleAddTasksFromAI = useCallback(
    (incoming: ChatAddedTask[]) => {
      if (!incoming.length) return;
      const nowIso = new Date().toISOString();
      const validCatIds = new Set(categories.map((c) => c.id));
      const fallbackCatId = categories[0]?.id || 'cat_work';

      setTasks((prev) => {
        let minOrder = prev.reduce((min, t) => Math.min(min, t.order), 0);
        const created: Task[] = incoming.map((item) => {
          minOrder -= 1;
          const priority: Priority =
            item.priority === 'high' ||
            item.priority === 'medium' ||
            item.priority === 'low'
              ? item.priority
              : 'medium';
          const categoryId =
            item.categoryId && validCatIds.has(item.categoryId)
              ? item.categoryId
              : fallbackCatId;

          return {
            id: generateId('task'),
            title: item.title,
            note: item.note || '',
            completed: false,
            completedAt: null,
            dueDate: item.dueDate || todayISO,
            dueTime: item.dueTime || '',
            priority,
            categoryId,
            reminderAt: '',
            reminderNotified: false,
            order: minOrder,
            createdAt: nowIso,
          };
        });
        return [...created, ...prev];
      });
    },
    [categories, setTasks, todayISO]
  );

  const handleAddNotesFromAI = useCallback(
    (incoming: ChatAddedNote[]) => {
      if (!incoming.length) return;
      const nowIso = new Date().toISOString();
      setNotes((prev) => {
        const created: PersonalNote[] = incoming.map((item) => ({
          id: generateId('note'),
          title: item.title,
          content: item.content,
          pinned: false,
          tone: item.tone || 'violet',
          createdAt: nowIso,
          updatedAt: nowIso,
        }));
        return [...created, ...prev];
      });
    },
    [setNotes]
  );

  // Reminder toast handlers
  const handleSnoozeReminder = (taskId: string) => {
    const snoozeDate = new Date(Date.now() + 15 * 60000);
    const pad = (n: number) => String(n).padStart(2, '0');
    const newReminder = `${snoozeDate.getFullYear()}-${pad(
      snoozeDate.getMonth() + 1
    )}-${pad(snoozeDate.getDate())}T${pad(snoozeDate.getHours())}:${pad(
      snoozeDate.getMinutes()
    )}`;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, reminderAt: newReminder, reminderNotified: false }
          : t
      )
    );
    setActiveReminderIds((prev) => prev.filter((id) => id !== taskId));
  };

  const activeReminderTasks = tasks.filter(
    (t) => activeReminderIds.includes(t.id) && !t.completed
  );

  // Modal helpers
  const openNewTaskModal = (defaultDate?: string) => {
    setEditingTask(null);
    setModalDefaultDate(defaultDate !== undefined ? defaultDate : todayISO);
    setIsTaskModalOpen(true);
  };

  const openEditTaskModal = (task: Task) => {
    setEditingTask(task);
    setModalDefaultDate(undefined);
    setIsTaskModalOpen(true);
  };

  // Section Titles in Uzbek
  const getSectionTitle = (): string => {
    if (activeSection === 'dashboard') return 'Bosh sahifa';
    if (activeSection === 'today') return 'Bugungi vazifalar';
    if (activeSection === 'upcoming') return 'Kelgusi vazifalar';
    if (activeSection === 'important') return 'Muhim vazifalar';
    if (activeSection === 'completed') return 'Bajarilgan vazifalar';
    if (activeSection === 'all') return 'Barcha vazifalar';
    if (activeSection === 'calendar') return 'Taqvim';
    if (activeSection === 'notes') return 'Shaxsiy qaydlar';
    if (activeSection === 'categories') return 'Toifalar';
    if (activeSection === 'reminders') return 'Eslatmalar';
    if (activeSection.startsWith('category:')) {
      const catId = activeSection.replace('category:', '');
      return categories.find((c) => c.id === catId)?.name || 'Toifa';
    }
    return 'TaskFlow';
  };

  const modalDefaultCategory = activeSection.startsWith('category:')
    ? activeSection.replace('category:', '')
    : undefined;

  const modalDefaultPriority: Priority =
    activeSection === 'important' ? 'high' : 'medium';

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#DFDDF8] via-[#EBEAFD] to-[#DCE5FA] dark:from-[#0B0E1D] dark:via-[#10142A] dark:to-[#0C1122] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        tasks={tasks}
        theme={theme}
        onToggleTheme={toggleTheme}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        todayISO={todayISO}
        onOpenAiChat={() => setIsAiChatOpen(true)}
      />

      <div className="relative flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* Atmospheric Mountain Twilight Sky Backdrop */}
        <HeroMountainBackdrop />

        <TopBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          userName={userName}
          userEmail={userEmail}
          userEmoji={userEmoji}
          onUpdateProfile={handleUpdateProfile}
          tasks={tasks}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onNavigate={setActiveSection}
          onEditTask={openEditTaskModal}
          isHeroView={activeSection === 'dashboard'}
        />

        <main className="relative z-10 flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-10">
          {activeSection !== 'dashboard' && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 pt-2">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white drop-shadow-sm">
                {getSectionTitle()}
              </h1>
              <button
                type="button"
                onClick={() => openNewTaskModal()}
                className="h-9 px-4 rounded-full bg-white/90 dark:bg-violet-600 hover:bg-white dark:hover:bg-violet-700 text-slate-900 dark:text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-md transition-all active:scale-[0.98]"
              >
                <Plus className="w-4 h-4" />
                <span>Yangi vazifa</span>
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeSection === 'dashboard' ? (
                <DashboardView
                  userName={userName}
                  userEmoji={userEmoji}
                  onUpdateUserName={setUserName}
                  tasks={tasks}
                  notes={notes}
                  categories={categories}
                  searchQuery={searchQuery}
                  onToggleComplete={handleToggleComplete}
                  onOpenNewTaskModal={openNewTaskModal}
                  onEditTask={openEditTaskModal}
                  onDeleteTask={handleDeleteTask}
                  onReorderTasks={handleReorderTasks}
                  onNavigate={setActiveSection}
                  onOpenAiChat={() => setIsAiChatOpen(true)}
                />
              ) : activeSection === 'calendar' ? (
                <CalendarView
                  tasks={tasks}
                  categories={categories}
                  onToggleComplete={handleToggleComplete}
                  onEditTask={openEditTaskModal}
                  onDeleteTask={handleDeleteTask}
                  onQuickAdd={handleQuickAdd}
                  onOpenNewTaskForDate={(dateISO) => openNewTaskModal(dateISO)}
                />
              ) : activeSection === 'notes' ? (
                <NotesView
                  notes={notes}
                  onAddNote={handleAddNote}
                  onUpdateNote={handleUpdateNote}
                  onTogglePin={handleTogglePinNote}
                  onDeleteNote={handleDeleteNote}
                />
              ) : activeSection === 'categories' ? (
                <CategoriesView
                  categories={categories}
                  tasks={tasks}
                  onAddCategory={handleAddCategory}
                  onDeleteCategory={handleDeleteCategory}
                  onSelectCategory={setActiveSection}
                />
              ) : activeSection === 'reminders' ? (
                <RemindersView
                  tasks={tasks}
                  categories={categories}
                  onToggleComplete={handleToggleComplete}
                  onEditTask={openEditTaskModal}
                  onClearReminder={handleClearReminder}
                  onOpenNewTaskModal={() => openNewTaskModal()}
                />
              ) : (
                <TaskListView
                  section={activeSection}
                  tasks={tasks}
                  categories={categories}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onToggleComplete={handleToggleComplete}
                  onQuickAdd={handleQuickAdd}
                  onEditTask={openEditTaskModal}
                  onDeleteTask={handleDeleteTask}
                  onClearCompleted={handleClearCompleted}
                  onReorderTasks={handleReorderTasks}
                  onMoveStep={handleMoveStep}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Create / Edit Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={handleSaveTaskModal}
        editingTask={editingTask}
        categories={categories}
        defaultDate={modalDefaultDate}
        defaultCategoryId={modalDefaultCategory}
        defaultPriority={modalDefaultPriority}
      />

      {/* Active Reminder Toast */}
      <ReminderToast
        activeReminders={activeReminderTasks}
        onDismiss={(id) =>
          setActiveReminderIds((prev) => prev.filter((rId) => rId !== id))
        }
        onCompleteTask={handleToggleComplete}
        onSnooze={handleSnoozeReminder}
      />

      {/* Undo Snackbar */}
      <AnimatePresence>
        {undoState && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs sm:text-sm shadow-xl border border-slate-700/60"
          >
            <span className="truncate max-w-[220px] sm:max-w-xs">
              {undoState.message}
            </span>
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-1 font-semibold text-violet-300 hover:text-violet-200 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Bekor qilish</span>
            </button>
            <button
              type="button"
              onClick={() => setUndoState(null)}
              aria-label="Yopish"
              className="p-0.5 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile / Subpage Floating AI Assistant Trigger */}
      {!isAiChatOpen && (
        <button
          type="button"
          onClick={() => setIsAiChatOpen(true)}
          aria-label="AI Yordamchini ochish"
          className={`${
            activeSection === 'dashboard' ? 'lg:hidden' : ''
          } fixed bottom-5 left-5 lg:left-auto lg:right-5 z-30 h-10 px-4 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#8B5CF6] active:scale-[0.98] text-white text-xs sm:text-sm font-medium shadow-lg shadow-violet-600/30 inline-flex items-center gap-2 transition-all duration-150`}
        >
          <Bot className="w-4 h-4" />
          <span>AI Yordamchi</span>
        </button>
      )}

      {/* AI Chat Slide-Over Drawer */}
      <AiChatDrawer
        isOpen={isAiChatOpen}
        onClose={() => setIsAiChatOpen(false)}
        sessions={chatSessions}
        activeSessionId={activeChatSessionId}
        onSelectSession={setActiveChatSessionId}
        onNewSession={handleNewChatSession}
        onDeleteSession={handleDeleteChatSession}
        onUpdateSessionMessages={handleUpdateSessionMessages}
        tasks={tasks}
        categories={categories}
        userName={userName}
        onAddTasksFromAI={handleAddTasksFromAI}
        onAddNotesFromAI={handleAddNotesFromAI}
      />
    </div>
  );
}
