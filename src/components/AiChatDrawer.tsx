import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Send,
  Trash2,
  CheckCircle2,
  StickyNote,
  Bot,
  AlertCircle,
  History,
  MessageSquarePlus,
  ChevronLeft,
  MessageSquare,
} from 'lucide-react';
import {
  Category,
  ChatAddedNote,
  ChatAddedTask,
  ChatMessage,
  ChatSession,
  Task,
} from '../types';
import {
  PRIORITY_LABELS,
  formatUzbekShortDate,
  generateId,
  getTodayISO,
} from '../utils/uzbekLocale';

interface AiChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
  onUpdateSessionMessages: (
    sessionId: string,
    updater: (prev: ChatMessage[]) => ChatMessage[]
  ) => void;
  tasks: Task[];
  categories: Category[];
  userName: string;
  onAddTasksFromAI: (tasks: ChatAddedTask[]) => void;
  onAddNotesFromAI: (notes: ChatAddedNote[]) => void;
}

const STARTER_PROMPTS = [
  'Tushunmagan mavzuni sodda qilib tushuntirib ber',
  'Bugungi vazifalarimni bajarish tartibini maslahat ber',
  'Ingliz tilini o‘rganish uchun 3 ta vazifa tuzib ro‘yxatimga qo‘shib qo‘y',
  'Ertaga soat 09:00 ga sport mashg‘ulotini vazifa qilib qo‘sh',
];

