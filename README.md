# Tagboard

Wardrobe cataloguing + outfit generator, with login, AI-cleaned product photos, and an outfit shopping-gap advisor.

## 1. Install dependencies
```bash
npm install
```

## 2. Create a free Firebase project
1. Go to https://console.firebase.google.com → **Add project** (free "Spark" plan).
2. In the project, click **Build → Authentication → Get started**. Enable **Email/Password** and **Google** sign-in providers.
3. Click **Build → Firestore Database → Create database** (start in production mode, pick any region).
4. Click **Build → Storage → Get started** (default rules are fine for now).
5. Go to **Project settings → General → Your apps → Add app → Web**. Copy the config values.
6. Copy `.env.example` to `.env` and paste those values in.

### Firestore security rules
Paste this into **Firestore → Rules** so users can only read/write their own data:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /wardrobeItems/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.ownerId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.ownerId;
    }
    match /shoppingList/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.ownerId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.ownerId;
    }
  }
}
```

### Storage security rules
Paste this into **Storage → Rules**:
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /wardrobe/{userId}/{fileName} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 3. (Optional) Gemini fallback for photo cleanup
The app removes backgrounds for free, on-device, using `@imgly/background-removal` — no key needed.
If you also want the smarter Gemini fallback: get a free key at https://aistudio.google.com/apikey
and add it as `VITE_GEMINI_API_KEY` in `.env`. Check Google's docs for the current image-capable
model name before relying on this in production — model names change.

## 4. Run it locally
```bash
npm run dev
```
Open the printed local URL on your phone (same wifi network) or in your desktop browser.

## 5. Deploy for free
Easiest option — **Vercel**:
```bash
npm install -g vercel
vercel
```
Add your `.env` values as Environment Variables in the Vercel dashboard, then redeploy.
Netlify and Firebase Hosting also both work with `npm run build` → deploy the `dist/` folder.

## 6. Install it like an app
Open the deployed link on your phone (Safari on iOS, Chrome on Android) → Share/Menu → **Add to Home Screen**.
Add real `icon-192.png` / `icon-512.png` files to `/public` (any square PNG works) so the home screen icon looks right.

## 7. Native App Store / Play Store (optional, next step)
This same code can be wrapped with **Capacitor** to produce real iOS/Android builds if you want store listings —
ask me when you're ready and I'll walk through that conversion.
