import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { TrendingUp, Sparkles, Shield, BarChart3, Brain, Bell } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/10">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">DerivIQ</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link href="/auth/login">Sign In</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/sign-up">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">AI-Powered Trading Platform</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-balance">
            Trade Derivatives with{' '}
            <span className="text-primary">AI Intelligence</span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            Real-time market analysis, intelligent trade recommendations, and behavioral coaching 
            powered by advanced AI. Make smarter trading decisions with DerivIQ.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild className="text-lg">
              <Link href="/auth/sign-up">Start Trading Free</Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-lg">
              <Link href="/dashboard">View Demo</Link>
            </Button>
          </div>

          <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground pt-8">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span>Bank-Level Security</span>
            </div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span>Real-Time Data</span>
            </div>
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              <span>AI Analysis</span>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="max-w-6xl mx-auto mt-32 grid md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Brain className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold">AI Copilot</h3>
              <p className="text-muted-foreground">
                Get intelligent insights and trade recommendations powered by GPT-4 and advanced market analysis.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="h-12 w-12 rounded-lg bg-secondary/10 flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-secondary-foreground" />
              </div>
              <h3 className="text-xl font-bold">Real-Time Analytics</h3>
              <p className="text-muted-foreground">
                Access live market data, technical indicators, and sentiment analysis for informed decisions.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center">
                <Bell className="h-6 w-6 text-accent-foreground" />
              </div>
              <h3 className="text-xl font-bold">Smart Alerts</h3>
              <p className="text-muted-foreground">
                Never miss opportunities with AI-powered alerts for price movements, volatility, and news.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="max-w-4xl mx-auto mt-32 text-center space-y-6 p-12 rounded-2xl bg-primary/5 border border-primary/10">
          <h2 className="text-3xl md:text-4xl font-bold">
            Ready to transform your trading?
          </h2>
          <p className="text-lg text-muted-foreground">
            Join thousands of traders using AI to make better decisions
          </p>
          <Button size="lg" asChild>
            <Link href="/auth/sign-up">Create Free Account</Link>
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-32 py-8">
        <div className="container px-4 text-center text-sm text-muted-foreground">
          <p>2026 DerivIQ. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
