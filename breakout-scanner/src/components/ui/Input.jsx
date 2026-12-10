import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export const Input = forwardRef(({ className, icon: Icon, ...props }, ref) => {
  return (
    <div className="relative group w-full">
      {Icon && (
        <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-400 transition-colors pointer-events-none" />
      )}
      <input
        ref={ref}
        className={cn(
          "w-full bg-white/[0.04] border border-white/10 rounded-full text-sm text-white placeholder-slate-400",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 focus-visible:border-emerald-400/40 focus-visible:bg-white/[0.06]",
          "transition-[border-color,background-color,box-shadow] duration-250 backdrop-blur-md",
          Icon ? "pl-11 pr-5 py-3" : "px-5 py-3",
          className
        )}
        {...props}
      />
    </div>
  );
});

Input.displayName = 'Input';
