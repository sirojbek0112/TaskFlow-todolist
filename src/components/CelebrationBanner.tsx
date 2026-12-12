import React from 'react';
import { motion } from 'motion/react';
import { Award } from 'lucide-react';

interface CelebrationBannerProps {
  title?: string;
  subtitle?: string;
}

const CONFETTI_PIECES = [
  { x: '8%', y: '18%', color: 'bg-violet-500', delay: 0, rotate: 18 },
  { x: '18%', y: '72%', color: 'bg-sky-400', delay: 0.1, rotate: -25 },
  { x: '32%', y: '14%', color: 'bg-emerald-400', delay: 0.15, rotate: 42 },
  { x: '50%', y: '10%', color: 'bg-amber-400', delay: 0.05, rotate: -15 },
  { x: '68%', y: '16%', color: 'bg-violet-400', delay: 0.2, rotate: 30 },
  { x: '82%', y: '75%', color: 'bg-sky-500', delay: 0.12, rotate: -38 },
  { x: '91%', y: '24%', color: 'bg-emerald-500', delay: 0.08, rotate: 22 },
  { x: '94%', y: '62%', color: 'bg-violet-500', delay: 0.18, rotate: -12 },
];

export const CelebrationBanner: React.FC<CelebrationBannerProps> = ({
  title = 'Ajoyib natija! Barcha vazifalar bajarildi',
  subtitle = 'Bugungi rejangizni to‘liq yakunladingiz. Endi biroz dam olishingiz yoki yangi maqsad qo‘shishingiz mumkin.',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-2xl border border-violet-200/80 dark:border-violet-500/30 bg-gradient-to-r from-violet-50/90 via-white to-sky-50/90 dark:from-violet-950/40 dark:via-slate-900 dark:to-sky-950/30 p-5 sm:p-6"
    >
      {/* Subtle animated confetti particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {CONFETTI_PIECES.map((piece, idx) => (
          <motion.span
            key={idx}
            initial={{ opacity: 0, y: 12, scale: 0 }}
            animate={{
              opacity: [0, 0.85, 0.45],
              y: [12, -6, 2],
              scale: [0, 1.1, 1],
              rotate: [0, piece.rotate, piece.rotate + 10],
            }}
            transition={{
              duration: 1.4,
              delay: piece.delay,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{ left: piece.x, top: piece.y }}
            className={`absolute w-2 h-2 rounded-xs ${piece.color}`}
          />
        ))}
      </div>

      <div className="relative flex flex-col sm:flex-row sm:items-center gap-4">
        <motion.div
          initial={{ rotate: -12, scale: 0.8 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-600 to-sky-500 text-white flex items-center justify-center shrink-0 shadow-sm"
        >
          <Award className="w-5 h-5" />
        </motion.div>
        <div className="min-w-0">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            {title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
            {subtitle}
          </p>
        </div>
      </div>
    </motion.div>
  );
};
