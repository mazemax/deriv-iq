
import { createClient } from '@supabase/supabase-js'
import path from 'path'
import fs from 'fs'

// Manual simple .env parser since we want zero dependencies
function loadEnv() {
    try {
        const envPath = path.resolve(process.cwd(), '.env.local')
        if (!fs.existsSync(envPath)) return;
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
        console.error("Failed to load .env.local", e)
    }
}

loadEnv()

async function verifyAdmin() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !serviceRoleKey) {
        console.error('❌ Missing Supabase URL or Service Role Key in process.env')
        return
    }

    console.log('Testing Admin Client with URL:', supabaseUrl)
    console.log('Key length:', serviceRoleKey.length)
    console.log('Key prefix:', serviceRoleKey.substring(0, 10) + '...')

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    })

    // Try to list profiles (RLS usually restricts this, but admin should see multiple or at least count)
    const { count, error } = await supabase.from('profiles').select('*', { count: 'exact', head: true })

    if (error) {
        console.error('❌ Admin Client Failed:', error.message)
        console.error('Full Error:', error)
    } else {
        console.log('✅ Admin Client Success! Profile count:', count)
        console.log('Service Role Key is VALID and bypassing RLS.')

        // Also try to read watchlists to be sure
        const { count: watchlistCount, error: wlError } = await supabase.from('watchlists').select('*', { count: 'exact', head: true })
        if (wlError) {
            console.error('❌ Watchlist Read Failed:', wlError.message)
        } else {
            console.log('✅ Watchlist Read Success! Count:', watchlistCount)
        }
    }
}

verifyAdmin()
