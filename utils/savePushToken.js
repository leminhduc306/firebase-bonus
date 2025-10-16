import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getFirebaseDb } from '../firebaseConfig';

export async function saveUserPushToken({ uid, expoPushToken }) {
  if (!uid || !expoPushToken) return;
  const ref = doc(getFirebaseDb(), 'users', uid);
  await setDoc(
    ref,
    {
      uid,
      expoPushToken,
      pushTokenUpdatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

