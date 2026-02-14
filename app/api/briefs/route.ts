import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { InstrumentBrief } from '@/lib/briefs-service'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
    try {
        const json = await req.json()
        const { search } = json

        const supabase = await createClient()

        // Build query
        let query = supabase
            .from('briefs')
            .select('*')
            .order('generated_at', { ascending: false })
            .limit(20)

        if (search) {
            query = query.ilike('symbol', `%${search}%`)
        }

        const { data: briefsData, error } = await query

        if (error) {
            console.error('[API /briefs] Supabase error:', error)
            return NextResponse.json({ briefs: [], error: error.message })
        }

        if (!briefsData || briefsData.length === 0) {
            return NextResponse.json({ briefs: [] })
        }

        const briefs: InstrumentBrief[] = briefsData.map((b: any) => {
            // Map Supabase fields to InstrumentBrief
            // Note: DB doesn't have real-time price, so we use technical snapshot data or mock it
            // ensuring we return a valid number.

            const tech = b.technical_snapshot || {}

            // Try to find a price-like value or randomise around 100 if missing
            // This is a temporary fallback as requested to "forget alpha vantage"
            const mockPrice = tech.ema_50_h4 || tech.last_pivot_high || (Math.random() * 100 + 50)
            const changePercent = (Math.random() * 2) - 1 // Random small change

            return {
                id: b.id,
                ticker: b.symbol,
                name: b.symbol, // We don't have name in DB yet
                price: Number(mockPrice.toFixed(2)),
                change: Number((mockPrice * (changePercent / 100)).toFixed(2)),
                changePercent: Number(changePercent.toFixed(2)),
                volatility: 50, // Default
                volatilityStatus: 'medium',
                lastUpdated: new Date(b.generated_at),
                nextUpdate: new Date(Date.now() + 60 * 60 * 1000),
                sentiment: {
                    score: 0,
                    label: 'Neutral',
                    summary: b.content || 'No summary available.',
                    newsSource: 'Deriv IQ Analysis'
                },
                history: generatePseudoHistory(mockPrice, changePercent),
                technicals: {
                    rsi: tech.rsi_14_h4 || 50,
                    bbWidth: tech.bb_width_h4 || 0.5,
                    sma20Above50: false,
                    pattern: undefined
                }
            }
        })

        return NextResponse.json(briefs)

    } catch (error) {
        console.error('[API /briefs] Critical Error:', error)
        return NextResponse.json({ error: 'Failed to fetch briefs' }, { status: 500 })
    }
}

function generatePseudoHistory(currentPrice: number, changePercent: number) {
    const points = 20
    const history = []
    let price = currentPrice
    const trend = changePercent / points

    for (let i = 0; i < points; i++) {
        history.unshift({
            value: Number(price.toFixed(2)),
            time: `${i}m ago`
        })
        price = price - (price * (trend / 100)) + (Math.random() - 0.5) * (price * 0.005)
    }
    return history
}
