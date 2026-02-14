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

interface BriefsHeaderProps {
    onRefresh: () => void
    isRefreshing: boolean
    lastUpdated: Date | null
    onSearch: (query: string) => void
}

export function BriefsHeader({ onRefresh, isRefreshing, lastUpdated, onSearch }: BriefsHeaderProps) {
    return (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Market Briefs</h1>
                <p className="text-muted-foreground mt-1">
                    Real-time AI insights for your watchlist.
                    {lastUpdated && <span className="ml-2 text-xs">Updated: {lastUpdated.toLocaleTimeString()}</span>}
                </p>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search tickers..." className="pl-8" onChange={(e) => onSearch(e.target.value)} />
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

                <Button
                    variant="default" // Changed from ghost to default for better visibility
                    size="icon"
                    onClick={onRefresh}
                    disabled={isRefreshing}
                    className={isRefreshing ? 'animate-spin' : ''}
                >
                    <RefreshCw className="h-4 w-4" />
                </Button>
                <div className="ml-2">
                    <ModeToggle />
                </div>
            </div>
        </div>
    )
}
