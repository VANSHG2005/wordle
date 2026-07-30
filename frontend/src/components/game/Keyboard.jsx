import { Delete, CornerDownLeft } from 'lucide-react';

const ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['enter', 'z', 'x', 'c', 'v', 'b', 'n', 'm', 'backspace'],
];

const STATUS_CLASSES = {
  correct: 'bg-correct text-white',
  present: 'bg-present text-white',
  absent: 'bg-absent text-white',
  default: 'bg-ink/15 text-ink hover:bg-ink/25',
};

export default function Keyboard({ keyboardStatus, onLetter, onEnter, onBackspace, disabled }) {
  const handleClick = (key) => {
    if (disabled) return;
    if (key === 'enter') onEnter?.();
    else if (key === 'backspace') onBackspace?.();
    else onLetter?.(key);
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-[0.6vh] select-none">
      {ROWS.map((row, i) => (
        <div key={i} className="flex justify-center gap-[min(0.6vh,1vw)]">
          {row.map((key) => {
            const isWide = key === 'enter' || key === 'backspace';
            const status = keyboardStatus?.[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleClick(key)}
                // Prevents the button from taking focus on click. Native
                // <button> elements keep keyboard focus after a mouse
                // click, and pressing a physical key (e.g. Enter) while a
                // button is focused makes the browser fire its own
                // default "activate this button" action - which races
                // against real keydown handling. Blocking focus here
                // means physical typing and on-screen clicks never
                // interfere with each other.
                onMouseDown={(e) => e.preventDefault()}
                disabled={disabled}
                className={`flex h-[clamp(2rem,6vh,3.25rem)] items-center justify-center rounded-md text-[clamp(0.7rem,1.8vh,1.05rem)] font-bold uppercase transition-colors disabled:opacity-50 ${
                  isWide ? 'px-2 flex-[1.6]' : 'flex-1'
                } ${STATUS_CLASSES[status] || STATUS_CLASSES.default}`}
              >
                {key === 'backspace' ? <Delete size={18} /> : key === 'enter' ? <CornerDownLeft size={16} /> : key}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
