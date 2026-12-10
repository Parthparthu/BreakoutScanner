import { TrendingUp, BarChart3, Zap, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from './Card';
import { staggerContainer, transitions } from '../../lib/animations';

export function StatsBar({ results, loading }) {
  const stats = [
    {
      icon: Target,
      label: 'Breakouts',
      value: String(results.length),
      color: 'text-emerald-400',
      iconBg: 'bg-emerald-500/10 border-emerald-500/20',
    },
    {
      icon: TrendingUp,
      label: 'Avg Breakout',
      value:
        results.length > 0
          ? (results.reduce((s, r) => s + parseFloat(r.breakoutPct), 0) / results.length).toFixed(1) + '%'
          : '—',
      color: 'text-sky-400',
      iconBg: 'bg-sky-500/10 border-sky-500/20',
    },
    {
      icon: BarChart3,
      label: 'Avg Volume',
      value:
        results.length > 0
          ? (results.reduce((s, r) => s + parseFloat(r.relativeVolume), 0) / results.length).toFixed(1) + 'x'
          : '—',
      color: 'text-violet-400',
      iconBg: 'bg-violet-500/10 border-violet-500/20',
    },
    {
      icon: Zap,
      label: 'Status',
      value: loading ? 'Scanning…' : 'Ready',
      color: loading ? 'text-amber-400' : 'text-emerald-400',
      iconBg: loading
        ? 'bg-amber-500/10 border-amber-500/20'
        : 'bg-emerald-500/10 border-emerald-500/20',
    },
  ];

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="grid grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {stats.map((stat, i) => (
        <Card
          key={stat.label}
          animated
          delay={i * 0.06}
          hover
          className="group cursor-default"
        >
          <div className="flex items-center gap-3 mb-4">
            <motion.div
              whileHover={{ scale: 1.08, rotate: 6 }}
              transition={transitions.spring}
              className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${stat.color} ${stat.iconBg}`}
            >
              <stat.icon className={`w-5 h-5 ${loading && stat.label === 'Status' ? 'animate-pulse' : ''}`} />
            </motion.div>
            <span className="text-xs text-slate-400 uppercase tracking-wider font-medium">
              {stat.label}
            </span>
          </div>

          <AnimatePresence mode="popLayout">
            <motion.p
              key={stat.value}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={transitions.snappy}
              className={`text-2xl sm:text-3xl font-bold ${stat.color} font-space tabular-nums`}
            >
              {stat.value}
            </motion.p>
          </AnimatePresence>
        </Card>
      ))}
    </motion.div>
  );
}
