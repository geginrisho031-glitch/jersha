# Jersha's Romantic Birthday Website

A mobile-first interactive pink birthday experience built for Jersha with HTML, CSS, JavaScript, Canvas/SVG animations, page-specific background music, and Firebase (`gegjer-713df`) integration.

## Features

- **Cinematic Scenes:** Opening 3D gift envelope -> pink & white flower-bloom transition -> interactive bow-and-arrow heart game -> birthday reveal -> animated blooming heart tree -> 3D interactive birthday cake with candle blow-out -> interactive reasons cards -> flower garden -> personalized letter -> Make-a-Wish (Firestore) -> birthday countdown (`January 4, 2027`, `Asia/Kolkata`) with couple oval photo + hanging chain gallery -> final celebration & replay.
- **Page-Specific Music:**
  - `./romantic.mp3` plays continuously across normal pages without restarting between transitions.
  - `./Happy-Birthday-My-SnapYT.App.mp3` plays from the beginning exclusively on the birthday cake scene (`#cake`), then pauses immediately when leaving so `./romantic.mp3` resumes without overlapping.
  - Respects browser autoplay restrictions with first-interaction unlock and a compact floating toggle control (`#bgMusicControlBtn`).
- **Firebase & Protected Admin Dashboard (`/admin/`):**
  - Anonymous visitor wish submission (`birthday_wish_messages`) and "One Last Hug" click tracking (`hug_button_clicks`).
  - Admin dashboard at `/admin/` secured by Firebase Authentication (`ADMIN_UID`) and `firestore.rules`, displaying live wishes, wish deletion, Hug Button Activity counter/history, individual click delete, and Clear All Clicks.

## Project Structure

```text
├── index.html                        # Standalone homepage experience
├── admin.html                        # Redirect fallback to /admin/
├── admin/
│   └── index.html                    # Protected Firebase admin dashboard
├── styles/                           # Modular & admin CSS stylesheets
├── scripts/                          # App logic, i18n, Firebase Auth & Firestore services
├── image 3/                          # Couple oval & hanging gallery portraits
├── romantic.mp3                      # Background romantic music
├── Happy-Birthday-My-SnapYT.App.mp3  # Birthday cake scene music
├── firestore.rules                   # Strict Firestore security rules
├── firebase.json                     # Firebase project configuration
├── vercel.json                       # Vercel static routing & admin headers
└── README.md
```

## Run Locally

Because the site uses ES modules (`scripts/*.js`) and audio assets, serve it over HTTP rather than opening `file://` directly:

```bash
python -m http.server 8080
```

Then open:
- Main birthday site: `http://localhost:8080/`
- Admin dashboard: `http://localhost:8080/admin/`

## Firebase Setup (`gegjer-713df`)

1. Publish `firestore.rules` in **Firebase Console -> Firestore Database -> Rules -> Publish** (or run `firebase deploy --only firestore:rules`).
2. Ensure **Anonymous** and **Email/Password** sign-in providers are enabled in **Firebase Console -> Authentication -> Sign-in method**.
3. After deploying to Vercel, add your live Vercel domain (e.g., `your-app.vercel.app`) under **Firebase Console -> Authentication -> Settings -> Authorized domains**.

## Deploy to Vercel

This project is a pure static site (`index.html`, `admin/index.html`, static CSS/JS/media assets):

1. Push the repository to GitHub (`main` branch).
2. In Vercel, click **Add New... -> Project** and import your GitHub repository.
3. Keep Framework Preset as **Other** (no build command needed; output directory is `.`).
4. Click **Deploy**.

