import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { transitions } from '../../lib/animations';

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className, 
  icon: Icon,
  loading = false,
  ...props 
}) {
  const baseClasses = "relative flex items-center justify-center font-medium rounded-full transition-colors transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b] overflow-hidden group cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-white text-black hover:bg-slate-100 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_40px_rgba(255,255,255,0.2)]",
    secondary: "glass text-white hover:bg-white/10",
    ghost: "text-slate-300 hover:text-white hover:bg-white/5",
    danger: "bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20"
  };

  const sizes = {
    sm: "px-4 py-2 text-xs",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base"
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={transitions.spring}
      className={cn(baseClasses, variants[variant], sizes[size], className)}
      disabled={loading}
      {...props}
    >
      {/* Glow Hover Effect Overlay */}
      {variant === 'primary' && (
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-emerald-400/0 via-emerald-400/20 to-emerald-400/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-md pointer-events-none" />
      )}
      
      <div className="relative z-10 flex items-center gap-2">
        {loading ? (
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : Icon ? (
          <Icon className="w-4 h-4 transition-transform group-hover:rotate-12" />
        ) : null}
        {children}
      </div>
    </motion.button>
  );
}
