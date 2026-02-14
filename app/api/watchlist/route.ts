
import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

        if (!serviceRoleKey || !supabaseUrl) {
            return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
        }

        const supabaseAdmin = createAdminClient(supabaseUrl, serviceRoleKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        })

        const { data: watchlists, error } = await supabaseAdmin
            .from('watchlists')
            .select('symbols')
            .eq('user_id', user.id)
            .eq('is_default', true)
            .limit(1)

        if (error) {
            console.error('[API/Watchlist] Fetch error:', error)
            return NextResponse.json({ error: 'Failed to fetch watchlist' }, { status: 500 })
        }

        const symbols = watchlists?.[0]?.symbols || []
        return NextResponse.json({ symbols })

    } catch (error: any) {
        console.error('[API/Watchlist] GET Error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}


export async function POST(req: NextRequest) {
    try {
        // 1. Authenticate user with standard client (cookies)
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            console.error('[API/Watchlist] Auth error:', authError)
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { symbol } = await req.json()

        if (!symbol) {
            return NextResponse.json({ error: 'Symbol is required' }, { status: 400 })
        }

        console.log(`[API/Watchlist] Processing request for user ${user.id}, symbol: ${symbol}`)

        // 2. Initialize Admin Client to bypass RLS
        // Note: SUPABASE_SERVICE_ROLE_KEY must be in .env.local
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

        if (!serviceRoleKey || !supabaseUrl) {
            console.error('[API/Watchlist] Missing env vars for admin client')
            return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
        }

        const supabaseAdmin = createAdminClient(supabaseUrl, serviceRoleKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        })

        // 3. Ensure Profile Exists (using Admin Client)
        if (!user.email) {
            console.error('[API/Watchlist] User has no email')
            return NextResponse.json({ error: 'User must have an email address' }, { status: 400 })
        }

        const { error: profileError } = await supabaseAdmin
            .from('profiles')
            .upsert({
                id: user.id,
                email: user.email,
                updated_at: new Date().toISOString()
            }, { onConflict: 'id' })

        if (profileError) {
            console.error('[API/Watchlist] Profile upsert failed:', profileError)
            // verify if profile exists, if so, we can proceed
            const { data: profile } = await supabaseAdmin.from('profiles').select('id').eq('id', user.id).single()
            if (!profile) {
                // Return the actual error to the client for debugging
                return NextResponse.json({
                    error: `Failed to create user profile: ${profileError.message}`,
                    details: profileError
                }, { status: 500 })
            }
        }

        // 4. Get Default Watchlist (using Admin Client)
        const { data: watchlists, error: fetchError } = await supabaseAdmin
            .from('watchlists')
            .select('*')
            .eq('user_id', user.id)
            .eq('is_default', true)
            .limit(1)

        if (fetchError) {
            console.error('[API/Watchlist] Fetch error:', fetchError)
            return NextResponse.json({ error: 'Failed to fetch watchlist' }, { status: 500 })
        }

        let watchlistId = watchlists?.[0]?.id
        let currentSymbols: string[] = []

        // safe cast jsonb to array
        if (watchlists?.[0]?.symbols && Array.isArray(watchlists[0].symbols)) {
            currentSymbols = watchlists[0].symbols
        }

        let action = 'added'

        if (!watchlistId) {
            console.log('[API/Watchlist] Creating new default watchlist')
            const { data: newWatchlist, error: insertError } = await supabaseAdmin
                .from('watchlists')
                .insert({
                    user_id: user.id,
                    name: 'My Watchlist',
                    is_default: true,
                    symbols: [symbol]
                })
                .select()
                .single()

            if (insertError) {
                console.error('[API/Watchlist] Insert error:', insertError)
                return NextResponse.json({ error: insertError.message }, { status: 500 })
            }
            watchlistId = newWatchlist.id
            currentSymbols = [symbol]
        } else {
            if (currentSymbols.includes(symbol)) {
                console.log('[API/Watchlist] Symbol already in watchlist')
                action = 'already_exists'
            } else {
                console.log(`[API/Watchlist] Adding ${symbol} to watchlist ${watchlistId}`)
                // We use select() to get the updated row back and verify it happened
                const { data: updatedData, error: updateError } = await supabaseAdmin
                    .from('watchlists')
                    .update({
                        symbols: [...currentSymbols, symbol],
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', watchlistId)
                    .select()
                    .single()

                if (updateError) {
                    console.error('[API/Watchlist] Update error:', updateError)
                    return NextResponse.json({ error: updateError.message }, { status: 500 })
                }

                // Double check if we actually got data back
                if (!updatedData) {
                    console.error('[API/Watchlist] Ghost update detected - ID not found or RLS blocked')
                    return NextResponse.json({ error: 'Watchlist not found (Admin)' }, { status: 404 })
                }
            }
        }

        return NextResponse.json({ success: true, action, watchlistId, symbols: [...currentSymbols, symbol] })

    } catch (error: any) {
        console.error('[API/Watchlist] Unexpected error:', error)
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
    }
}
