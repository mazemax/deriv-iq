'use client'

import { useState } from 'react'
import { Search, Bell, Settings, TrendingUp, User, LogOut, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useTheme } from 'next-themes'

interface DashboardHeaderProps {
  userName?: string
  unreadAlerts?: number
}

export function DashboardHeader({ userName = 'Trader', unreadAlerts = 0 }: DashboardHeaderProps) {
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [loading, setLoading] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const handleSignOut = async () => {
    setLoading(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  return (
    <header className="relative z-50 flex h-14 items-center justify-between border-b border-border bg-card/80 px-4 backdrop-blur-sm">
      {/* Left - Brand */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15">
            <TrendingUp className="h-4.5 w-4.5 text-primary" />
            <div className="absolute inset-0 rounded-lg animate-pulse-glow" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-foreground">
              DerivIQ
            </h1>
            <p className="text-[10px] text-muted-foreground leading-none">
              AI Trading Platform
            </p>
          </div>
        </div>
      </div>

      {/* Center - Tagline */}
      <div className="hidden md:flex items-center gap-2">
        <p className="text-xs text-muted-foreground italic">
          Your AI trading assistant — explains, never predicts.
        </p>
      </div>

      {/* Right - Actions */}
      <div className="flex items-center gap-1.5">
        {/* Expandable Search */}
        <div
          className={`flex items-center overflow-hidden transition-all duration-300 ${
            searchOpen ? 'w-52' : 'w-8'
          }`}
        >
          {searchOpen && (
            <input
              type="text"
              placeholder="Search..."
              className="mr-1 h-8 w-full rounded-md border border-border bg-secondary/50 px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none"
              autoFocus
              onBlur={() => setSearchOpen(false)}
              aria-label="Global search"
            />
          )}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            aria-label="Toggle search"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Notifications */}
        <button
          className="relative flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadAlerts > 0 && (
            <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
          )}
        </button>

        {/* Settings */}
        <button
          className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          aria-label="Settings"
        >
          <Settings className="h-4 w-4" />
        </button>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="ml-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-primary hover:bg-primary/30 transition-colors">
              {userName.substring(0, 2).toUpperCase()}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>
              {userName}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut} disabled={loading}>
              <LogOut className="mr-2 h-4 w-4" />
              {loading ? 'Signing out...' : 'Sign Out'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
