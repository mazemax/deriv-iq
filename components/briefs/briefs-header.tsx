import { Search, Filter, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ModeToggle } from '@/components/mode-toggle'
import { SparklesText } from '@/components/magicui/sparkles-text'
import { ShimmerButton } from '@/components/magicui/shimmer-button'
import { BlurFade } from '@/components/magicui/blur-fade'

interface BriefsHeaderProps {
    onRefresh: () => void
    isRefreshing: boolean
    lastUpdated: Date | null
    onSearch: (query: string) => void
}

export function BriefsHeader({ onRefresh, isRefreshing, lastUpdated, onSearch }: BriefsHeaderProps) {
    return (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <SparklesText text="Market Briefs" className="text-3xl font-bold tracking-tight" />
                <p className="text-muted-foreground mt-1">
                    Real-time AI insights for your watchlist.
                    {lastUpdated && (
                        <BlurFade delay={0.1} className="inline-block">
                            <span className="ml-2 text-xs">Updated: {lastUpdated.toLocaleTimeString()}</span>
                        </BlurFade>
                    )}
                </p>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
                <div className="relative w-full md:w-64 bg-card/50 backdrop-blur-sm rounded-md border border-border/50">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search tickers..."
                        className="pl-8 bg-transparent border-0 focus-visible:ring-1 focus-visible:ring-primary/50"
                        onChange={(e) => onSearch(e.target.value)}
                    />
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon">
                            <Filter className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Filter By</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>High Volatility</DropdownMenuItem>
                        <DropdownMenuItem>Bullish Sentiment</DropdownMenuItem>
                        <DropdownMenuItem>Bearish Sentiment</DropdownMenuItem>
                        <DropdownMenuItem>Pattern Detected</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                <ShimmerButton
                    onClick={onRefresh}
                    disabled={isRefreshing}
                    className="h-10 w-10 p-0 shrink-0"
                >
                    <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                </ShimmerButton>
                <div className="ml-2">
                    <ModeToggle />
                </div>
            </div>
        </div>
    )
}
