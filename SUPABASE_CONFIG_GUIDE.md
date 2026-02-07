# Supabase Configuration Guide - Step by Step

## 🎯 Critical Configuration Steps

Follow these steps **exactly** to fix the authentication issues.

---

## Step 1: Disable Email Confirmation (For Instant Sign-In)

### Why?
This allows users to sign in immediately without waiting for email confirmation, making the login fast and smooth.

### How?

1. **Go to your Supabase project:**
   ```
   https://app.supabase.com/project/sergtlrlfuihuvxzjjmg
   ```

2. **Navigate to Authentication:**
   - Click on "Authentication" in the left sidebar
   - Click on "Providers" tab

3. **Configure Email Provider:**
   - Find "Email" in the list of providers
   - Click on "Email" to expand settings

4. **Disable Email Confirmation:**
   - Find the toggle for "Confirm email"
   - **Turn it OFF** (slide to the left, should be gray)
   - This is the key fix for stuck UI issues!

5. **Save Changes:**
   - Click the "Save" button at the bottom
   - Wait for confirmation message

### What This Fixes:
✅ Users can sign in immediately after sign-up
✅ No more stuck "Signing in..." state
✅ No waiting for email confirmation links

---

## Step 2: Configure Redirect URLs

### Why?
This fixes the "localhost redirect" issue by telling Supabase which URLs are allowed for authentication redirects.

### How?

1. **Go to URL Configuration:**
   - Still in "Authentication" section
   - Click on "URL Configuration" tab

2. **Add Redirect URLs:**
   
   In the "Redirect URLs" field, add these URLs (one per line):
   
   ```
   http://localhost:3000/auth/callback
   http://127.0.0.1:3000/auth/callback
   ```
   
   For production (add your actual domain):
   ```
   https://yourdomain.com/auth/callback
   https://www.yourdomain.com/auth/callback
   ```
   
   For Vercel deployments, also add:
   ```
   https://your-app.vercel.app/auth/callback
   https://your-app-*.vercel.app/auth/callback
   ```

3. **Set Site URL:**
   
   In the "Site URL" field:
   - **Development:** `http://localhost:3000`
   - **Production:** Your actual domain (e.g., `https://deriviq.com`)

4. **Save Changes:**
   - Click "Save"
   - Wait for confirmation

### What This Fixes:
✅ No more localhost redirects in production
✅ Email links work correctly
✅ OAuth callbacks work properly

---

## Step 3: Apply Database Schema

### Why?
Creates the necessary tables for user profiles, trading accounts, and trades.

### How?

1. **Go to SQL Editor:**
   ```
   https://app.supabase.com/project/sergtlrlfuihuvxzjjmg/sql
   ```

2. **Create New Query:**
   - Click "+ New query" button in the top right

3. **Copy Schema:**
   - Open the file `supabase-schema.sql` in your project
   - Copy **all** contents

4. **Paste and Run:**
   - Paste into the SQL Editor
   - Click "Run" button (or press Cmd/Ctrl + Enter)
   - Wait for "Success" message

5. **Verify Tables Created:**
   - Go to "Table Editor" in left sidebar
   - You should see:
     - ✅ profiles
     - ✅ trading_accounts
     - ✅ trades

### What This Creates:
- User profiles table with automatic creation on sign-up
- Trading accounts table for broker connections
- Trades table for storing trade history
- Row Level Security (RLS) policies for data protection

---

## Step 4: Verify Environment Variables

### Check Your .env.local File:

Your file should look like this:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://sergtlrlfuihuvxzjjmg.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNlcmd0bHJsZnVpaHV2eHpqam1nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA0NDA5NDksImV4cCI6MjA4NjAxNjk0OX0.ym49YZLH5VuROQFL9TeCdSD9lMIsnaXTBMUCBz5qegE
SUPABASE_SERVICE_ROLE_KEY=sb_publishable_qDrlSaFZ7Jtie03JXvUPLA_30nX4wnd
```

### If Keys Are Missing or Wrong:

1. **Get Correct Keys:**
   ```
   https://app.supabase.com/project/sergtlrlfuihuvxzjjmg/settings/api
   ```

2. **Copy the following:**
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon/public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - service_role key → `SUPABASE_SERVICE_ROLE_KEY`

3. **Update .env.local**

4. **Restart dev server:**
   ```bash
   # Stop server (Ctrl + C)
   npm run dev
   ```

---

## Step 5: Test Authentication

### Test Sign Up:

1. **Start dev server:**
   ```bash
   npm run dev
   ```

2. **Navigate to:**
   ```
   http://localhost:3000/auth/sign-up
   ```

3. **Fill in form:**
   - Full Name: John Doe
   - Email: john@example.com
   - Password: secure123

4. **Click "Create account"**

5. **Expected result:**
   - ✅ Instant redirect to `/dashboard`
   - ✅ See "Welcome back!" message
   - ✅ Email displayed: john@example.com

### Test Sign In:

1. **Navigate to:**
   ```
   http://localhost:3000/auth/login
   ```

2. **Enter credentials:**
   - Email: john@example.com
   - Password: secure123

3. **Click "Sign in"**

4. **Expected result:**
   - ✅ Button shows "Signing in..." briefly
   - ✅ Redirect to dashboard in < 2 seconds
   - ✅ No stuck UI
   - ✅ Session persists on refresh

### Test Sign Out:

1. **On dashboard, click "Sign out"**

2. **Expected result:**
   - ✅ Redirect to login page
   - ✅ Cannot access dashboard anymore
   - ✅ Must sign in again

---

## 🔧 Troubleshooting

### Problem: Still Seeing "Signing in..." Stuck

**Solution:**
1. Open browser console (F12)
2. Look for error messages
3. Check if there's a CORS or network error
4. Verify Supabase project URL is correct in `.env.local`
5. Clear browser cache and cookies
6. Restart dev server

### Problem: "Invalid login credentials" Error

**Solution:**
1. Go to Supabase Dashboard → Authentication → Users
2. Check if user exists with that email
3. Verify "Confirmed" column is `true`
4. If not, either:
   - Manually set to confirmed in Supabase
   - Or re-create user with email confirmation disabled

### Problem: Redirecting to localhost in Production

**Solution:**
1. Update Site URL in Supabase to production domain
2. Add production domain to Redirect URLs
3. Redeploy your application
4. Clear browser cookies
5. Try again

---

## 📋 Quick Reference

### Important Supabase Links:

| Purpose | URL |
|---------|-----|
| Dashboard | https://app.supabase.com/project/sergtlrlfuihuvxzjjmg |
| Authentication | https://app.supabase.com/project/sergtlrlfuihuvxzjjmg/auth/users |
| SQL Editor | https://app.supabase.com/project/sergtlrlfuihuvxzjjmg/sql |
| API Settings | https://app.supabase.com/project/sergtlrlfuihuvxzjjmg/settings/api |
| Logs | https://app.supabase.com/project/sergtlrlfuihuvxzjjmg/logs |

### Key Configuration Summary:

| Setting | Value |
|---------|-------|
| Email Confirmation | ❌ **Disabled** (for instant sign-in) |
| Site URL (Dev) | `http://localhost:3000` |
| Site URL (Prod) | Your domain |
| Redirect URLs | `/auth/callback` endpoints |
| Database Schema | Applied from `supabase-schema.sql` |

---

## ✅ Configuration Complete!

Once all steps are done:
- ✅ Fast sign-in (< 2 seconds)
- ✅ No stuck UI
- ✅ No localhost redirect issues
- ✅ Works in both dev and production

**Ready to test!** 🚀
