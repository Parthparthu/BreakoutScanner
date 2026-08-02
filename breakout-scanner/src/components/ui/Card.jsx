import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { cn } from '../../lib/utils';
import { fadeUp } from '../../lib/animations';

export function Card({ children, className, animated = false, delay = 0, hover = false, tilt = false }) {
  const baseClasses = "glass-card rounded-2xl p-6 border border-white/5 shadow-2xl relative overflow-hidden";
  const hoverClasses = hover ? "transition-all duration-500 hover:border-white/20 hover:shadow-emerald-500/10 hover:-translate-y-1" : "";
  
  // Tilt physics
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["5deg", "-5deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-5deg", "5deg"]);

  const handleMouseMove = (e) => {
    if (!tilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    if (!tilt) return;
    x.set(0);
    y.set(0);
  };

  const Component = animated || tilt ? motion.div : 'div';
  
  const animationProps = animated ? {
    variants: fadeUp,
    initial: "hidden",
    whileInView: "visible",
    viewport: { once: true, margin: "-50px" },
    transition: { delay }
  } : {};

  const tiltProps = tilt ? {
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
    style: { rotateX, rotateY, transformPerspective: 1000 }
  } : {};

  return (
    <Component
      {...animationProps}
      {...tiltProps}
      className={cn(baseClasses, hoverClasses, className)}
    >
      {children}
    </Component>
  );
}
