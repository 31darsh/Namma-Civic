import { initializeApp } from 'firebase/app'
import { getFirestore, collection, doc, setDoc, 
         getDoc, addDoc, query, where, orderBy, 
         getDocs, serverTimestamp, updateDoc } from 'firebase/firestore'
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "demo-key",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "demo.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "namma-civic-demo",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ""
}

let app, db, auth

try {
  app = initializeApp(firebaseConfig)
  db = getFirestore(app)
  auth = getAuth(app)
} catch(e) {
  console.warn('Firebase init failed — using localStorage fallback:', e.message)
}

export { db, auth }

// ── FIREBASE DATA SERVICE ────────────────────────────────────────
// Falls back to localStorage silently if Firebase is unavailable

export const FirebaseService = {
  
  async saveUserProfile(userId, profile) {
    try {
      if (!db) throw new Error('no db')
      await setDoc(doc(db, 'users', userId), {
        ...profile,
        updatedAt: serverTimestamp()
      }, { merge: true })
    } catch {
      localStorage.setItem(`nc_fb_user_${userId}`, JSON.stringify(profile))
    }
  },

  async getUserProfile(userId) {
    try {
      if (!db) throw new Error('no db')
      const snap = await getDoc(doc(db, 'users', userId))
      return snap.exists() ? snap.data() : null
    } catch {
      return JSON.parse(localStorage.getItem(`nc_fb_user_${userId}`))
    }
  },

  async saveApplication(userId, applicationData) {
    try {
      if (!db) throw new Error('no db')
      const ref = await addDoc(collection(db, 'applications'), {
        userId,
        ...applicationData,
        status: 'draft',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      })
      return ref.id
    } catch {
      const apps = JSON.parse(localStorage.getItem(`nc_applications_${userId}`) || '[]')
      const id = `local_${Date.now()}`
      apps.unshift({ id, userId, ...applicationData, status:'draft', 
                     createdAt: new Date().toISOString() })
      localStorage.setItem(`nc_applications_${userId}`, JSON.stringify(apps))
      return id
    }
  },

  async getUserApplications(userId) {
    try {
      if (!db) throw new Error('no db')
      const q = query(
        collection(db, 'applications'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      )
      const snap = await getDocs(q)
      return snap.docs.map(d => ({ id: d.id, ...d.data() }))
    } catch {
      return JSON.parse(localStorage.getItem(`nc_applications_${userId}`) || '[]')
    }
  },

  async updateApplicationStatus(appId, status, notes) {
    try {
      if (!db) throw new Error('no db')
      await updateDoc(doc(db, 'applications', appId), {
        status, notes, updatedAt: serverTimestamp()
      })
    } catch {
      // Update in localStorage
      const userId = JSON.parse(localStorage.getItem('nc_session'))?.id
      if (!userId) return
      const apps = JSON.parse(localStorage.getItem(`nc_applications_${userId}`) || '[]')
      const updated = apps.map(a => a.id === appId ? {...a, status, notes} : a)
      localStorage.setItem(`nc_applications_${userId}`, JSON.stringify(updated))
    }
  },

  async saveChatMessage(userId, agentKey, message) {
    try {
      if (!db) throw new Error('no db')
      await addDoc(collection(db, 'chats'), {
        userId, agentKey, ...message,
        timestamp: serverTimestamp()
      })
    } catch {
      // localStorage fallback already handled by DataStore
    }
  }
}
