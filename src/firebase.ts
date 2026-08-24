import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  setDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  orderBy,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  enableIndexedDbPersistence,
} from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";
import {
  IP_Patent,
  IP_Trademark,
  IP_Copyright,
  UserAccount,
  BillingInvoice,
  DataverseRecordVersion,
} from "./types";
import { initialPatents, initialTrademarks, initialCopyrights } from "./data/initialData";
import { initialVersionHistory } from "./data/initialVersionHistory";

// Initialize Firebase App
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Cloud Firestore with dedicated Database ID from config
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || undefined);

// Track IndexedDB persistence status
export let isPersistenceEnabled = false;

// Enable Offline Persistence with IndexedDB
if (typeof window !== "undefined") {
  try {
    enableIndexedDbPersistence(db)
      .then(() => {
        isPersistenceEnabled = true;
        console.log("[Firebase] IndexedDB offline persistence enabled successfully.");
      })
      .catch((err) => {
        if (err.code === "failed-precondition") {
          console.warn("[Firebase] Multiple tabs open, persistence enabled in first tab only.");
        } else if (err.code === "unimplemented") {
          console.warn("[Firebase] Browser does not support IndexedDB persistence.");
        }
      });
  } catch (e) {
    // Ignore in SSR / container preview
  }
}

/**
 * Real-time Patents Sync & Firestore Seeding
 */
export function subscribeToPatents(
  onUpdate: (patents: IP_Patent[]) => void,
  onError?: (err: Error) => void
) {
  const patentsRef = collection(db, "patents");
  return onSnapshot(
    patentsRef,
    async (snapshot) => {
      if (snapshot.empty) {
        // Seed initial patents to Firestore
        try {
          const batch = writeBatch(db);
          for (const item of initialPatents) {
            const itemDoc = doc(db, "patents", item.id);
            batch.set(itemDoc, item);
          }
          await batch.commit();
          onUpdate(initialPatents);
        } catch (seedErr) {
          console.error("[Firebase] Error seeding patents:", seedErr);
          onUpdate(initialPatents);
        }
      } else {
        const items: IP_Patent[] = [];
        snapshot.forEach((docSnap) => {
          items.push({ ...(docSnap.data() as IP_Patent), id: docSnap.id });
        });
        onUpdate(items);
      }
    },
    (err) => {
      console.error("[Firebase] Error subscribing to patents:", err);
      if (onError) onError(err);
      onUpdate(initialPatents);
    }
  );
}

/**
 * Real-time Trademarks Sync & Firestore Seeding
 */
export function subscribeToTrademarks(
  onUpdate: (trademarks: IP_Trademark[]) => void,
  onError?: (err: Error) => void
) {
  const tmRef = collection(db, "trademarks");
  return onSnapshot(
    tmRef,
    async (snapshot) => {
      if (snapshot.empty) {
        // Seed initial trademarks
        try {
          const batch = writeBatch(db);
          for (const item of initialTrademarks) {
            const itemDoc = doc(db, "trademarks", item.id);
            batch.set(itemDoc, item);
          }
          await batch.commit();
          onUpdate(initialTrademarks);
        } catch (seedErr) {
          console.error("[Firebase] Error seeding trademarks:", seedErr);
          onUpdate(initialTrademarks);
        }
      } else {
        const items: IP_Trademark[] = [];
        snapshot.forEach((docSnap) => {
          items.push({ ...(docSnap.data() as IP_Trademark), id: docSnap.id });
        });
        onUpdate(items);
      }
    },
    (err) => {
      console.error("[Firebase] Error subscribing to trademarks:", err);
      if (onError) onError(err);
      onUpdate(initialTrademarks);
    }
  );
}

/**
 * Real-time Copyrights Sync & Firestore Seeding
 */
export function subscribeToCopyrights(
  onUpdate: (copyrights: IP_Copyright[]) => void,
  onError?: (err: Error) => void
) {
  const crRef = collection(db, "copyrights");
  return onSnapshot(
    crRef,
    async (snapshot) => {
      if (snapshot.empty) {
        // Seed initial copyrights
        try {
          const batch = writeBatch(db);
          for (const item of initialCopyrights) {
            const itemDoc = doc(db, "copyrights", item.id);
            batch.set(itemDoc, item);
          }
          await batch.commit();
          onUpdate(initialCopyrights);
        } catch (seedErr) {
          console.error("[Firebase] Error seeding copyrights:", seedErr);
          onUpdate(initialCopyrights);
        }
      } else {
        const items: IP_Copyright[] = [];
        snapshot.forEach((docSnap) => {
          items.push({ ...(docSnap.data() as IP_Copyright), id: docSnap.id });
        });
        onUpdate(items);
      }
    },
    (err) => {
      console.error("[Firebase] Error subscribing to copyrights:", err);
      if (onError) onError(err);
      onUpdate(initialCopyrights);
    }
  );
}

/**
 * Save / Update Patent in Firestore
 */
