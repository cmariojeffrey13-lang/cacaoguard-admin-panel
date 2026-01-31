# CacaoGuard Admin Panel (Vite + React + TS)

This is a Vite/React admin dashboard project. It has been prepared to deploy as a **Firebase Hosting** single‑page app (SPA).

## Run locally

1. Install dependencies  
   `npm install`
2. Start dev server  
   `npm run dev`

> If you later add client-side API keys, prefer Vite env vars (`VITE_...`) and never commit secrets.

## Deploy to Firebase Hosting (Firebase Console)

### 1) Create a Firebase project
- In Firebase Console → **Add project**
- (Optional) Add a **Web App** to get your project config (not required for Hosting-only deploy)

### 2) Install Firebase CLI & login
```bash
npm i -g firebase-tools
firebase login
```

### 3) Set your Firebase Project ID
Edit `.firebaserc` and replace `YOUR_FIREBASE_PROJECT_ID` with your real project id (Console → Project settings).

### 4) Build and deploy
```bash
npm install
npm run build
firebase deploy
```

### SPA routing ✅
`firebase.json` includes a rewrite rule so routes like `/dashboard` load `index.html` correctly.

## Notes
- Hosting serves the production build from `dist/`.
- If you want to connect Firestore/Auth later, tell me what features you need and I’ll wire the Firebase Web SDK properly.


## Firebase (Auth + Firestore + Storage) ✅

Este proyecto ya viene conectado para:
- **Authentication** (Email/Password) para login del panel
- **Firestore** (CRUD) para: `workers`, `detections`, `treatments`, `notifications`
- **Storage** para subir imágenes de detecciones

### 1) Crear app web en Firebase Console
Firebase Console → Project settings → Your apps → **Web app** → copia el config.

### 2) Variables de entorno
Crea un archivo `.env` (o usa `.env.local`) con estas variables (ver `.env.example`):

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

### 3) Activar Auth
Authentication → Sign-in method → **Email/Password** → Enable.

### 4) Firestore y Storage
- Firestore Database → Create database (modo test para pruebas rápidas).
- Storage → Get started.

> 🔒 Recomendado: luego cambia reglas a “solo usuarios autenticados”.

**Ejemplo rápido de reglas (DEV):**
Firestore rules:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

Storage rules:
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 5) Correr y desplegar
```bash
npm install
npm run dev
npm run build
firebase deploy
```
