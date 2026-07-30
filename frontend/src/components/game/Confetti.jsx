import { motion } from 'framer-motion';

const COLORS = ['#3AA655', '#E8B94B', '#7C6FF2', '#F2A93B', '#5FD5C4'];

/**
 * Lightweight, dependency-free confetti burst built from animated divs.
 * Purely decorative - respects prefers-reduced-motion via global CSS.
 */
export default function Confetti({ count = 60 }) {
  const pieces = Array.from({ length: count }, (_, i) => i);

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {pieces.map((i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 0.4;
        const duration = 2 + Math.random() * 1.5;
        const color = COLORS[i % COLORS.length];
        const size = 6 + Math.random() * 6;
        return (
          <motion.span
            key={i}
            className="absolute top-[-5%] rounded-sm"
            style={{ left: `${left}%`, width: size, height: size * 0.4, backgroundColor: color }}
            initial={{ y: '-10vh', opacity: 1, rotate: 0 }}
            animate={{ y: '110vh', opacity: 0, rotate: 360 }}
            transition={{ duration, delay, ease: 'easeIn' }}
          />
        );
      })}
    </div>
  );
}
