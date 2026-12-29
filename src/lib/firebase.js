import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: "AIzaSyCXQrLKBOGzgQHCIGC3nl33nLWpS1OfQg4",
  authDomain: "footballfanpage.firebaseapp.com",
  projectId: "footballfanpage",
  storageBucket: "footballfanpage.firebasestorage.app",
  messagingSenderId: "671050787946",
  appId: "1:671050787946:web:03646ac1101f046e09ee13",
  measurementId: "G-90GFRRVSCE"
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
)

let app = null
let auth = null
let db = null
let storage = null

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)
  auth = getAuth(app)
  db = getFirestore(app)
  storage = getStorage(app)
} else if (import.meta.env.DEV) {
  console.warn(
    '[Firebase] Client config is incomplete. Copy frontend/.env.example to frontend/.env and add your Firebase Web App credentials.'
  )
}

export { app, auth, db, storage, firebaseConfig }
