
import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
    try {
        // Use standard client with user's session - works with RLS policies
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            console.error('[API/Watchlist] Authentication error:', authError)
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        console.log(`[API/Watchlist] GET request for user ${user.id}`)

        // Query using standard client - RLS policies allow users to read their own watchlists
        const { data: watchlists, error } = await supabase
            .from('watchlists')
            .select('symbols')
            .eq('user_id', user.id)
            .eq('is_default', true)
            .limit(1)

        if (error) {
            console.error('[API/Watchlist] Fetch error:', error)
            console.error('[API/Watchlist] Error details:', {
                code: error.code,
                message: error.message,
                details: error.details,
                hint: error.hint
            })
            return NextResponse.json({ 
                error: 'Failed to fetch watchlist',
                details: error.message 
            }, { status: 500 })
        }

        const symbols = watchlists?.[0]?.symbols || []
        console.log(`[API/Watchlist] Returned ${symbols.length} symbols for user ${user.id}`)
        
        return NextResponse.json({ symbols })

    } catch (error: any) {
        console.error('[API/Watchlist] GET Error:', error)
        return NextResponse.json({ 
            error: error.message || 'Internal Server Error',
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        }, { status: 500 })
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

        // Validate symbol format (basic check)
        if (typeof symbol !== 'string' || symbol.length === 0 || symbol.length > 10) {
            return NextResponse.json({ error: 'Invalid symbol format' }, { status: 400 })
        }

        console.log(`[API/Watchlist] POST request for user ${user.id}, symbol: ${symbol}`)

        // 2. Initialize Admin Client to bypass RLS
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

        if (!serviceRoleKey || !supabaseUrl) {
            console.error('[API/Watchlist] Missing env vars for admin client')
            return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
        }

        // Validate service role key format
        if (serviceRoleKey.startsWith('sb_publishable_')) {
            console.error('[API/Watchlist] ❌ CRITICAL ERROR: Service role key is actually a publishable key!')
            console.error('[API/Watchlist] Current value:', serviceRoleKey)
            console.error('[API/Watchlist] This will cause RLS bypass to fail.')
            return NextResponse.json({ 
                error: 'Server misconfiguration: Invalid service role key',
                hint: 'The SUPABASE_SERVICE_ROLE_KEY is set to a publishable key. Please check your .env.local file.'
            }, { status: 500 })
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
            console.error('[API/Watchlist] Error details:', {
                code: fetchError.code,
                message: fetchError.message,
                details: fetchError.details
            })
            return NextResponse.json({ 
                error: 'Failed to fetch watchlist',
                details: fetchError.message
            }, { status: 500 })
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
                console.error('[API/Watchlist] Error details:', {
                    code: insertError.code,
                    message: insertError.message,
                    details: insertError.details
                })
                return NextResponse.json({ 
                    error: insertError.message,
                    details: insertError.details
                }, { status: 500 })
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
                    console.error('[API/Watchlist] Error details:', {
                        code: updateError.code,
                        message: updateError.message,
                        details: updateError.details
                    })
                    return NextResponse.json({ 
                        error: updateError.message,
                        details: updateError.details
                    }, { status: 500 })
                }

                // Double check if we actually got data back
                if (!updatedData) {
                    console.error('[API/Watchlist] Ghost update detected - ID not found or RLS blocked')
                    return NextResponse.json({ error: 'Watchlist not found (Admin)' }, { status: 404 })
                }

                currentSymbols = [...currentSymbols, symbol]
            }
        }

        console.log(`[API/Watchlist] Success - Action: ${action}, Symbols: ${currentSymbols.length}`)
        return NextResponse.json({ success: true, action, watchlistId, symbols: currentSymbols })

    } catch (error: any) {
        console.error('[API/Watchlist] Unexpected error:', error)
        return NextResponse.json({ 
            error: error.message || 'Internal Server Error',
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        }, { status: 500 })
    }
}
