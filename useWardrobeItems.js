import { useEffect, useState, useCallback } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { db, storage } from "../firebase.js";
import { useAuth } from "../context/AuthContext.jsx";
import { toProductShot } from "../services/imageProcessing.js";

const COLLECTION = "wardrobeItems";

export function useWardrobeItems(category) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, COLLECTION),
      where("ownerId", "==", user.uid),
      where("category", "==", category)
    );
    const unsubscribe = onSnapshot(q, (snap) => {
      const next = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      next.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setItems(next);
      setLoading(false);
    });
    return unsubscribe;
  }, [user, category]);

  const addItem = useCallback(
    async (file) => {
      if (!user) return;
      const { blob } = await toProductShot(file);
      const path = `wardrobe/${user.uid}/${Date.now()}-${crypto.randomUUID()}.jpg`;
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, blob, { contentType: "image/jpeg" });
      const imageUrl = await getDownloadURL(storageRef);

      await addDoc(collection(db, COLLECTION), {
        ownerId: user.uid,
        category,
        imageUrl,
        storagePath: path,
        createdAt: serverTimestamp(),
      });
    },
    [user, category]
  );

  const deleteItem = useCallback(async (item) => {
    await deleteDoc(doc(db, COLLECTION, item.id));
    if (item.storagePath) {
      try {
        await deleteObject(ref(storage, item.storagePath));
      } catch {
        // Non-fatal: doc is gone even if the file cleanup fails.
      }
    }
  }, []);

  return { items, loading, addItem, deleteItem };
}
