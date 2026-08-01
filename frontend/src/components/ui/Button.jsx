import { motion } from 'framer-motion';

const VARIANTS = {
  primary: 'bg-primary text-bg hover:opacity-90',
  accent: 'bg-accent text-bg hover:opacity-90',
  outline: 'border-2 border-primary text-ink bg-transparent hover:bg-primary/10',
  ghost: 'bg-transparent text-ink hover:bg-ink/10',
  danger: 'bg-red-600 text-white hover:bg-red-700',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-base',
  lg: 'px-7 py-3.5 text-lg',
};

export default function Button({
  as: As = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  children,
  ...props
}) {
  return (
    <motion.div whileTap={{ scale: disabled || loading ? 1 : 0.96 }} className="inline-block">
      <As
        className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold tracking-tight transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
        )}
        {children}
      </As>
    </motion.div>
  );
}
