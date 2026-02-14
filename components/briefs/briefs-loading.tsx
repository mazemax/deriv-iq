'use client'

import { useEffect, useState } from 'react'
import { LottieLoader } from '@/components/info/lottie-loader'
import { motion } from 'framer-motion'

const LOTTIE_LOADING_URL = 'https://lottie.host/4db68bbd-31f6-4cd8-84eb-189de081159a/IGmMCqhzpt.json'

export function BriefsLoading() {
    const [animationData, setAnimationData] = useState<object | null>(null)

    useEffect(() => {
        fetch(LOTTIE_LOADING_URL)
            .then(res => res.json())
            .then(data => setAnimationData(data))
            .catch(() => {})
    }, [])

    if (!animationData) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="h-64 bg-muted/20 animate-pulse rounded-lg" />
                ))}
            </div>
        )
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20"
        >
            <LottieLoader
                animationData={animationData}
                loop
                autoplay
                style={{ width: 200, height: 200 }}
            />
            <p className="text-muted-foreground mt-4 text-sm animate-pulse">
                Analyzing markets...
            </p>
        </motion.div>
    )
}
