import { cn } from '../../lib/utils';
import { motion } from 'framer-motion';
import { scaleUp } from '../../lib/animations';

export function Badge({ children, variant = 'default', className, animated = false }) {
  const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider backdrop-blur-md border";
  
  const variants = {
    default: "bg-white/5 text-slate-300 border-white/10",
    success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]",
    warning: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    danger: "bg-red-500/10 text-red-400 border-red-500/20",
    info: "bg-sky-500/10 text-sky-400 border-sky-500/20"
  };

  const Wrapper = animated ? motion.span : 'span';
  const animationProps = animated ? {
    variants: scaleUp,
    initial: "hidden",
    animate: "visible",
    exit: "exit"
  } : {};

  return (
    <Wrapper 
      className={cn(baseClasses, variants[variant], className)}
      {...animationProps}
    >
      {children}
    </Wrapper>
  );
}
