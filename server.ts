import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  GoogleGenAI,
  Type,
  type Content,
  type FunctionDeclaration,
} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface IncomingMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface IncomingContext {
  todayISO?: string;
  userName?: string;
  categories?: Array<{ id: string; name: string }>;
  tasksSummary?: Array<{
    title: string;
    completed: boolean;
    dueDate: string;
    priority: string;
  }>;
}

interface GeneratedTaskInput {
  title: string;
  note?: string;
  dueDate?: string;
  dueTime?: string;
  priority?: 'low' | 'medium' | 'high';
  categoryId?: string;
}

interface GeneratedNoteInput {
  title: string;
  content: string;
  tone?: 'neutral' | 'violet' | 'sky' | 'amber';
}

const addTasksDeclaration: FunctionDeclaration = {
  name: 'addTasksToList',
  description:
    "Foydalanuvchi so'ragan bir yoki bir nechta vazifalarni TaskFlow vazifalar ro'yxatiga qo'shadi. Foydalanuvchi biror narsani ro'yxatiga qo'shishni, reja tuzib vazifalarga kiritishni so'raganda albatta ushbu funksiyani chaqiring.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      tasks: {
        type: Type.ARRAY,
        description: "Qo'shiladigan vazifalar ro'yxati",
        items: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "Vazifaning qisqa va aniq o'zbekcha sarlavhasi",
            },
            note: {
              type: Type.STRING,
              description: "Vazifa bo'yicha qisqa izoh yoki tavsiya",
            },
            dueDate: {
              type: Type.STRING,
              description:
                "Muddat sanasi YYYY-MM-DD formatida (masalan bugun yoki ertaga uchun). Agar aniq sana aytilmasa bugungi sanani yozing.",
            },
            dueTime: {
              type: Type.STRING,
              description: "Agar vaqt aytilgan bo'lsa HH:mm formatida, aks holda bo'sh satr",
            },
            priority: {
              type: Type.STRING,
              description: "Muhimlik darajasi: 'low', 'medium' yoki 'high'",
            },
            categoryId: {
              type: Type.STRING,
              description: "Mavjud toifalardan mos keladigan categoryId",
            },
          },
          required: ['title'],
        },
      },
    },
    required: ['tasks'],
  },
};

