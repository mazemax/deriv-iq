'use client'

import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { InstrumentBrief } from '@/lib/briefs-service'
import { ArrowUpRight, ArrowDownRight, TrendingUp, Activity, BarChart2, Eye, Check } from 'lucide-react'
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
import { MagicCard } from '@/components/ui/magic-card'
import { BorderBeam } from '@/components/magicui/border-beam'
import { NumberTicker } from '@/components/magicui/number-ticker'
import { cn } from '@/lib/utils'

import confetti from 'canvas-confetti'
import { useEffect, useRef, useState } from 'react'
import { Sparkline } from './sparkline'
import { useToast } from '@/components/ui/use-toast'

interface BriefCardProps {
    brief: InstrumentBrief
    index?: number
}

export function BriefCard({ brief, index = 0 }: BriefCardProps) {
    const isPositive = brief.change >= 0
    const prevPriceRef = useRef(brief.price)
    const [isWatching, setIsWatching] = useState(false)
    const { toast } = useToast()
    const shouldReduceMotion = useReducedMotion()

    useEffect(() => {
        if (brief.price > prevPriceRef.current && (brief.changePercent > 1.5 || (brief.volatility > 80 && isPositive))) {
            const rect = document.getElementById(`card-${brief.id}`)?.getBoundingClientRect()
            if (rect) {
                const x = (rect.left + rect.width / 2) / window.innerWidth
                const y = (rect.top + rect.height / 2) / window.innerHeight
                confetti({
                    particleCount: 50,
                    spread: 60,
                    origin: { x, y },
                    colors: ['#22c55e', '#ffffff'],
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
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -20, scale: 0.95 }}
            transition={{
                duration: shouldReduceMotion ? 0.1 : 0.4,
                delay: shouldReduceMotion ? 0 : index * 0.08,
                ease: [0.25, 0.4, 0.25, 1]
            }}
            whileHover={shouldReduceMotion ? undefined : { y: -4, transition: { duration: 0.2 } }}
            className="h-full"
        >
            <MagicCard
                gradientColor={isPositive ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)'}
                gradientFrom={isPositive ? '#22c55e' : '#ef4444'}
                gradientTo={isPositive ? '#16a34a' : '#dc2626'}
                gradientOpacity={0.15}
                className="rounded-xl h-full"
            >
                {brief.volatilityStatus === 'high' && <BorderBeam />}
                <Card
                    id={`card-${brief.id}`}
                    className="h-full overflow-hidden border-t-4 border-0 bg-transparent data-[trend=up]:border-t-green-500 data-[trend=down]:border-t-red-500 transition-shadow duration-300"
                    data-trend={isPositive ? 'up' : 'down'}
                >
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
                                    <NumberTicker
                                        value={brief.price}
                                        decimals={2}
                                        prefix="$"
                                        className={isPositive ? 'text-green-500' : 'text-red-500'}
                                    />
                                    {isPositive ? <ArrowUpRight className="ml-1 h-5 w-5" /> : <ArrowDownRight className="ml-1 h-5 w-5" />}
                                </div>
                                <div className="text-xs font-medium mb-1">
                                    {isPositive ? '+' : ''}{brief.change} ({brief.changePercent}%)
                                </div>
                                <div className="h-8 w-24 ml-auto">
                                    <Sparkline data={brief.history} color={isPositive ? '#22c55e' : '#ef4444'} />
                                </div>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* AI Narrative - sentiment-colored */}
                        <div className={cn(
                            "p-3 rounded-md text-sm italic border-l-2",
                            brief.sentiment.label === 'Bullish' && 'border-l-green-500 bg-green-500/5',
                            brief.sentiment.label === 'Bearish' && 'border-l-red-500 bg-red-500/5',
                            brief.sentiment.label === 'Neutral' && 'border-l-primary bg-primary/5',
                            !brief.sentiment.label && 'border-l-primary bg-muted/30',
                        )}>
                            &ldquo;{brief.sentiment.summary}&rdquo;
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
            </MagicCard>
        </motion.div>
    )
}
