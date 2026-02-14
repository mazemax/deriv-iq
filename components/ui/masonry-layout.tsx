'use client'

import React, { useMemo } from 'react'

interface MasonryLayoutProps {
    children: React.ReactNode[]
    columns?: number
    gap?: number
}

export function MasonryLayout({ children, columns = 3, gap = 24 }: MasonryLayoutProps) {
    const columnWrapper: Record<string, React.ReactNode[]> = {}
    const result: React.ReactNode[] = []

    // Create columns
    for (let i = 0; i < columns; i++) {
        columnWrapper[`column${i}`] = []
    }

    // Distribute children into columns
    for (let i = 0; i < children.length; i++) {
        const columnIndex = i % columns
        columnWrapper[`column${columnIndex}`].push(
            <div key={i} style={{ marginBottom: `${gap}px` }}>
                {children[i]}
            </div>
        )
    }

    // Wrap columns in divs
    for (let i = 0; i < columns; i++) {
        result.push(
            <div
                key={i}
                style={{
                    marginLeft: i > 0 ? `${gap}px` : '0px',
                    flex: 1,
                }}
            >
                {columnWrapper[`column${i}`]}
            </div>
        )
    }

    return <div style={{ display: 'flex' }}>{result}</div>
}
