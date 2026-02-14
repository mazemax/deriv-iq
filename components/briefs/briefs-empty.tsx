'use client'

import { useEffect, useState } from 'react'
import { LottieLoader } from '@/components/info/lottie-loader'
import { motion } from 'framer-motion'
import { SearchX } from 'lucide-react'

const LOTTIE_EMPTY_URL = 'https://lottie.host/a78ef675-e84c-475c-a064-0969a8e98c08/JDPeAMr5Fm.json'

export function BriefsEmpty() {
    const [animationData, setAnimationData] = useState<object | null>(null)

    useEffect(() => {
        fetch(LOTTIE_EMPTY_URL)
            .then(res => res.json())
            .then(data => setAnimationData(data))
            .catch(() => {})
    }, [])

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center"
        >
            {animationData ? (
                <LottieLoader
                    animationData={animationData}
                    loop
                    autoplay
                    style={{ width: 180, height: 180 }}
                />
            ) : (
                <SearchX className="h-16 w-16 text-muted-foreground/30 mb-4" />
            )}
            <h3 className="text-lg font-semibold mt-4">No briefs found</h3>
            <p className="text-muted-foreground text-sm mt-1 max-w-md">
                Try searching for a different ticker symbol or clear your filters.
            </p>
        </motion.div>
    )
}
