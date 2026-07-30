import { motion } from 'framer-motion';

const STATUS_CLASSES = {
  correct: 'bg-correct border-correct text-white',
  present: 'bg-present border-present text-white',
  absent: 'bg-absent border-absent text-white',
  empty: 'border-ink/20 text-ink bg-transparent',
  filled: 'border-ink/50 text-ink bg-transparent',
};

/**
 * A single letter tile. `status` is one of correct|present|absent|empty|filled.
 * `delay` staggers the flip animation across a row for the classic reveal effect.
 */
export default function Tile({ letter, status = 'empty', delay = 0, shake = false }) {
  const revealed = ['correct', 'present', 'absent'].includes(status);

  return (
    <motion.div
      className={`flex h-[clamp(1.75rem,min(7vh,11vw),4rem)] w-[clamp(1.75rem,min(7vh,11vw),4rem)] select-none items-center justify-center rounded-lg border-2 font-mono text-[clamp(1rem,min(3.2vh,5vw),1.9rem)] font-bold uppercase ${STATUS_CLASSES[status]}`}
      initial={false}
      animate={
        shake
          ? { x: [0, -6, 6, -6, 6, 0] }
          : revealed
          ? { rotateX: [0, 90, 0] }
          : letter
          ? { scale: [1, 1.08, 1] }
          : {}
      }
      transition={revealed ? { duration: 0.5, delay, ease: 'easeInOut' } : { duration: 0.15 }}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {letter}
    </motion.div>
  );
}
