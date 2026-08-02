import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export const Input = forwardRef(({ className, icon: Icon, ...props }, ref) => {
  return (
    <div className="relative group w-full">
      {Icon && (
        <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
      )}
      <input
        ref={ref}
        className={cn(
          "w-full bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500",
          "focus:outline-none focus:ring-1 focus:ring-emerald-500/40 focus:border-emerald-500/30",
          "transition-all duration-300 backdrop-blur-md",
          Icon ? "pl-11 pr-4 py-3" : "px-4 py-3",
          className
        )}
        {...props}
      />
    </div>
  );
});

Input.displayName = 'Input';