function formatTimeHHMM(isoString: string): string {
  try {
    const dt = new Date(isoString);
    return dt.toLocaleTimeString('uz-UZ', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch {
    return '';
  }
}

export const AiChatDrawer: React.FC<AiChatDrawerProps> = ({
  isOpen,
  onClose,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onUpdateSessionMessages,
  tasks,
  categories,
  userName,
  onAddTasksFromAI,
  onAddNotesFromAI,
}) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const messages = activeSession?.messages || [];

  useEffect(() => {
    if (isOpen && !showHistory) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, showHistory, messages.length, isLoading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading || !activeSession) return;

    const targetSessionId = activeSession.id;
    setErrorMsg('');

    const userMsg: ChatMessage = {
      id: generateId('msg'),
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    onUpdateSessionMessages(targetSessionId, () => nextMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          context: {
            todayISO: getTodayISO(),
            userName,
            categories: categories.map((c) => ({ id: c.id, name: c.name })),
            tasksSummary: tasks.slice(0, 25).map((t) => ({
              title: t.title,
              completed: t.completed,
              dueDate: t.dueDate,
              priority: t.priority,
            })),
          },
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        addedTasks?: ChatAddedTask[];
        addedNotes?: ChatAddedNote[];
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || "AI bilan bog'lanishda xatolik yuz berdi.");
      }

      const addedTasks = Array.isArray(data.addedTasks) ? data.addedTasks : [];
      const addedNotes = Array.isArray(data.addedNotes) ? data.addedNotes : [];

      if (addedTasks.length > 0) {
        onAddTasksFromAI(addedTasks);
      }
      if (addedNotes.length > 0) {
        onAddNotesFromAI(addedNotes);
      }

      const assistantMsg: ChatMessage = {
        id: generateId('msg'),
        role: 'assistant',
        content: data.reply || 'Tayyor.',
        addedTasks: addedTasks.length > 0 ? addedTasks : undefined,
        addedNotes: addedNotes.length > 0 ? addedNotes : undefined,
        createdAt: new Date().toISOString(),
      };

      onUpdateSessionMessages(targetSessionId, (prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Xatolik yuz berdi, qayta urinib ko'ring.";
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const sessionsWithMessages = sessions
    .filter((s) => s.messages.length > 0)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/35 backdrop-blur-[2px]"
          />

          {/* Slide-Over Panel */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="TaskFlow AI Yordamchi"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md h-full bg-white dark:bg-[#111623] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="h-16 px-4 sm:px-5 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                {showHistory ? (
                  <button
                    type="button"
                    onClick={() => setShowHistory(false)}
                    aria-label="Suhbatga qaytish"
                    className="p-1.5 -ml-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-sky-500 text-white flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50 truncate">
                    {showHistory ? 'Suhbatlar tarixi' : 'TaskFlow AI Yordamchi'}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {showHistory
                      ? `${sessionsWithMessages.length} ta saqlangan suhbat`
                      : 'Savol bering yoki vazifalarni ro‘yxatga qo‘shing'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowHistory((v) => !v)}
                  aria-label="Suhbatlar tarixi"
                  title="Suhbatlar tarixi"
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                    showHistory
                      ? 'bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Tarix</span>
                  {sessionsWithMessages.length > 0 && (
                    <span className="font-mono-num text-[10px] opacity-80">
                      ({sessionsWithMessages.length})
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onNewSession();
                    setShowHistory(false);
                    setErrorMsg('');
                  }}
                  aria-label="Yangi suhbat boshlash"
                  title="Yangi suhbat"
                  className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <MessageSquarePlus className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Chatni yopish"
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body: Either History List or Active Chat */}
            {showHistory ? (
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onNewSession();
                    setShowHistory(false);
                    setErrorMsg('');
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageSquarePlus className="w-4 h-4" />
                  <span>Yangi suhbat boshlash</span>
                </button>

                {sessionsWithMessages.length === 0 ? (
                  <div className="py-12 text-center">
                    <History className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2.5" />
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      Suhbatlar tarixi hozircha bo‘sh
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                      AI bilan yozishgan barcha suhbatlaringiz shu yerda avtomatik
                      saqlanadi.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 pt-1">
                    {sessionsWithMessages.map((session) => {
                      const isCurrent = session.id === activeSession?.id;
                      const lastMsg =
                        session.messages[session.messages.length - 1]?.content || '';
                      return (
                        <div
                          key={session.id}
                          className={`group rounded-xl border p-3 transition-all flex items-start justify-between gap-2 ${
                            isCurrent
                              ? 'border-violet-400 bg-violet-50/70 dark:bg-violet-500/15'
                              : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131926] hover:border-violet-300 dark:hover:border-violet-500/40'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onSelectSession(session.id);
                              setShowHistory(false);
                            }}
                            className="flex-1 min-w-0 text-left"
                          >
                            <div className="flex items-center gap-2">
                              <MessageSquare className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                              <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                                {session.title}
                              </p>
                            </div>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                              {lastMsg}
                            </p>
                            <p className="mt-1.5 text-[11px] text-slate-400 dark:text-slate-500 font-mono-num">
                              {formatUzbekShortDate(session.updatedAt.slice(0, 10))} ·{' '}
                              {formatTimeHHMM(session.updatedAt)} ·{' '}
                              {session.messages.length} xabar
                            </p>
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteSession(session.id)}
                            aria-label="Suhbatni o'chirish"
                            title="Suhbatni o'chirish"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 shrink-0 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4">
                  {messages.length === 0 ? (
                    <div className="py-6 space-y-5">
                      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                          Salom, {userName}!
                        </p>
                        <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          Tushunmagan har qanday mavzuni so‘rashingiz mumkin. Barcha
                          yozishmalaringiz avtomatik saqlanadi va sahifa yangilanganda
                          ham tarixda turadi.
                        </p>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-medium text-slate-400 dark:text-slate-500 px-1">
                          Namuna savollar
                        </p>
                        {STARTER_PROMPTS.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => sendMessage(prompt)}
                            className="w-full text-left px-3.5 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131926] hover:border-violet-400 dark:hover:border-violet-500/50 hover:bg-violet-50/40 dark:hover:bg-violet-500/10 text-xs sm:text-sm text-slate-700 dark:text-slate-200 transition-colors"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isUser = msg.role === 'user';
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            isUser ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div
                            className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                              isUser
                                ? 'bg-violet-600 text-white rounded-br-sm'
                                : 'bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                            }`}
                          >
                            {msg.content}
                          </div>

                          <span className="mt-1 px-1 text-[10px] text-slate-400 dark:text-slate-500 font-mono-num">
                            {formatUzbekShortDate(msg.createdAt.slice(0, 10))} ·{' '}
                            {formatTimeHHMM(msg.createdAt)}
                          </span>

                          {/* Display Tasks Added by AI */}
                          {msg.addedTasks && msg.addedTasks.length > 0 && (
                            <div className="mt-2 max-w-[92%] w-full rounded-xl border border-emerald-200/80 dark:border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/25 p-3 space-y-2">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>
                                  Ro‘yxatga {msg.addedTasks.length} ta vazifa qo‘shildi
                                </span>
                              </div>
                              <div className="space-y-1.5">
                                {msg.addedTasks.map((t, i) => (
                                  <div
                                    key={i}
                                    className="rounded-lg bg-white/80 dark:bg-slate-900/70 border border-emerald-200/50 dark:border-emerald-800/40 px-2.5 py-2 text-xs"
                                  >
                                    <p className="font-medium text-slate-800 dark:text-slate-100">
                                      {t.title}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                                      {t.priority ? PRIORITY_LABELS[t.priority] : "O'rtacha"} ·{' '}
                                      {t.dueDate ? formatUzbekShortDate(t.dueDate) : 'Bugun'}
                                      {t.dueTime ? `, ${t.dueTime}` : ''}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Display Notes Added by AI */}
                          {msg.addedNotes && msg.addedNotes.length > 0 && (
                            <div className="mt-2 max-w-[92%] w-full rounded-xl border border-sky-200/80 dark:border-sky-500/30 bg-sky-50/60 dark:bg-sky-950/25 p-3 space-y-1.5">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300">
                                <StickyNote className="w-3.5 h-3.5" />
                                <span>Shaxsiy qaydlarga saqlandi</span>
                              </div>
                              {msg.addedNotes.map((n, i) => (
                                <div
                                  key={i}
                                  className="text-xs text-slate-700 dark:text-slate-200"
                                >
                                  <span className="font-medium">{n.title}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}

                  {/* Loading Indicator */}
                  {isLoading && (
                    <div className="flex items-start">
                      <div className="rounded-2xl rounded-bl-sm bg-slate-100 dark:bg-slate-800/80 px-4 py-3 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span className="inline-flex gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce" />
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce"
                            style={{ animationDelay: '120ms' }}
                          />
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce"
                            style={{ animationDelay: '240ms' }}
                          />
                        </span>
                        <span>AI javob tayyorlamoqda...</span>
                      </div>
                    </div>
                  )}

                  {/* Error Message */}
                  {errorMsg && (
                    <div className="rounded-xl border border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 p-3 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div ref={scrollEndRef} />
                </div>

                {/* Input Form */}
                <form
                  onSubmit={handleSubmit}
                  className="p-4 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#111623] shrink-0"
                >
                  <div className="flex items-end gap-2">
                    <textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          sendMessage(input);
                        }
                      }}
                      rows={2}
                      placeholder="Savol bering yoki 'shularni ro‘yxatimga qo‘sh' deb yozing..."
                      aria-label="AI chat xabari"
                      className="flex-1 px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 resize-none"
                    />
                    <button
                      type="submit"
                      disabled={!input.trim() || isLoading}
                      aria-label="Xabar yuborish"
                      className="h-10 w-10 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white flex items-center justify-center shrink-0 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
