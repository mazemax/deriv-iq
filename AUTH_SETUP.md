# DerivIQ - Authentication Setup Guide

This guide will help you configure Supabase authentication to fix the sign-in issues.

## Issues Fixed

1. ✅ **Stuck UI after sign-in** - Proper authentication flow with loading states
2. ✅ **Localhost redirect issue** - Dynamic origin detection for redirects
3. ✅ **Fast and quick logins** - Optimized authentication with instant redirects

## Supabase Configuration

### 1. Configure Email Confirmation Settings

To enable **instant sign-in** without email confirmation:

1. Go to your Supabase project: https://app.supabase.com/project/sergtlrlfuihuvxzjjmg
2. Navigate to **Authentication** → **Providers** → **Email**
3. **Disable "Confirm email"** option
4. Click **Save**

This allows users to sign in immediately without waiting for email confirmation.

### 2. Configure Redirect URLs

Add the following URLs to your Supabase project to fix redirect issues:

1. Go to **Authentication** → **URL Configuration**
2. Add these **Redirect URLs**:
   - `http://localhost:3000/auth/callback` (for development)
   - `https://yourdomain.com/auth/callback` (replace with your production domain)
   - Any other deployment URLs (Vercel preview URLs, etc.)

### 3. Configure Site URL

1. In **Authentication** → **URL Configuration**
2. Set **Site URL** to:
   - Development: `http://localhost:3000`
   - Production: Your production domain (e.g., `https://deriviq.com`)

## Environment Variables

Your `.env.local` file is already configured with:

```env
NEXT_PUBLIC_SUPABASE_URL=https://sergtlrlfuihuvxzjjmg.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=sb_publishable_...
```

**Note**: Redirect URLs are now dynamically detected, so no hardcoded localhost URLs!

## How It Works

### Fast Sign-In Flow

1. User enters email and password
2. Client-side validation (instant feedback)
3. Supabase authentication (< 1 second)
4. Immediate redirect to dashboard
5. Server-side session verification via middleware

### Key Optimizations

- **No email confirmation** (optional, configurable)
- **Dynamic redirects** (works in dev, staging, and production)
- **Session persistence** via HTTP-only cookies
- **Instant navigation** with Next.js App Router
- **Middleware protection** for authenticated routes

## Testing Authentication

### Test Sign In

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Navigate to http://localhost:3000

3. Click "Sign In" or go to http://localhost:3000/auth/login

4. Use test credentials:
   - Email: `zafar.habib88@gmail.com`
   - Password: Your password

### Test Sign Up

1. Go to http://localhost:3000/auth/sign-up

2. Enter:
   - Full Name
   - Email
   - Password (min 6 characters)

3. If email confirmation is disabled:
   - ✅ Instant sign-up and redirect to dashboard

4. If email confirmation is enabled:
   - ✅ Check email for confirmation link
   - ✅ Click link to activate account

## Authentication Routes

- `/auth/login` - Sign in page
- `/auth/sign-up` - Sign up page
- `/auth/callback` - OAuth callback handler
- `/auth/error` - Authentication error page
- `/auth/sign-out` - Sign out route (POST)
- `/dashboard` - Protected dashboard (requires authentication)

## Protected Routes

The middleware automatically protects these routes:

- `/dashboard/*` - All dashboard pages
- `/api/*` - All API routes

Unauthenticated users are redirected to `/auth/login`

## Troubleshooting

### Issue: "Invalid login credentials"

**Solution**: Check that:
- Email is correct
- Password is correct
- User exists in Supabase Dashboard → Authentication → Users

### Issue: Still redirecting to localhost

**Solution**: 
1. Clear browser cookies
2. Check Supabase redirect URLs include your current domain
3. Restart the dev server

### Issue: Email confirmation not working

**Solution**:
1. Check Supabase Email Templates
2. Verify SMTP settings in Supabase
3. Or disable email confirmation for faster testing

### Issue: Session not persisting

**Solution**:
1. Clear cookies
2. Check middleware.ts is running
3. Verify environment variables are loaded

## Production Deployment

### Vercel Deployment

1. Add environment variables to Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

2. Add your Vercel domain to Supabase Redirect URLs:
   - `https://your-app.vercel.app/auth/callback`

3. Deploy:
   ```bash
   vercel --prod
   ```

### Update Site URL

After deployment, update the Site URL in Supabase:
- Authentication → URL Configuration → Site URL
- Set to your production domain

## Security Best Practices

1. ✅ **Never commit** `.env.local` to git
2. ✅ **Use environment variables** for all secrets
3. ✅ **Enable Row Level Security** (RLS) on Supabase tables
4. ✅ **Implement rate limiting** for auth endpoints
5. ✅ **Use HTTPS** in production

## Next Steps

1. Configure email templates in Supabase
2. Set up user profiles table
3. Implement password reset flow
4. Add social login (Google, GitHub, etc.)
5. Set up MFA (Multi-Factor Authentication)

## Support

For issues, check:
- Supabase logs: https://app.supabase.com/project/sergtlrlfuihuvxzjjmg/logs
- Browser console for errors
- Network tab for failed requests

---

**Authentication is now configured and optimized for fast, secure sign-ins! 🚀**
