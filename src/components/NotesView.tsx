import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Pin, Trash2, Pencil, Search, StickyNote, X, Check } from 'lucide-react';
import { NoteTone, PersonalNote } from '../types';
import { formatUzbekShortDate } from '../utils/uzbekLocale';

interface NotesViewProps {
  notes: PersonalNote[];
  onAddNote: (title: string, content: string, tone: NoteTone) => void;
  onUpdateNote: (id: string, title: string, content: string, tone: NoteTone) => void;
  onTogglePin: (id: string) => void;
  onDeleteNote: (id: string) => void;
}

const TONE_SURFACE: Record<NoteTone, string> = {
  neutral:
    'bg-white dark:bg-[#131926] border-slate-200/90 dark:border-slate-800',
  violet:
    'bg-violet-50/60 dark:bg-violet-950/25 border-violet-200/80 dark:border-violet-800/60',
  sky: 'bg-sky-50/60 dark:bg-sky-950/25 border-sky-200/80 dark:border-sky-800/60',
  amber:
    'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200/80 dark:border-amber-800/50',
};

const TONE_OPTIONS: { id: NoteTone; label: string; dot: string }[] = [
  { id: 'neutral', label: 'Oq', dot: 'bg-slate-400' },
  { id: 'violet', label: 'Binafsha', dot: 'bg-violet-500' },
  { id: 'sky', label: "Och ko'k", dot: 'bg-sky-500' },
  { id: 'amber', label: 'Mayin sariq', dot: 'bg-amber-500' },
];

export const NotesView: React.FC<NotesViewProps> = ({
  notes,
  onAddNote,
  onUpdateNote,
  onTogglePin,
  onDeleteNote,
}) => {
  const [search, setSearch] = useState('');
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tone, setTone] = useState<NoteTone>('neutral');

  const openNewComposer = () => {
    setEditingNoteId(null);
    setTitle('');
    setContent('');
    setTone('neutral');
    setIsComposerOpen(true);
  };

  const openEditComposer = (note: PersonalNote) => {
    setEditingNoteId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setTone(note.tone);
    setIsComposerOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim() || 'Sarlavhasiz qayd';
    const trimmedContent = content.trim();
    if (!trimmedContent && !title.trim()) return;

    if (editingNoteId) {
      onUpdateNote(editingNoteId, trimmedTitle, trimmedContent, tone);
    } else {
      onAddNote(trimmedTitle, trimmedContent, tone);
    }
    setIsComposerOpen(false);
    setEditingNoteId(null);
  };

  const query = search.trim().toLowerCase();
  const filteredNotes = notes
    .filter((n) => {
      if (!query) return true;
      return (
        n.title.toLowerCase().includes(query) ||
        n.content.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Qaydlar orasidan qidirish..."
            className="w-full h-10 pl-9 pr-8 text-sm rounded-xl bg-white dark:bg-[#131926] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Qidiruvni tozalash"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={openNewComposer}
          className="h-10 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 active:scale-[0.98] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Yangi qayd</span>
        </button>
      </div>

      {/* Inline Note Composer Modal / Card */}
      <AnimatePresence>
        {isComposerOpen && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            onSubmit={handleSave}
            className={`rounded-2xl border p-5 space-y-4 shadow-sm ${TONE_SURFACE[tone]}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {editingNoteId ? 'Qaydni tahrirlash' : 'Yangi shaxsiy qayd'}
              </span>
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                aria-label="Yopish"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Qayd sarlavhasi..."
              autoFocus
              className="w-full px-3.5 py-2 text-sm font-semibold rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
            />

            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              placeholder="Fikrlaringiz, g‘oyalar yoki muhim qaydlarni yozing..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 resize-y"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">Fon rangi:</span>
                <div className="flex items-center gap-1.5">
                  {TONE_OPTIONS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTone(t.id)}
                      title={t.label}
                      aria-label={t.label}
                      className={`w-5 h-5 rounded-full ${t.dot} transition-transform ${
                        tone === t.id
                          ? 'ring-2 ring-offset-2 ring-violet-500 dark:ring-offset-slate-900 scale-110'
                          : 'opacity-65 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsComposerOpen(false)}
                  className="px-3.5 py-1.5 text-xs font-medium rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-medium rounded-xl bg-violet-600 hover:bg-violet-700 text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Saqlash</span>
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-[#131926]/50 p-10 text-center">
          <StickyNote className="w-9 h-9 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {query ? 'Qidiruv bo‘yicha qaydlar topilmadi' : 'Hozircha shaxsiy qaydlar yo‘q'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Muhim fikrlar va g‘oyalarni saqlash uchun “Yangi qayd” tugmasini bosing.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence initial={false}>
            {filteredNotes.map((note) => (
              <motion.article
                key={note.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                className={`group rounded-2xl border p-5 flex flex-col justify-between transition-all duration-150 hover:shadow-sm ${TONE_SURFACE[note.tone]}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                      {note.title}
                    </h3>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onTogglePin(note.id)}
                        aria-label={note.pinned ? 'Mahkamlashni olish' : 'Yuqoriga mahkamlash'}
                        title={note.pinned ? 'Mahkamlangan' : 'Mahkamlash'}
                        className={`p-1.5 rounded-lg transition-colors ${
                          note.pinned
                            ? 'text-violet-600 dark:text-violet-400 bg-violet-100/80 dark:bg-violet-500/20'
                            : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 sm:opacity-0 sm:group-hover:opacity-100'
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditComposer(note)}
                        aria-label="Qaydni tahrirlash"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(note.id)}
                        aria-label="Qaydni o'chirish"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {note.content}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/50 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                  <span className="font-mono-num">
                    Yangilangan: {formatUzbekShortDate(note.updatedAt.slice(0, 10))}
                  </span>
                  {note.pinned && (
                    <span className="text-violet-600 dark:text-violet-400 font-medium">
                      Mahkamlangan
                    </span>
                  )}
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
