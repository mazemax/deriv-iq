'use client'

import { useEffect, useState } from 'react'
import { BriefsHeader } from '@/components/briefs/briefs-header'
import { BriefCard } from '@/components/briefs/brief-card'
import { BriefsLoading } from '@/components/briefs/briefs-loading'
import { BriefsEmpty } from '@/components/briefs/briefs-empty'
import { MasonryLayout } from '@/components/ui/masonry-layout'
import { InstrumentBrief } from '@/lib/briefs-service'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Particles } from '@/components/magicui/particles'
import { SplineScene } from '@/components/info/spline-scene'

const INITIAL_TICKERS = ['SPY', 'QQQ', 'BTC', 'ETH', 'NVDA']
const SPLINE_SCENE_URL = 'https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode'

export default function BriefsPage() {
    const [briefs, setBriefs] = useState<InstrumentBrief[]>([])
    const [filteredBriefs, setFilteredBriefs] = useState<InstrumentBrief[]>([])
    const [loading, setLoading] = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
    const [columns, setColumns] = useState(3)
    const [isDesktop, setIsDesktop] = useState(false)
    const shouldReduceMotion = useReducedMotion()

    useEffect(() => {
        const handleResize = () => {
            const width = window.innerWidth
            if (width < 768) setColumns(1)
            else if (width < 1024) setColumns(2)
            else setColumns(3)
            setIsDesktop(width >= 1024)
        }

        handleResize()
        window.addEventListener('resize', handleResize)
        return () => window.removeEventListener('resize', handleResize)
    }, [])

    const loadData = async () => {
        setIsRefreshing(true)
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

        if (filtered.length === 0 && query.length > 2) {
            const existing = briefs.find(b => b.ticker.toLowerCase() === lowerQuery)
            if (!existing) {
                try {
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
        <div className="relative min-h-screen overflow-hidden">
            {/* Background layer: Particles */}
            {!shouldReduceMotion && (
                <Particles
                    quantity={60}
                    color="var(--primary)"
                    size={1}
                    speed={0.2}
                    vy={-0.05}
                    className="opacity-40"
                />
            )}

            {/* Background layer: Floating gradient blobs */}
            {!shouldReduceMotion && (
                <div className="absolute inset-0 overflow-hidden pointer-events-none hidden sm:block">
                    <motion.div
                        className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl"
                        animate={{
                            y: [0, 30, 0],
                            x: [0, 20, 0],
                            scale: [1, 1.1, 1],
                        }}
                        transition={{
                            duration: 8,
                            repeat: Infinity,
                            ease: 'easeInOut',
                        }}
                    />
                    <motion.div
                        className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/5 rounded-full blur-3xl"
                        animate={{
                            y: [0, -40, 0],
                            x: [0, -30, 0],
                            scale: [1, 1.15, 1],
                        }}
                        transition={{
                            duration: 10,
                            repeat: Infinity,
                            ease: 'easeInOut',
                        }}
                    />
                </div>
            )}

            {/* Content layer */}
            <div className="container mx-auto p-4 sm:p-6 relative z-10">
                {/* Header area: grid layout with dedicated Spline column (following /info page pattern) */}
                <div className="grid lg:grid-cols-[1fr_180px] gap-4 items-center mb-8">
                    <BriefsHeader
                        onRefresh={loadData}
                        isRefreshing={isRefreshing}
                        lastUpdated={lastUpdated}
                        onSearch={handleSearch}
                    />

                    {/* Spline 3D decorative element — desktop only, in its own grid column */}
                    {isDesktop && !shouldReduceMotion && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.8, delay: 0.3 }}
                            className="hidden lg:block"
                        >
                            <SplineScene
                                scene={SPLINE_SCENE_URL}
                                className="w-full h-[140px]"
                            />
                        </motion.div>
                    )}
                </div>

                {/* Main content */}
                {loading ? (
                    <BriefsLoading />
                ) : filteredBriefs.length === 0 ? (
                    <BriefsEmpty />
                ) : (
                    <AnimatePresence>
                        <MasonryLayout columns={columns} gap={24}>
                            {filteredBriefs.map((brief, index) => (
                                <BriefCard key={brief.id} brief={brief} index={index} />
                            ))}
                        </MasonryLayout>
                    </AnimatePresence>
                )}
            </div>
        </div>
    )
}
