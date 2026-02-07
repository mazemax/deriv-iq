'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Brain, Target, TrendingUp, AlertTriangle } from 'lucide-react'

interface BehavioralInsight {
  category: string
  score: number
  status: 'excellent' | 'good' | 'needs-improvement'
  recommendation: string
}

const MOCK_INSIGHTS: BehavioralInsight[] = [
  {
    category: 'Risk Management',
    score: 85,
    status: 'excellent',
    recommendation: 'You consistently follow position sizing rules. Keep maintaining discipline.',
  },
  {
    category: 'Emotional Control',
    score: 72,
    status: 'good',
    recommendation: 'Good progress. Consider taking breaks after consecutive losses.',
  },
  {
    category: 'Trade Planning',
    score: 65,
    status: 'needs-improvement',
    recommendation: 'Set clear entry and exit points before entering trades.',
  },
  {
    category: 'Portfolio Diversification',
    score: 78,
    status: 'good',
    recommendation: 'Diversification is solid. Consider adding more sectors.',
  },
]

export function BehavioralInsights() {
  const getStatusColor = (status: BehavioralInsight['status']) => {
    switch (status) {
      case 'excellent':
        return 'bg-accent text-accent-foreground'
      case 'good':
        return 'bg-secondary text-secondary-foreground'
      case 'needs-improvement':
        return 'bg-warning/20 text-warning-foreground'
    }
  }

  const getStatusIcon = (status: BehavioralInsight['status']) => {
    switch (status) {
      case 'excellent':
        return <TrendingUp className="h-3 w-3" />
      case 'good':
        return <Target className="h-3 w-3" />
      case 'needs-improvement':
        return <AlertTriangle className="h-3 w-3" />
    }
  }

  const getProgressColor = (score: number) => {
    if (score >= 80) return 'bg-accent'
    if (score >= 65) return 'bg-secondary'
    return 'bg-warning'
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Brain className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">Behavioral Insights</CardTitle>
            <CardDescription className="text-xs">AI-powered trading psychology analysis</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {MOCK_INSIGHTS.map((insight, index) => (
          <div key={index} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{insight.category}</span>
              <Badge variant="outline" className={`${getStatusColor(insight.status)} flex items-center gap-1`}>
                {getStatusIcon(insight.status)}
                <span className="text-xs">{insight.score}%</span>
              </Badge>
            </div>
            <div className="relative">
              <Progress value={insight.score} className="h-2" />
              <div 
                className={`absolute top-0 left-0 h-2 rounded-full transition-all ${getProgressColor(insight.score)}`}
                style={{ width: `${insight.score}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">{insight.recommendation}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
