# GraduationPass - Netlify Deployment Guide

## Step 1: Initialize Git Repository (if not already done)

```bash
cd "c:\Users\HOME\Desktop\Graduation Ticket\grad-ticket"
git init
git add .
git commit -m "Initial commit - GraduationPass app"
```

## Step 2: Create a GitHub Repository

1. Go to https://github.com/new
2. Create a new repository named `grad-ticket`
3. Do NOT initialize with README, .gitignore, or license (we already have .gitignore)
4. Click "Create repository"

## Step 3: Push to GitHub

Copy the commands shown on GitHub and run them:

```bash
git remote add origin https://github.com/YOUR_USERNAME/grad-ticket.git
git branch -M main
git push -u origin main
```

## Step 4: Deploy to Netlify

### Option A: Connect GitHub to Netlify (Recommended - Auto-Deploy)

1. Go to https://netlify.com and sign up/log in
2. Click "Add new site" → "Import an existing project"
3. Choose "GitHub"
4. Select your `grad-ticket` repository
5. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `build`
6. Click "Deploy site"

**That's it!** Every time you push to GitHub, Netlify will automatically rebuild and deploy your app.

### Option B: Use Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build the app
npm run build

# Deploy
netlify deploy --prod
```

## Environment Variables Setup

⚠️ **IMPORTANT**: Configure Firebase environment variables in Netlify:

1. In Netlify dashboard, go to your site
2. Go to Settings → Environment variables
3. Add your Firebase config:
   - Variable: `REACT_APP_FIREBASE_*` (don't use VITE_)
   - Values: Get from your Firebase project settings

Firebase variables needed (from Firebase console):
- REACT_APP_FIREBASE_API_KEY
- REACT_APP_FIREBASE_AUTH_DOMAIN
- REACT_APP_FIREBASE_PROJECT_ID
- REACT_APP_FIREBASE_STORAGE_BUCKET
- REACT_APP_FIREBASE_MESSAGING_SENDER_ID
- REACT_APP_FIREBASE_APP_ID

## Verify Environment Variables

Make sure your `src/firebase.js` uses environment variables:

```javascript
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};
```

## Firebase Security Rules (Update in Console)

Your Firestore needs proper security rules. Update in Firebase Console:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth.uid == userId;
      allow create: if request.auth.uid == userId;
      allow update: if request.auth.uid == userId;
    }
    
    // Listings collection
    match /listings/{doc=**} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth.uid == resource.data.userId;
    }
    
    // Messages collection
    match /messages/{doc=**} {
      allow read: if true;
      allow create: if request.auth != null;
      allow delete: if request.auth.uid == resource.data.userId;
    }
  }
}
```

## Post-Deployment Checklist

- [ ] Build succeeds on Netlify
- [ ] App loads without errors
- [ ] Can sign up/login with Firebase
- [ ] Can create listings
- [ ] Can send/receive messages
- [ ] Can update profile
- [ ] Logo displays correctly

## Troubleshooting

**Build fails**: Check Netlify logs (Site → Deploy → Logs)
**Firebase errors**: Verify environment variables are set
**Blank page**: Check browser console for errors (F12)
**404 on refresh**: netlify.toml redirects should be working

---

Your netlify.toml has been created and configured! Just follow Steps 1-4 above.
