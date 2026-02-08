# Firebase Setup Guide for Pooja Photography

## Overview
Firebase is easier than Supabase! Just 3 simple steps: Create Project → Copy Config → Done. No SQL needed!

## Step 1: Create Firebase Project

1. Go to [https://firebase.google.com](https://firebase.google.com)
2. Click **"Get Started"** or **"Go to Console"**
3. Sign in with your Google account
4. Click **"Create a project"**
5. **Project name**: `pooja-photography` (or anything you like)
6. Click **Continue** → **Continue** → **Create project**
7. Wait ~30 seconds for project creation

## Step 2: Enable Firestore Database

1. Click **"Firestore Database"** from left sidebar (or "Build" > "Firestore Database")
2. Click **"Create database"**
3. **Start in production mode** → **Next**
4. Choose your region (closest to you) → **Enable**
5. Wait for it to be ready

## Step 3: Enable Storage

1. Click **"Storage"** from left sidebar (or "Build" > "Storage")
2. Click **"Get started"**
3. **Start in production mode** → **Next**
4. Choose your region → **Done**
5. Wait for it to be ready

## Step 4: Get Your Config

1. Click **Project Settings** (gear icon at top left)
2. Go to **General** tab
3. Scroll down to **"Your apps"** section
4. Click **"</>"** (Web icon) to add a web app
5. **App nickname**: `pooja-photography-web`
6. Click **"Register app"**
7. You will see a code block like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyB...",
  authDomain: "pooja-photography.firebaseapp.com",
  projectId: "pooja-photography",
  storageBucket: "pooja-photography.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

8. **Copy all these values**
9. Open your `script.js` file
10. **Replace** lines 3-10 with your copied values:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_ACTUAL_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

## Step 5: Update Security Rules (Important!)

### Firestore Rules

1. Go to **Firestore Database** → **Rules** tab
2. **Replace** the rules with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /photos/{photoId} {
      allow read: if true;
      allow create, delete: if true;
    }
    match /categories/{categoryId} {
      allow read: if true;
      allow create, delete: if true;
    }
    match /contacts/{contactId} {
      allow read: if true;
      allow create, delete: if true;
    }
    match /settings/{settingId} {
      allow read: if true;
      allow write: if true;
    }
  }
}
```

3. Click **"Publish"**

### Storage Rules

1. Go to **Storage** → **Rules** tab
2. **Replace** the rules with:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;  // Anyone can view images
      allow write: if true;  // Anyone can upload (for now)
    }
  }
}
```

3. Click **"Publish"**

## That's It!

Your photos will now:
- ✅ Upload to Firebase cloud storage
- ✅ Save metadata in Firestore database
- ✅ Persist after page refresh
- ✅ Be accessible to all visitors
- ✅ Work on GitHub Pages

## Free Tier Limits

- **Storage**: 5GB
- **Firestore**: 1GB data, 50k reads/day, 20k writes/day
- **Bandwidth**: 10GB/month
- **Good for**: Thousands of photos!

## Troubleshooting

### "Permission denied" error
- Check your Firestore rules are published
- Check your Storage rules are published
- Wait 1-2 minutes after publishing rules (they take time to propagate)

### Photos not showing after upload
- Check browser console (F12) for errors
- Verify your config values are correct
- Make sure Storage and Firestore are enabled

### "Firebase is not configured" message
- You haven't replaced `YOUR_API_KEY` with actual values
- Copy ALL 6 values from Firebase console

## Security Note

The current rules allow **anyone** to upload. For production:
1. Add Firebase Authentication
2. Change rules to: `allow create: if request.auth != null;`
3. Only authenticated users can upload

## Deploy to GitHub Pages

1. Push code to GitHub
2. Go to repository Settings → Pages
3. Source: Deploy from a branch
4. Branch: `main` / `root`
5. Save and wait

Your gallery will work everywhere with cloud storage!