const addNoteDeclaration: FunctionDeclaration = {
  name: 'addPersonalNote',
  description:
    "Foydalanuvchi biror ma'lumot, xulosa yoki eslatmani 'Shaxsiy qaydlar' bo'limiga saqlashni so'raganda ishlatiladi.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      title: {
        type: Type.STRING,
        description: "Qayd sarlavhasi",
      },
      content: {
        type: Type.STRING,
        description: "Qayd matni",
      },
      tone: {
        type: Type.STRING,
        description: "Fon rangi: 'neutral', 'violet', 'sky' yoki 'amber'",
      },
    },
    required: ['title', 'content'],
  },
};

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.post('/api/chat', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error:
          "Gemini API kaliti topilmadi. Iltimos, Settings > Secrets bo'limida GEMINI_API_KEY sozlanganini tekshiring.",
      });
      return;
    }

    const body = req.body as {
      messages?: IncomingMessage[];
      context?: IncomingContext;
    };

    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const context = body?.context || {};

    if (messages.length === 0) {
      res.status(400).json({ error: "Xabar matni yuborilmadi." });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const categoriesText = (context.categories || [])
      .map((c) => `- ${c.name} (id: "${c.id}")`)
      .join('\n');

    const tasksText = (context.tasksSummary || [])
      .slice(0, 25)
      .map(
        (t) =>
          `- [${t.completed ? 'Bajarilgan' : 'Faol'}] ${t.title} (muddat: ${
            t.dueDate || 'muddatsiz'
          }, muhimlik: ${t.priority})`
      )
      .join('\n');

    const systemInstruction = `Siz TaskFlow platformasidagi aqlli shaxsiy yordamchi va maslahatchisiz.
Siz faqat sof, tabiiy va tushunarli o'zbek tilida javob berasiz.

Foydalanuvchi ma'lumotlari:
- Ismi: ${context.userName || 'Foydalanuvchi'}
- Bugungi sana: ${context.todayISO || new Date().toISOString().slice(0, 10)}

Mavjud toifalar:
${categoriesText || '- Ish va loyihalar (id: "cat_work")'}

Foydalanuvchining joriy vazifalari:
${tasksText || '- Hozircha vazifalar yo‘q'}

Vazifangiz:
1. Foydalanuvchi tushunmagan har qanday mavzu, tushuncha, dasturlash, o'qish yoki o'z vazifasi yuzasidan savol bersa — aniq, sodda va foydali qilib tushuntirib bering.
2. Agar foydalanuvchi "shularni ro'yxatimga qo'sh", "vazifa qilib qo'sh", "ertaga soat 10:00 ga qo'sh", "shu bo'yicha reja tuzib vazifalarga kirit" kabi iltimos qilsa — albatta \`addTasksToList\` funksiyasini chaqiring va kerakli vazifalarni strukturali ko'rinishda qo'shing. Oldingi suhbatda siz tushuntirgan yoki sanab o'tgan bandlarni ham "shularni qo'sh" deganda vazifa sifatida qo'shing.
3. Agar foydalanuvchi "qaydlarga saqla" desa — \`addPersonalNote\` funksiyasini chaqiring.
4. Javoblaringiz lo'nda, do'stona va amaliy bo'lsin.`;

    const contents: Content[] = messages.slice(-16).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.content || '') }],
    }));

    const tools = [
      { functionDeclarations: [addTasksDeclaration, addNoteDeclaration] },
    ];

    try {
      const response1 = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          tools,
        },
      });

      const addedTasks: GeneratedTaskInput[] = [];
      const addedNotes: GeneratedNoteInput[] = [];

      const functionCalls = response1.functionCalls;
      const modelContent = response1.candidates?.[0]?.content;

      if (functionCalls && functionCalls.length > 0 && modelContent) {
        const functionResponseParts = functionCalls.map((fc) => {
          if (fc.name === 'addTasksToList') {
            const rawTasks = Array.isArray(
              (fc.args as { tasks?: GeneratedTaskInput[] })?.tasks
            )
              ? (fc.args as { tasks: GeneratedTaskInput[] }).tasks
              : [];

            rawTasks.forEach((item) => {
              if (item && typeof item.title === 'string' && item.title.trim()) {
                const validPriority =
                  item.priority === 'high' ||
                  item.priority === 'medium' ||
                  item.priority === 'low'
                    ? item.priority
                    : 'medium';

                addedTasks.push({
                  title: item.title.trim(),
                  note: typeof item.note === 'string' ? item.note.trim() : '',
                  dueDate:
                    typeof item.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.dueDate)
                      ? item.dueDate
                      : context.todayISO || new Date().toISOString().slice(0, 10),
                  dueTime:
                    typeof item.dueTime === 'string' && /^\d{2}:\d{2}$/.test(item.dueTime)
                      ? item.dueTime
                      : '',
                  priority: validPriority,
                  categoryId:
                    typeof item.categoryId === 'string' ? item.categoryId : '',
                });
              }
            });

            return {
              functionResponse: {
                id: fc.id,
                name: fc.name,
                response: {
                  success: true,
                  addedCount: addedTasks.length,
                  titles: addedTasks.map((t) => t.title),
                },
              },
            };
          }

          if (fc.name === 'addPersonalNote') {
            const args = fc.args as Partial<GeneratedNoteInput> | undefined;
            if (args?.title || args?.content) {
              const validTone =
                args.tone === 'violet' ||
                args.tone === 'sky' ||
                args.tone === 'amber' ||
                args.tone === 'neutral'
                  ? args.tone
                  : 'violet';
              addedNotes.push({
                title: (args.title || 'AI qaydi').trim(),
                content: (args.content || '').trim(),
                tone: validTone,
              });
            }
            return {
              functionResponse: {
                id: fc.id,
                name: fc.name,
                response: { success: true },
              },
            };
          }

          return {
            functionResponse: {
              id: fc.id,
              name: fc.name || 'unknown',
              response: { success: false },
            },
          };
        });

        const response2 = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: [
            ...contents,
            modelContent,
            {
              role: 'user',
              parts: functionResponseParts,
            },
          ],
          config: {
            systemInstruction,
            tools,
          },
        });

        res.json({
          reply:
            response2.text?.trim() ||
            `${addedTasks.length} ta vazifa ro'yxatingizga qo'shildi.`,
          addedTasks,
          addedNotes,
        });
        return;
      }

      res.json({
        reply: response1.text?.trim() || "Kechirasiz, javob shakllantirib bo'lmadi.",
        addedTasks: [],
        addedNotes: [],
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Serverda kutilmagan xatolik yuz berdi.';
      console.error('Gemini API error:', err);

      if (message.includes('API_KEY_INVALID') || message.includes('400')) {
        res.status(400).json({
          error:
            "API kaliti noto'g'ri yoki yaroqsiz. Settings > Secrets bo'limida GEMINI_API_KEY ni tekshiring.",
        });
        return;
      }
      if (message.includes('PERMISSION_DENIED') || message.includes('403')) {
        res.status(403).json({
          error:
            "API kalitida ruxsat yetarli emas. Settings > Secrets bo'limidan kalitni tekshiring.",
        });
        return;
      }
      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error:
            "So'rovlar limiti vaqtincha tugadi. Birozdan so'ng qayta urinib ko'ring.",
        });
        return;
      }

      res.status(500).json({
        error: `AI bilan bog'lanishda xatolik: ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build topilmadi.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`TaskFlow server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
