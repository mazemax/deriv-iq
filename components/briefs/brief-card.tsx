'use client'

import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { InstrumentBrief } from '@/lib/briefs-service'
import { ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown, Activity, AlertCircle, BarChart2, MoreHorizontal, Eye, Plus, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

import confetti from 'canvas-confetti'
import { useEffect, useRef, useState } from 'react'
import { Sparkline } from './sparkline'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/components/ui/use-toast'

interface BriefCardProps {
    brief: InstrumentBrief
}

export function BriefCard({ brief }: BriefCardProps) {
    const isPositive = brief.change >= 0
    const prevPriceRef = useRef(brief.price)
    const [isWatching, setIsWatching] = useState(false)
    const { toast } = useToast()

    useEffect(() => {
        // Wow factor: Confetti on significant positive spikes or high volatility "wins"
        if (brief.price > prevPriceRef.current && (brief.changePercent > 1.5 || (brief.volatility > 80 && isPositive))) {
            const rect = document.getElementById(`card-${brief.id}`)?.getBoundingClientRect()
            if (rect) {
                const x = (rect.left + rect.width / 2) / window.innerWidth
                const y = (rect.top + rect.height / 2) / window.innerHeight
                confetti({
                    particleCount: 50,
                    spread: 60,
                    origin: { x, y },
                    colors: ['#22c55e', '#ffffff'], // Green and white
                    disableForReducedMotion: true
                })
            }
        }
        prevPriceRef.current = brief.price
    }, [brief.price, brief.changePercent, brief.volatility, isPositive, brief.id])

    const handleWatch = async () => {
        setIsWatching(true)
        try {
            const response = await fetch('/api/watchlist', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ symbol: brief.ticker })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to update watchlist')
            }

            toast({ title: `Added ${brief.ticker} to watchlist` })
        } catch (error: any) {
            console.error("Failed to add to watchlist", error)
            setIsWatching(false)
            toast({
                title: "Failed to add to watchlist",
                description: error.message || "An unknown error occurred",
                variant: "destructive"
            })
        }
    }

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className="h-full"
        >
            <Card id={`card-${brief.id}`} className="h-full overflow-hidden border-t-4 data-[trend=up]:border-t-green-500 data-[trend=down]:border-t-red-500 hover:shadow-lg transition-shadow duration-300" data-trend={isPositive ? 'up' : 'down'}>
                <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="text-xl font-bold flex items-center gap-2">
                                {brief.ticker}
                                <Badge variant={brief.volatilityStatus === 'high' ? 'destructive' : 'secondary'} className="text-xs font-normal">
                                    Vol: {brief.volatility}
                                </Badge>
                            </CardTitle>
                            <CardDescription className="text-sm text-muted-foreground">{brief.name}</CardDescription>
                        </div>
                        <div className={`text-right ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                            <div className="text-2xl font-bold flex items-center justify-end">
                                {brief.price.toLocaleString()}
                                {isPositive ? <ArrowUpRight className="ml-1 h-5 w-5" /> : <ArrowDownRight className="ml-1 h-5 w-5" />}
                            </div>
                            <div className="text-xs font-medium mb-1">
                                {isPositive ? '+' : ''}{brief.change} ({brief.changePercent}%)
                            </div>
                            {/* Sparkline */}
                            <div className="h-8 w-24 ml-auto">
                                <Sparkline data={brief.history} color={isPositive ? '#22c55e' : '#ef4444'} />
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* AI Narrative */}
                    <div className="bg-muted/30 p-3 rounded-md text-sm italic border-l-2 border-primary">
                        "{brief.sentiment.summary}"
                        {brief.sentiment.newsSource && (
                            <span className="block text-xs text-muted-foreground mt-1 not-italic text-right">- via {brief.sentiment.newsSource}</span>
                        )}
                    </div>

                    {/* Technical Snapshot */}
                    <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center justify-between p-2 rounded bg-muted/20">
                            <span className="text-muted-foreground">RSI</span>
                            <span className={brief.technicals.rsi > 70 || brief.technicals.rsi < 30 ? 'font-bold text-orange-500' : ''}>
                                {brief.technicals.rsi}
                            </span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded bg-muted/20">
                            <span className="text-muted-foreground">BB Width</span>
                            <span>{brief.technicals.bbWidth}</span>
                        </div>
                        <div className="col-span-2 flex items-center justify-between p-2 rounded bg-muted/20">
                            <span className="text-muted-foreground">SMA 20 vs 50</span>
                            <Badge variant={brief.technicals.sma20Above50 ? 'default' : 'secondary'} className="text-xs">
                                {brief.technicals.sma20Above50 ? 'Bullish Cross' : 'Bearish Cross'}
                            </Badge>
                        </div>
                        {brief.technicals.pattern && (
                            <div className="col-span-2 flex items-center gap-2 p-2 rounded bg-blue-500/10 text-blue-500">
                                <Activity className="h-4 w-4" />
                                <span className="font-semibold">{brief.technicals.pattern} Detected</span>
                            </div>
                        )}
                    </div>

                </CardContent>
                <CardFooter className="flex justify-between pt-2 border-t">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <BarChart2 className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>View Chart</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>

                    <div className="mt-4 flex gap-2 w-full justify-end">
                        <Button
                            variant={isWatching ? "secondary" : "default"}
                            size="sm"
                            className="flex-1"
                            onClick={handleWatch}
                            disabled={isWatching}
                        >
                            {isWatching ? (
                                <>
                                    <Check className="h-3.5 w-3.5 mr-2" />
                                    Watching
                                </>
                            ) : (
                                <>
                                    <Eye className="h-3.5 w-3.5 mr-2" />
                                    Watch
                                </>
                            )}
                        </Button>
                        <Link href={`/dashboard?symbol=${brief.ticker}`} passHref className="flex-1">
                            <Button size="sm" variant="outline" className="w-full">
                                <TrendingUp className="h-3.5 w-3.5 mr-2" />
                                Trade
                            </Button>
                        </Link>
                    </div>
                </CardFooter>
            </Card>
        </motion.div>
    )
}
