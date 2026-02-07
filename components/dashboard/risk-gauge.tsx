'use client'

import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle, Target } from 'lucide-react'

interface RiskGaugeProps {
  risk: 'low' | 'medium' | 'high'
  className?: string
}

export function RiskGauge({ risk, className = '' }: RiskGaugeProps) {
  const riskData = {
    low: {
      color: 'text-green-500',
      bgColor: 'bg-green-500/20',
      label: 'Low Risk',
      emoji: '✅',
      icon: <CheckCircle className="h-5 w-5" />,
      rotation: -60,
    },
    medium: {
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/20',
      label: 'Medium Risk',
      emoji: '⚠️',
      icon: <Target className="h-5 w-5" />,
      rotation: 0,
    },
    high: {
      color: 'text-red-500',
      bgColor: 'bg-red-500/20',
      label: 'High Risk',
      emoji: '🚨',
      icon: <AlertTriangle className="h-5 w-5" />,
      rotation: 60,
    },
  }

  const current = riskData[risk]

  return (
    <div className={`flex flex-col items-center gap-4 ${className}`}>
      <div className="relative w-40 h-24">
        {/* Background arc */}
        <svg className="w-full h-full" viewBox="0 0 160 80">
          <path
            d="M 20 75 A 60 60 0 0 1 140 75"
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            className="text-muted opacity-20"
            strokeLinecap="round"
          />
          {/* Colored segments */}
          <path
            d="M 20 75 A 60 60 0 0 1 45 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            className="text-green-500"
            strokeLinecap="round"
          />
          <path
            d="M 50 27 A 60 60 0 0 1 110 27"
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            className="text-yellow-500"
            strokeLinecap="round"
          />
          <path
            d="M 115 32 A 60 60 0 0 1 140 75"
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            className="text-red-500"
            strokeLinecap="round"
          />
          
          {/* Animated needle */}
          <motion.g
            initial={{ rotate: 0 }}
            animate={{ rotate: current.rotation }}
            transition={{ type: 'spring', stiffness: 100, damping: 15 }}
            style={{ transformOrigin: '80px 75px' }}
          >
            <line
              x1="80"
              y1="75"
              x2="80"
              y2="25"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              className={current.color}
            />
            <circle
              cx="80"
              cy="75"
              r="6"
              fill="currentColor"
              className={current.color}
            />
          </motion.g>
        </svg>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className={`flex items-center gap-2 px-4 py-2 rounded-full ${current.bgColor}`}
      >
        <span className="text-2xl">{current.emoji}</span>
        <div className={current.color}>
          {current.icon}
        </div>
        <span className={`font-semibold ${current.color}`}>
          {current.label}
        </span>
      </motion.div>
    </div>
  )
}
