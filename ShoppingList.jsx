import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Check, Trash2, Sparkles } from "lucide-react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { useEffect } from "react";
import NavMenu from "../components/NavMenu.jsx";
import { db } from "../firebase.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useWardrobeItems } from "../hooks/useWardrobeItems.js";

function useSuggestions() {
  const { items: tops } = useWardrobeItems("top");
  const { items: bottoms } = useWardrobeItems("bottom");
  const { items: shoes } = useWardrobeItems("shoes");
  const { items: accessories } = useWardrobeItems("accessory");

  const suggestions = [];
  if (tops.length && !bottoms.length) suggestions.push("You've got tops but no bottoms — add a few pants or jeans.");
  if (bottoms.length && !tops.length) suggestions.push("Plenty of bottoms, but no tops yet.");
  if ((tops.length || bottoms.length) && !shoes.length) suggestions.push("No shoes logged — even one pair unlocks outfit generation.");
  if (!accessories.length && (tops.length || bottoms.length)) suggestions.push("A watch, chain, or ring can elevate almost any outfit — worth adding one.");
  if (tops.length >= 3 && bottoms.length === 1) suggestions.push("You have several tops but only one bottom — that's your biggest bottleneck for new combos.");
  return suggestions;
}

export default function ShoppingList() {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [text, setText] = useState("");
  const suggestions = useSuggestions();

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "shoppingList"), where("ownerId", "==", user.uid));
    const unsub = onSnapshot(q, (snap) => {
      const next = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      next.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setWishlist(next);
    });
    return unsub;
  }, [user]);

  const addWish = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await addDoc(collection(db, "shoppingList"), {
      ownerId: user.uid,
      label: text.trim(),
      done: false,
      createdAt: serverTimestamp(),
    });
    setText("");
  };

  const toggleDone = (item) => updateDoc(doc(db, "shoppingList", item.id), { done: !item.done });
  const removeWish = (item) => deleteDoc(doc(db, "shoppingList", item.id));

  return (
    <div style={{ minHeight: "100vh", paddingBottom: 60 }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 20px 12px" }}>
        <h1 className="display" style={{ fontSize: 22, margin: 0 }}>
          Things You Should Buy
        </h1>
        <NavMenu />
      </header>

      {suggestions.length > 0 && (
        <div style={{ padding: "0 20px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
          {suggestions.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card"
              style={{ padding: 14, display: "flex", gap: 10, alignItems: "flex-start" }}
            >
              <Sparkles size={16} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
              <span style={{ fontSize: 13.5 }}>{s}</span>
            </motion.div>
          ))}
        </div>
      )}

      <form onSubmit={addWish} style={{ display: "flex", gap: 8, padding: "0 20px 16px" }}>
        <input
          className="input"
          placeholder="Add something to your wishlist…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn-primary" type="submit" style={{ padding: "0 16px" }}>
          <Plus size={18} />
        </button>
      </form>

      <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 8 }}>
        <AnimatePresence>
          {wishlist.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="card"
              style={{ display: "flex", alignItems: "center", gap: 10, padding: 12 }}
            >
              <button
                onClick={() => toggleDone(item)}
                aria-label="Toggle done"
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  border: `1.5px solid ${item.done ? "var(--success)" : "var(--border)"}`,
                  background: item.done ? "var(--success)" : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {item.done && <Check size={13} color="#fff" />}
              </button>
              <span
                style={{
                  flex: 1,
                  fontSize: 14,
                  textDecoration: item.done ? "line-through" : "none",
                  color: item.done ? "var(--text-muted)" : "var(--text)",
                }}
              >
                {item.label}
              </span>
              <button onClick={() => removeWish(item)} aria-label="Remove" style={{ background: "none", border: "none", color: "var(--text-muted)" }}>
                <Trash2 size={15} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        {wishlist.length === 0 && (
          <p style={{ textAlign: "center", color: "var(--text-muted)", fontSize: 13, marginTop: 20 }}>
            Nothing on your wishlist yet.
          </p>
        )}
      </div>
    </div>
  );
}
