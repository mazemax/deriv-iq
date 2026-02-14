'use client'

import { useEffect, useState, useRef } from 'react'
import { BriefsHeader } from '@/components/briefs/briefs-header'
import { BriefCard } from '@/components/briefs/brief-card'
import { MasonryLayout } from '@/components/ui/masonry-layout'
import { InstrumentBrief } from '@/lib/briefs-service'
import { motion, AnimatePresence } from 'framer-motion'
// import { useMediaQuery } from '@/hooks/use-media-query'
// import { useToast } from "@/components/ui/use-toast" // Assume we have toast or handle errors gracefully

const INITIAL_TICKERS = ['SPY', 'QQQ', 'BTC', 'ETH', 'NVDA']

export default function BriefsPage() {
    const [briefs, setBriefs] = useState<InstrumentBrief[]>([])
    const [filteredBriefs, setFilteredBriefs] = useState<InstrumentBrief[]>([])
    const [loading, setLoading] = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    // const { toast } = useToast()

    // Responsive column count
    const [columns, setColumns] = useState(3)

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768) setColumns(1)
            else if (window.innerWidth < 1024) setColumns(2)
            else setColumns(3)
        }

        // Initial check
        handleResize()

        window.addEventListener('resize', handleResize)
        return () => window.removeEventListener('resize', handleResize)
    }, [])

    const fetchBriefs = async () => {
        try {
            const res = await fetch('/api/briefs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tickers: INITIAL_TICKERS })
            })
            const data = await res.json()
            if (Array.isArray(data)) {
                return data
            }
            return []
        } catch (error) {
            console.error("Failed to fetch briefs", error)
            return []
        }
    }

    const loadData = async () => {
        setIsRefreshing(true)
        // If we have existing briefs, we might want to refresh them specifically, 
        // but for now let's just refresh the initial set + any searched ones?
        // Simpler to just refresh initial set for the "dashboard" feel.
        const currentTickers = briefs.map(b => b.ticker).length > 0 ? briefs.map(b => b.ticker) : INITIAL_TICKERS

        try {
            const res = await fetch('/api/briefs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tickers: currentTickers })
            })
            const data = await res.json()
            if (Array.isArray(data)) {
                setBriefs(data)
                setFilteredBriefs(data)
                setLastUpdated(new Date())
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
            setIsRefreshing(false)
        }
    }

    useEffect(() => {
        loadData()
        // Poll every 5 minutes
        const interval = setInterval(loadData, 5 * 60 * 1000)
        return () => clearInterval(interval)
    }, [])

    const handleSearch = async (query: string) => {
        if (!query) {
            setFilteredBriefs(briefs)
            return
        }
        const lowerQuery = query.toLowerCase()
        const filtered = briefs.filter(brief =>
            brief.ticker.toLowerCase().includes(lowerQuery) ||
            brief.name.toLowerCase().includes(lowerQuery)
        )

        // Dynamic Search: If no results, try to fetch via API
        if (filtered.length === 0 && query.length > 2) {
            const existing = briefs.find(b => b.ticker.toLowerCase() === lowerQuery)
            if (!existing) {
                try {
                    // Fetch specific ticker
                    // Show some UI loading state here ideally
                    const res = await fetch('/api/briefs', {
                        method: 'POST',
                        body: JSON.stringify({ search: query })
                    })
                    const newBriefs = await res.json()

                    if (Array.isArray(newBriefs) && newBriefs.length > 0) {
                        const newBrief = newBriefs[0]
                        setBriefs(prev => [newBrief, ...prev])
                        setFilteredBriefs([newBrief])
                        return
                    }
                } catch (e) {
                    console.error("Search failed", e)
                }
            }
        }

        setFilteredBriefs(filtered)
    }

    return (
        <div className="container mx-auto p-6 min-h-screen">
            <BriefsHeader
                onRefresh={loadData}
                isRefreshing={isRefreshing}
                lastUpdated={lastUpdated}
                onSearch={handleSearch}
            />

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="h-64 bg-muted/20 animate-pulse rounded-lg" />
                    ))}
                </div>
            ) : (
                <AnimatePresence>
                    <MasonryLayout columns={columns} gap={24}>
                        {filteredBriefs.map((brief) => (
                            <BriefCard key={brief.id} brief={brief} />
                        ))}
                    </MasonryLayout>
                </AnimatePresence>
            )}
        </div>
    )
}
