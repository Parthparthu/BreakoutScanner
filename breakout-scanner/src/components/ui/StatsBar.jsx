import { TrendingUp, BarChart3, Zap, Target } from 'lucide-react'
import { Card } from './Card'
import { getStaggerDelay } from '../../lib/animations'
import { motion } from 'framer-motion'
import { staggerContainer } from '../../lib/animations'

export function StatsBar({ results, loading }) {
  const stats = [
    {
      icon: Target,
      label: 'Breakouts',
      value: results.length,
      color: 'text-emerald-400',
      glow: 'shadow-emerald-500/20',
    },
    {
      icon: TrendingUp,
      label: 'Avg Breakout',
      value: results.length > 0
        ? (results.reduce((s, r) => s + parseFloat(r.breakoutPct), 0) / results.length).toFixed(1) + '%'
        : '—',
      color: 'text-sky-400',
      glow: 'shadow-sky-500/20',
    },
    {
      icon: BarChart3,
      label: 'Avg Volume',
      value: results.length > 0
        ? (results.reduce((s, r) => s + parseFloat(r.relativeVolume), 0) / results.length).toFixed(1) + 'x'
        : '—',
      color: 'text-violet-400',
      glow: 'shadow-violet-500/20',
    },
    {
      icon: Zap,
      label: 'Status',
      value: loading ? 'Scanning…' : 'Ready',
      color: loading ? 'text-amber-400' : 'text-emerald-400',
      glow: loading ? 'shadow-amber-500/20' : 'shadow-emerald-500/20',
    },
  ]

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
          animated={true}
          delay={i * 0.1}
          hover={true}
          className="group cursor-default"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-10 h-10 rounded-xl glass flex items-center justify-center ${stat.color} shadow-lg ${stat.glow}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <span className="text-xs text-slate-400 uppercase tracking-wider font-medium">{stat.label}</span>
          </div>
          <p className={`text-2xl font-bold ${stat.color} font-space`}>
            {stat.value}
          </p>
        </Card>
      ))}
    </motion.div>
  )
}
