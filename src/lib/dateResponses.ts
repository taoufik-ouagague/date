import {
  collection,
  addDoc,
  getDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
  type DocumentData,
} from 'firebase/firestore';
import { db } from './firebase';

const COLLECTION = 'date_responses';

export type DateResponse = {
  id: string;
  recipient_name: string;
  accepted: boolean;
  when_pref: string | null;
  activity_pref: string | null;
  vibe_pref: string | null;
  created_at: string; // ISO string
};

export type NewDateResponse = {
  recipient_name: string;
  accepted: boolean;
  when_pref: string | null;
  activity_pref: string | null;
  vibe_pref: string | null;
};

function mapDoc(id: string, data: DocumentData): DateResponse {
  const ts = data.created_at as Timestamp | undefined;
  return {
    id,
    recipient_name: data.recipient_name ?? '',
    accepted: !!data.accepted,
    when_pref: data.when_pref ?? null,
    activity_pref: data.activity_pref ?? null,
    vibe_pref: data.vibe_pref ?? null,
    created_at: ts && typeof ts.toDate === 'function' ? ts.toDate().toISOString() : new Date().toISOString(),
  };
}

export async function saveDateResponse(r: NewDateResponse): Promise<string> {
  const ref = await addDoc(collection(db, COLLECTION), {
    ...r,
    created_at: serverTimestamp(),
  });
  return ref.id;
}

export async function getDateResponse(id: string): Promise<DateResponse | null> {
  const snap = await getDoc(doc(db, COLLECTION, id));
  if (!snap.exists()) return null;
  return mapDoc(snap.id, snap.data());
}

export async function listDateResponses(): Promise<DateResponse[]> {
  const q = query(collection(db, COLLECTION), orderBy('created_at', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapDoc(d.id, d.data()));
}

export async function deleteDateResponse(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
