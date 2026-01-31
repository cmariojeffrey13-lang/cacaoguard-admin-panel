import {
  collection,
  doc,
  addDoc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
  getDoc,
  updateDoc,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase";

export type WithId<T> = T & { id: string };

// Generic real-time listener
export function listenCollection<T>(
  path: string,
  opts?: { orderByField?: string; order?: "asc" | "desc" }
) {
  const colRef = collection(db, path);
  const q = opts?.orderByField ? query(colRef, orderBy(opts.orderByField as any, opts.order ?? "desc")) : query(colRef);
  return (cb: (items: WithId<T>[]) => void, onError?: (e: any) => void) =>
    onSnapshot(
      q,
      (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) }))),
      (e) => onError?.(e)
    );
}

export async function upsertDoc<T>(path: string, id: string | null, data: T) {
  if (id) {
    await setDoc(doc(db, path, id), { ...(data as any), updatedAt: serverTimestamp() }, { merge: true });
    return id;
  }
  const res = await addDoc(collection(db, path), { ...(data as any), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return res.id;
}

export async function removeDoc(path: string, id: string) {
  await deleteDoc(doc(db, path, id));
}

export async function uploadImage(file: File, storagePath: string) {
  const r = ref(storage, storagePath);
  await uploadBytes(r, file);
  return await getDownloadURL(r);
}
