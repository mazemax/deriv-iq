
import React from 'react'

interface SparklineProps {
    data: { value: number; time: string }[]
    color?: string
    width?: number
    height?: number
    className?: string
}

export function Sparkline({
    data,
    color = '#22c55e',
    width = 100,
    height = 30,
    className
}: SparklineProps) {
    if (!data || data.length < 2) return null

    const values = data.map(d => d.value)
    const min = Math.min(...values)
    const max = Math.max(...values)
    const range = max - min || 1

    // Create points
    const points = values.map((val, i) => {
        const x = (i / (values.length - 1)) * width
        const y = height - ((val - min) / range) * height
        return `${x},${y}` // SVG coordinates
        // return { x, y }
    }).join(' ')

    return (
        <svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            className={className}
        >
            <path
                d={`M${points}`}
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
            />
        </svg>
    )
}
