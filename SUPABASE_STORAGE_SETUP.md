# Supabase Storage Setup for Infographics

## Issue
Images in the infographics gallery may not display if the Supabase storage bucket is not properly configured.

## Solution

### Step 1: Create the Storage Bucket

1. Go to your Supabase Dashboard: https://app.supabase.com
2. Select your project (sergtlrlfuihuvxzjjmg)
3. Navigate to **Storage** in the left sidebar
4. Click **"New bucket"**
5. Create a bucket with these settings:
   - **Name**: `infographics`
   - **Public bucket**: ✅ **ENABLED** (important!)
   - **File size limit**: 10 MB (recommended)
   - **Allowed MIME types**: Leave empty (or specify: `image/png, image/jpeg`)

### Step 2: Verify Bucket Permissions

After creating the bucket, verify the permissions:

1. Click on the `infographics` bucket
2. Go to **"Policies"** tab
3. Ensure these policies exist:
   - **SELECT (read)**: Public access (allow anonymous reads)
   - **INSERT**: Authenticated users only
   - **DELETE**: Authenticated users only

If policies don't exist, create them:

```sql
-- Allow public read access
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'infographics');

-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'infographics');
```

### Step 3: Test the Setup

1. Restart your Next.js dev server (if running)
2. Go to `/info` page
3. Generate a new infographic
4. Check the browser console for logs:
   - ✅ Should see: `[API /info] Storage upload successful`
   - ❌ If you see: `Supabase storage bucket not accessible`, repeat steps above

### Current Behavior

The application has been updated to gracefully handle storage issues:

- **If Supabase storage works**: Images are uploaded to Supabase and served from there (faster, more reliable)
- **If Supabase storage fails**: Images fall back to Replicate URLs (temporary, may expire after 24 hours)

### Fallback Mode

If you're seeing Replicate URLs (`replicate.delivery`) instead of Supabase URLs:

1. Check browser console for warnings
2. Verify the bucket was created with exact name: `infographics`
3. Ensure the bucket is marked as **Public**
4. Check that your Supabase credentials in `.env.local` are correct

## Troubleshooting

### Images not loading at all

1. **Check image URL in console**: Look for `[Gallery] Image X:` logs
2. **Verify URL format**:
   - Supabase: `https://sergtlrlfuihuvxzjjmg.supabase.co/storage/v1/object/public/infographics/...`
   - Replicate: `https://replicate.delivery/...`
3. **Check CORS**: Ensure the URL is accessible (try opening in new tab)

### "Failed to load image" error in gallery

1. The URL might be expired (Replicate URLs expire)
2. The bucket might not be public
3. Check browser Network tab for 403/404 errors

### Storage upload fails

1. Verify service role key in `.env.local` is correct
2. Check that the migration was applied: `supabase/migrations/20260214083000_create_infographics_table.sql`
3. Run the migration manually if needed:

```bash
# In your terminal
npx supabase migration up
```

## What Was Fixed

### Code Changes Made:

1. **`app/info/page.tsx`**:
   - Added image loading states and error handling
   - Added `Skeleton` component for loading state
   - Added fallback UI for broken images
   - Added debugging logs to console
   - Proper error boundaries for image display

2. **`app/api/info/route.ts`**:
   - Added resilient storage upload with try-catch
   - Checks if bucket exists before uploading
   - Falls back to Replicate URL if storage fails
   - Better error logging
   - Graceful degradation

3. **Image Display**:
   - Changed from `aspect-video` on `<img>` to container-based aspect ratio
   - Added `loading="lazy"` for better performance
   - Added `onLoad` and `onError` handlers
   - Wrapped in relative container with proper sizing

## Next Steps

1. Create the storage bucket as described above
2. Generate a new infographic to test
3. Verify images are being stored in Supabase (check Storage in dashboard)
4. Old infographics with Replicate URLs will continue to work (if not expired)

## Support

If issues persist:
1. Check the terminal/server logs for detailed error messages
2. Check browser console for client-side errors
3. Verify all environment variables are set correctly
4. Ensure the database migration has been applied
