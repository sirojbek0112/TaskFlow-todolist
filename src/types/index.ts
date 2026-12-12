export type Priority = 'low' | 'medium' | 'high';

export type NavSection =
  | 'dashboard'
  | 'today'
  | 'upcoming'
  | 'important'
  | 'completed'
  | 'all'
  | 'calendar'
  | 'notes'
  | 'categories'
  | 'reminders'
  | `category:${string}`;

export type FilterStatus = 'all' | 'active' | 'completed';

export type SortOption = 'manual' | 'priority-desc' | 'priority-asc' | 'dueDate';

export type ThemeMode = 'light' | 'dark';

export interface Category {
  id: string;
  name: string;
  color: 'violet' | 'sky' | 'emerald' | 'amber' | 'rose' | 'slate';
}

export interface Task {
  id: string;
  title: string;
  note: string;
  completed: boolean;
  completedAt: string | null;
  dueDate: string; // YYYY-MM-DD or ''
  dueTime: string; // HH:mm or ''
  priority: Priority;
  categoryId: string;
  reminderAt: string; // ISO datetime-local string YYYY-MM-DDTHH:mm or ''
  reminderNotified?: boolean;
  order: number;
  createdAt: string;
}

export type NoteTone = 'neutral' | 'violet' | 'sky' | 'amber';

export interface PersonalNote {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  tone: NoteTone;
  updatedAt: string;
  createdAt: string;
}

export interface ChatAddedTask {
  title: string;
  note?: string;
  dueDate?: string;
  dueTime?: string;
  priority?: Priority;
  categoryId?: string;
}

export interface ChatAddedNote {
  title: string;
  content: string;
  tone?: NoteTone;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  addedTasks?: ChatAddedTask[];
  addedNotes?: ChatAddedNote[];
  createdAt: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}


