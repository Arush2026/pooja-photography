# Supabase Setup Guide for Pooja Photography

## Overview
This guide walks you through setting up Supabase to store photos permanently in the cloud so they survive GitHub Pages deployment and are accessible to all visitors.

## Step 1: Create Supabase Account

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up with GitHub or email
4. Create a new organization (name it anything)
5. Click "New Project"
   - **Name**: `pooja-photography`
   - **Database Password**: Create a strong password (save it!)
   - **Region**: Choose closest to your location
6. Wait ~2 minutes for the database to be created

## Step 2: Get API Credentials

1. In your Supabase dashboard, click **Project Settings** (gear icon)
2. Go to **API** section
3. Copy these values:
   - **Project URL**: `https://xxxx.supabase.co` 
   - **anon/public key**: Starts with `eyJhbG...`
4. Open `script.js` in your project
5. Replace lines 3-4 with your credentials:
   ```javascript
   const SUPABASE_URL = 'https://your-actual-project-id.supabase.co';
   const SUPABASE_ANON_KEY = 'your-actual-anon-key';
   ```

## Step 3: Create Database Table

1. In Supabase dashboard, click **Table Editor** (left sidebar)
2. Click **Create a new table**
3. **Name**: `photos`
4. Enable **RLS (Row Level Security)**
5. Add these columns:

| Column Name | Type | Default | Primary |
|-------------|------|---------|---------|
| id | uuid | `gen_random_uuid()` | ✅ Yes |
| title | text | - | No |
| category | text | - | No |
| url | text | - | No |
| storage_path | text | - | No |
| created_at | timestamptz | `now()` | No |

6. Click **Save**

Or use SQL Editor with this query:

```sql
CREATE TABLE photos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    url TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;

-- Allow anonymous access (for public gallery)
CREATE POLICY "Allow anonymous read access" ON photos
    FOR SELECT TO anon USING (true);

CREATE POLICY "Allow anonymous insert" ON photos
    FOR INSERT TO anon WITH CHECK (true);
```

## Step 4: Create Storage Bucket

1. Click **Storage** (left sidebar)
2. Click **New bucket**
3. **Name**: `photos`
4. Toggle **Public bucket** to ON (so images are publicly accessible)
5. Click **Save**

### Set Bucket Permissions:

1. Click on `photos` bucket
2. Go to **Policies** tab
3. Click **New policy** under "Other policies under storage.objects"
4. Create these policies:

**SELECT Policy** (for viewing images):
```
Name: Allow public viewing
Allowed operation: SELECT
Target roles: anon, authenticated
Policy definition: true
```

**INSERT Policy** (for uploading):
```
Name: Allow public uploads
Allowed operation: INSERT
Target roles: anon, authenticated
Policy definition: true
```

Or use SQL:

```sql
-- Allow public access to bucket
CREATE POLICY "Allow public access"
ON storage.objects FOR ALL
USING (bucket_id = 'photos');
```

## Step 5: Update Your Code

Your `script.js` is already configured. Just update the credentials at the top:

```javascript
const SUPABASE_URL = 'https://abcdefghijklmnop.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIs...';
```

## Step 6: Deploy to GitHub Pages

1. Push your code to GitHub
2. Go to repository Settings > Pages
3. Source: Deploy from a branch
4. Branch: `main` / `root`
5. Save and wait for deployment

Your photos will now be stored in Supabase cloud and accessible to all visitors!

## Free Tier Limits

- **Database**: 500MB
- **Storage**: 1GB
- **Bandwidth**: 2GB/month
- **Good for**: ~1000-2000 photos depending on size

## Troubleshooting

### "Error: Bucket not found"
- Make sure you created the bucket named exactly `photos`
- Check bucket is public

### "Error: Permission denied"
- Check RLS policies are created correctly
- Verify bucket policies allow SELECT and INSERT

### Photos not showing after upload
- Check browser console (F12) for errors
- Verify your API credentials are correct
- Ensure CORS is enabled (default in Supabase)

### CORS errors
Add this to your bucket CORS settings:
```json
[{
  "origin": "*",
  "method": ["GET", "POST"],
  "header": ["*"]
}]
```

## Security Note

The current setup allows **anyone** to upload photos. For production:
1. Add authentication (Supabase Auth)
2. Change policies to only allow authenticated users to insert
3. Add admin approval workflow

## Next Steps

- Add photo deletion feature
- Implement photo categories as a separate table
- Add user authentication for admin-only uploads
- Add image optimization/compression