export async function savePatentToFirestore(patent: IP_Patent): Promise<void> {
  const patentDoc = doc(db, "patents", patent.id);
  await setDoc(patentDoc, patent, { merge: true });
}

/**
 * Delete Patent in Firestore
 */
export async function deletePatentFromFirestore(patentId: string): Promise<void> {
  const patentDoc = doc(db, "patents", patentId);
  await deleteDoc(patentDoc);
}

/**
 * Save / Update Trademark in Firestore
 */
export async function saveTrademarkToFirestore(trademark: IP_Trademark): Promise<void> {
  const tmDoc = doc(db, "trademarks", trademark.id);
  await setDoc(tmDoc, trademark, { merge: true });
}

/**
 * Delete Trademark in Firestore
 */
export async function deleteTrademarkFromFirestore(trademarkId: string): Promise<void> {
  const tmDoc = doc(db, "trademarks", trademarkId);
  await deleteDoc(tmDoc);
}

/**
 * Save / Update Copyright in Firestore
 */
export async function saveCopyrightToFirestore(copyright: IP_Copyright): Promise<void> {
  const crDoc = doc(db, "copyrights", copyright.id);
  await setDoc(crDoc, copyright, { merge: true });
}

/**
 * Delete Copyright in Firestore
 */
export async function deleteCopyrightFromFirestore(copyrightId: string): Promise<void> {
  const crDoc = doc(db, "copyrights", copyrightId);
  await deleteDoc(crDoc);
}

/**
 * Sync User Account with Firestore
 */
export async function syncUserToFirestore(user: UserAccount): Promise<void> {
  if (!user.email && !user.id) return;
  const userDocId = user.email ? user.email.replace(/[.@#/]/g, "_") : user.id;
  const userRef = doc(db, "users", userDocId);
  await setDoc(userRef, { ...user, updatedAt: new Date().toISOString() }, { merge: true });
}

/**
 * Get User Account from Firestore
 */
export async function getUserFromFirestore(emailOrId: string): Promise<UserAccount | null> {
  const userDocId = emailOrId.replace(/[.@#/]/g, "_");
  const userRef = doc(db, "users", userDocId);
  const snap = await getDoc(userRef);
  if (snap.exists()) {
    return snap.data() as UserAccount;
  }
  return null;
}

/**
 * Firebase Auth Helpers
 */
export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("[Firebase Auth] Google Sign-In Error:", error);
    throw error;
  }
}

export async function signInGuestAnonymously() {
  try {
    const result = await signInAnonymously(auth);
    return result.user;
  } catch (error) {
    console.error("[Firebase Auth] Anonymous Sign-In Error:", error);
    throw error;
  }
}

export async function logOutFirebase() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("[Firebase Auth] Sign Out Error:", error);
    throw error;
  }
}

/**
 * Real-time Audit Trail / Version History Sync & Firestore Seeding
 */
export function subscribeToAuditLogs(
  onUpdate: (logs: DataverseRecordVersion[]) => void,
  onError?: (err: Error) => void
) {
  const logsRef = collection(db, "auditLogs");
  return onSnapshot(
    logsRef,
    async (snapshot) => {
      if (snapshot.empty) {
        // Seed initial version history to Firestore
        try {
          const batch = writeBatch(db);
          for (const item of initialVersionHistory) {
            const itemDoc = doc(db, "auditLogs", item.versionId);
            batch.set(itemDoc, item);
          }
          await batch.commit();
          onUpdate(initialVersionHistory);
        } catch (seedErr) {
          console.error("[Firebase] Error seeding audit logs:", seedErr);
          onUpdate(initialVersionHistory);
        }
      } else {
        const items: DataverseRecordVersion[] = [];
        snapshot.forEach((docSnap) => {
          items.push({ ...(docSnap.data() as DataverseRecordVersion), versionId: docSnap.id });
        });
        // Sort chronologically (newest first)
        items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        onUpdate(items);
      }
    },
    (err) => {
      console.error("[Firebase] Error subscribing to audit logs:", err);
      if (onError) onError(err);
      onUpdate(initialVersionHistory);
    }
  );
}

/**
 * Save Audit Log / Version Entry in Firestore
 */
export async function saveAuditLogToFirestore(auditEntry: DataverseRecordVersion): Promise<void> {
  try {
    const logDoc = doc(db, "auditLogs", auditEntry.versionId);
    await setDoc(logDoc, auditEntry, { merge: true });
  } catch (err) {
    console.error("[Firebase] Error saving audit log to Firestore:", err);
  }
}

/**
 * Check if the browser is currently offline vs online
 */
export function getOfflineStatus(): { isOnline: boolean; isPersistenceSupported: boolean } {
  const isOnline = typeof navigator !== "undefined" ? navigator.onLine : true;
  return {
    isOnline,
    isPersistenceSupported: isPersistenceEnabled || typeof indexedDB !== "undefined",
  };
}

