import { Category, PersonalNote, Task } from '../types';
import { addDaysISO, getTodayISO } from '../utils/uzbekLocale';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat_work', name: 'Ish va loyihalar', color: 'violet' },
  { id: 'cat_personal', name: 'Shaxsiy', color: 'sky' },
  { id: 'cat_study', name: "O'qish va rivojlanish", color: 'emerald' },
  { id: 'cat_health', name: "Sog'liq va sport", color: 'amber' },
];

export function createInitialTasks(): Task[] {
  const today = getTodayISO();
  const yesterday = addDaysISO(today, -1);
  const twoDaysAgo = addDaysISO(today, -2);
  const tomorrow = addDaysISO(today, 1);
  const inTwoDays = addDaysISO(today, 2);
  const inFourDays = addDaysISO(today, 4);
  const nowIso = new Date().toISOString();

  return [
    {
      id: 'task_1',
      title: 'Haftalik strategik rejani yakunlash va jamoaga yuborish',
      note: "Asosiy KPI ko'rsatkichlari va 4-chorak ustuvor vazifalarini tekshirib chiqish kerak.",
      completed: false,
      completedAt: null,
      dueDate: today,
      dueTime: '11:30',
      priority: 'high',
      categoryId: 'cat_work',
      reminderAt: `${today}T11:00`,
      reminderNotified: false,
      order: 0,
      createdAt: nowIso,
    },
    {
      id: 'task_2',
      title: "Mijoz bilan uchrashuv uchun taqdimot slaydlarini tayyorlash",
      note: 'Yangi dizayn konsepsiyasi va loyiha muddatlari jadvalini qo‘shish.',
      completed: true,
      completedAt: nowIso,
      dueDate: today,
      dueTime: '09:30',
      priority: 'high',
      categoryId: 'cat_work',
      reminderAt: '',
      reminderNotified: false,
      order: 1,
      createdAt: nowIso,
    },
    {
      id: 'task_3',
      title: '30 daqiqa yugurish va cho‘zilish mashqlari',
      note: 'Toza havoda yengil mashg‘ulot va suv balansini saqlash.',
      completed: false,
      completedAt: null,
      dueDate: today,
      dueTime: '18:00',
      priority: 'medium',
      categoryId: 'cat_health',
      reminderAt: '',
      reminderNotified: false,
      order: 2,
      createdAt: nowIso,
    },
    {
      id: 'task_4',
      title: 'TypeScript va tizim arxitekturasi bo‘yicha maqolani o‘qish',
      note: 'Asosiy xulosalarni shaxsiy qaydlar bo‘limiga yozib olish.',
      completed: false,
      completedAt: null,
      dueDate: today,
      dueTime: '20:30',
      priority: 'low',
      categoryId: 'cat_study',
      reminderAt: '',
      reminderNotified: false,
      order: 3,
      createdAt: nowIso,
    },
    {
      id: 'task_5',
      title: 'Oy oxiri moliyaviy hisob-kitoblarni ko‘zdan kechirish',
      note: 'Obunalar, kommunal to‘lovlar va jamg‘arma rejasini yangilash.',
      completed: false,
      completedAt: null,
      dueDate: tomorrow,
      dueTime: '14:00',
      priority: 'medium',
      categoryId: 'cat_personal',
      reminderAt: `${tomorrow}T13:30`,
      reminderNotified: false,
      order: 4,
      createdAt: nowIso,
    },
    {
      id: 'task_6',
      title: 'Yangi mahsulot interfeysi prototipini test qilish',
      note: 'Mobil va planshet ekranlaridagi qulaylikni tekshirish.',
      completed: false,
      completedAt: null,
      dueDate: inTwoDays,
      dueTime: '10:00',
      priority: 'high',
      categoryId: 'cat_work',
      reminderAt: '',
      reminderNotified: false,
      order: 5,
      createdAt: nowIso,
    },
    {
      id: 'task_7',
      title: 'Kitob do‘konidan yangi adabiyotlar buyurtma qilish',
      note: '“Atomic Habits” va “Deep Work” kitoblari.',
      completed: false,
      completedAt: null,
      dueDate: inFourDays,
      dueTime: '',
      priority: 'low',
      categoryId: 'cat_personal',
      reminderAt: '',
      reminderNotified: false,
      order: 6,
      createdAt: nowIso,
    },
    {
      id: 'task_8',
      title: 'Sprint yakuniy hisobotini topshirish',
      note: 'Bajarilgan barcha topshiriqlar ro‘yxati yuborildi.',
      completed: true,
      completedAt: `${yesterday}T17:15:00.000Z`,
      dueDate: yesterday,
      dueTime: '17:00',
      priority: 'high',
      categoryId: 'cat_work',
      reminderAt: '',
      reminderNotified: true,
      order: 7,
      createdAt: nowIso,
    },
    {
      id: 'task_9',
      title: 'Ingliz tili lug‘atini takrorlash',
      note: '40 ta yangi so‘z va iboralar.',
      completed: true,
      completedAt: `${twoDaysAgo}T19:00:00.000Z`,
      dueDate: twoDaysAgo,
      dueTime: '19:00',
      priority: 'medium',
      categoryId: 'cat_study',
      reminderAt: '',
      reminderNotified: true,
      order: 8,
      createdAt: nowIso,
    },
  ];
}

export function createInitialNotes(): PersonalNote[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: 'note_1',
      title: 'Kunlik fokus qoidasi (90/20)',
      content:
        'Ertalabki dastlabki 90 daqiqani eng muhim va murakkab bitta vazifaga bag‘ishlash, keyin esa 20 daqiqa tanaffus qilish kunlik unumdorlikni sezilarli oshiradi.',
      pinned: true,
      tone: 'violet',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'note_2',
      title: 'Yangi loyiha uchun g‘oyalar',
      content:
        '1. Foydalanuvchi ro‘yxatdan o‘tish jarayonini soddalashtirish.\n2. Tezkor tugmalar (shortcuts) qo‘shish.\n3. Haftalik natijalar bo‘yicha qisqa xulosa tayyorlash.',
      pinned: false,
      tone: 'sky',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'note_3',
      title: 'O‘qish uchun kitoblar ro‘yxati',
      content:
        '• Essentialism — Greg McKeown\n• Clean Architecture — Robert Martin\n• The Creative Act — Rick Rubin',
      pinned: false,
      tone: 'neutral',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}
