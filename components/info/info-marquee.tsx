'use client'

import { BarChart3, Flame, Calendar, Search, Brain } from 'lucide-react'
import { Marquee } from '@/components/magicui/marquee'
import { FadeIn } from '@/components/landing/motion'

const INFOGRAPHIC_TYPES = [
  {
    icon: BarChart3,
    label: 'Market Move',
    description: 'Explain price movements with visual context',
    gradient: 'from-blue-500/20 to-cyan-500/20',
    borderColor: 'border-blue-500/20',
  },
  {
    icon: Flame,
    label: 'Risk Analysis',
    description: 'Portfolio risk heat maps at a glance',
    gradient: 'from-orange-500/20 to-red-500/20',
    borderColor: 'border-orange-500/20',
  },
  {
    icon: Calendar,
    label: 'Weekly Summary',
    description: "Visualize the week's notable market moves",
    gradient: 'from-green-500/20 to-emerald-500/20',
    borderColor: 'border-green-500/20',
  },
  {
    icon: Search,
    label: 'Pattern Spotlight',
    description: 'Highlight technical chart patterns',
    gradient: 'from-purple-500/20 to-violet-500/20',
    borderColor: 'border-purple-500/20',
  },
  {
    icon: Brain,
    label: 'Behavioural Insight',
    description: 'Analyze and visualize trading habits',
    gradient: 'from-pink-500/20 to-rose-500/20',
    borderColor: 'border-pink-500/20',
  },
]

function TypeCard({ type }: { type: (typeof INFOGRAPHIC_TYPES)[number] }) {
  const Icon = type.icon
  return (
    <div
      className={`flex items-center gap-4 px-5 py-4 rounded-xl border ${type.borderColor} bg-gradient-to-br ${type.gradient} backdrop-blur-sm min-w-[280px]`}
    >
      <div className="flex-shrink-0 p-2.5 rounded-lg bg-card/80 border border-border/50">
        <Icon className="h-5 w-5 text-foreground" />
      </div>
      <div>
        <p className="font-semibold text-sm">{type.label}</p>
        <p className="text-xs text-muted-foreground">{type.description}</p>
      </div>
    </div>
  )
}

export function InfoMarquee() {
  return (
    <FadeIn>
      <div className="py-8 space-y-4 overflow-hidden">
        <Marquee pauseOnHover speed={35}>
          {INFOGRAPHIC_TYPES.map((type) => (
            <TypeCard key={type.label} type={type} />
          ))}
        </Marquee>
        <Marquee pauseOnHover reverse speed={35}>
          {[...INFOGRAPHIC_TYPES].reverse().map((type) => (
            <TypeCard key={type.label} type={type} />
          ))}
        </Marquee>
      </div>
    </FadeIn>
  )
}
