import { createClient } from '@supabase/supabase-js'
import path from 'path'
import fs from 'fs'

// Manual simple .env parser
function loadEnv() {
    try {
        const envPath = path.resolve(process.cwd(), '.env.local')
        if (!fs.existsSync(envPath)) {
            console.error('❌ .env.local file not found')
            return
        }
        const envContent = fs.readFileSync(envPath, 'utf-8')
        envContent.split('\n').forEach(line => {
            const parts = line.split('=')
            if (parts.length >= 2 && !line.startsWith('#')) {
                const key = parts[0].trim()
                const value = parts.slice(1).join('=').trim()
                process.env[key] = value
            }
        })
    } catch (e) {
        console.error("❌ Failed to load .env.local", e)
    }
}

loadEnv()

async function diagnoseWatchlist() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    console.log('\n========================================')
    console.log('WATCHLIST DIAGNOSTIC TOOL')
    console.log('========================================\n')

    // Check environment variables
    console.log('1. Environment Variables Check:')
    console.log('   Supabase URL:', supabaseUrl ? '✅ Set' : '❌ Missing')
    console.log('   Anon Key:', anonKey ? '✅ Set' : '❌ Missing')
    console.log('   Service Role Key:', serviceRoleKey ? '✅ Set' : '❌ Missing')

    if (!supabaseUrl || !serviceRoleKey || !anonKey) {
        console.error('\n❌ Missing required environment variables')
        return
    }

    // Check if service role key is actually a publishable key
    console.log('\n2. Service Role Key Validation:')
    if (serviceRoleKey.startsWith('sb_publishable_')) {
        console.error('   ❌ ISSUE FOUND: Service role key is actually a publishable key!')
        console.error('   Current value:', serviceRoleKey)
        console.error('   Expected format: JWT token starting with "eyJhbG..."')
        console.error('\n   TO FIX:')
        console.error('   1. Go to your Supabase dashboard: https://supabase.com/dashboard/project/' + supabaseUrl.split('.')[0].split('//')[1])
        console.error('   2. Navigate to Settings > API')
        console.error('   3. Copy the "service_role" secret key (not anon or publishable)')
        console.error('   4. Update SUPABASE_SERVICE_ROLE_KEY in .env.local')
    } else if (serviceRoleKey.startsWith('eyJ')) {
        console.log('   ✅ Service role key format looks correct (JWT token)')
    } else {
        console.warn('   ⚠️  Service role key format is unusual')
        console.warn('   Starts with:', serviceRoleKey.substring(0, 10) + '...')
    }

    // Try to query with the provided service role key
    console.log('\n3. Database Query Test:')
    console.log('   Creating admin client...')
    
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    })

    // Test 1: Count all watchlists
    console.log('\n   Test 1: Count all watchlists (admin access)')
    const { count: watchlistCount, error: countError } = await supabaseAdmin
        .from('watchlists')
        .select('*', { count: 'exact', head: true })

    if (countError) {
        console.error('   ❌ Failed to count watchlists:', countError.message)
    } else {
        console.log('   ✅ Total watchlists in database:', watchlistCount)
    }

    // Test 2: Get all watchlist records
    console.log('\n   Test 2: Fetch all watchlist records')
    const { data: watchlists, error: fetchError } = await supabaseAdmin
        .from('watchlists')
        .select(`
            id,
            user_id,
            name,
            is_default,
            symbols,
            created_at,
            updated_at
        `)
        .order('created_at', { ascending: false })

    if (fetchError) {
        console.error('   ❌ Failed to fetch watchlists:', fetchError.message)
        console.error('   Error details:', fetchError)
    } else if (!watchlists || watchlists.length === 0) {
        console.log('   ⚠️  No watchlist records found in database')
    } else {
        console.log('   ✅ Found', watchlists.length, 'watchlist record(s)\n')
        
        watchlists.forEach((wl, idx) => {
            console.log(`   Watchlist ${idx + 1}:`)
            console.log('   ├─ ID:', wl.id)
            console.log('   ├─ User ID:', wl.user_id)
            console.log('   ├─ Name:', wl.name)
            console.log('   ├─ Is Default:', wl.is_default)
            console.log('   ├─ Symbols:', Array.isArray(wl.symbols) ? wl.symbols.join(', ') : wl.symbols)
            console.log('   ├─ Symbol Count:', Array.isArray(wl.symbols) ? wl.symbols.length : 0)
            console.log('   └─ Created:', new Date(wl.created_at).toLocaleString())
            console.log('')
        })
    }

    // Test 3: Try to get profiles to verify admin access
    console.log('   Test 3: Verify admin access (query profiles)')
    const { count: profileCount, error: profileError } = await supabaseAdmin
        .from('profiles')
        .select('*', { count: 'exact', head: true })

    if (profileError) {
        console.error('   ❌ Failed to count profiles:', profileError.message)
        console.error('   This suggests the service role key is NOT working as admin')
    } else {
        console.log('   ✅ Profile count:', profileCount)
        console.log('   ✅ Admin access confirmed - RLS policies are being bypassed')
    }

    console.log('\n========================================')
    console.log('DIAGNOSIS COMPLETE')
    console.log('========================================\n')
}

diagnoseWatchlist().catch(console.error)
