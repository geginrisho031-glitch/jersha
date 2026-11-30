# Firebase Setup & Deployment Guide (`gegjer-713df`)

Your Firebase Project ID (`gegjer-713df`) and Administrator UID (`N9YBHvaX8WdJFSOF5xYCbMutRhJ2`) are configured in `scripts/firebase-config.js` and `firestore.rules`.

## 1. Web App Configuration
Your Web App config for `gegjer-713df` is already saved in `scripts/firebase-config.js`.
> Never place service account JSON keys or passwords in frontend files.

## 2. Deploy Strict Firestore Security Rules
Publish `firestore.rules` in **Firebase Console -> Firestore Database -> Rules -> Publish**, or install Node.js LTS and run:
```bash
npm install -g firebase-tools
firebase login
firebase use gegjer-713df
firebase deploy --only firestore:rules
```

## 3. Deploy Hosting (Optional)
```bash
firebase deploy --only hosting
```
- Main experience: `/`
- Protected administrator dashboard: `/admin`
