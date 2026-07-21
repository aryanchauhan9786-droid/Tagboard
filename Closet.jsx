import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Loader2 } from "lucide-react";
import NavMenu from "../components/NavMenu.jsx";
import ItemCard from "../components/ItemCard.jsx";
import { useWardrobeItems } from "../hooks/useWardrobeItems.js";

const CATEGORIES = [
  { id: "top", label: "Tops" },
  { id: "bottom", label: "Bottoms" },
  { id: "shoes", label: "Shoes" },
  { id: "accessory", label: "Accessories" },
];

export default function Closet() {
  const [category, setCategory] = useState("top");
  const { items, loading, addItem, deleteItem } = useWardrobeItems(category);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    setUploading(true);
    setError("");
    try {
      for (const file of files) await addItem(file);
    } catch (err) {
      setError("Upload failed — check your connection and try again.");
    }
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div style={{ minHeight: "100vh", paddingBottom: 100 }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 20px 12px" }}>
        <h1 className="display" style={{ fontSize: 22, margin: 0 }}>
          Your Clothes
        </h1>
        <NavMenu />
      </header>

      <div style={{ display: "flex", gap: 8, padding: "0 20px 16px", overflowX: "auto" }}>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            style={{
              padding: "8px 16px",
              borderRadius: 999,
              border: "1px solid var(--border)",
              background: category === c.id ? "var(--gradient)" : "var(--bg-elevated)",
              color: category === c.id ? "#fff" : "var(--text)",
              fontWeight: 600,
              fontSize: 13,
              whiteSpace: "nowrap",
              transition: "transform 0.15s ease",
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div style={{ padding: "0 20px" }}>
        {loading ? (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="skeleton" style={{ aspectRatio: "1 / 1" }} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-muted)" }}>
            <p style={{ fontSize: 15 }}>No {category === "accessory" ? "accessories" : category + "s"} yet.</p>
            <p style={{ fontSize: 13 }}>Tap the + button to add your first photo.</p>
          </div>
        ) : (
          <motion.div layout style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <AnimatePresence>
              {items.map((item, i) => (
                <ItemCard key={item.id} item={item} index={i} onDelete={() => deleteItem(item)} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
        {error && <p style={{ color: "var(--danger)", fontSize: 13, marginTop: 12 }}>{error}</p>}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        capture="environment"
        style={{ display: "none" }}
        onChange={(e) => handleFiles(e.target.files)}
      />
      <motion.button
        whileTap={{ scale: 0.92 }}
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        className="btn-primary"
        style={{
          position: "fixed",
          bottom: 24,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        {uploading ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
        Add photo
      </motion.button>
    </div>
  );
}
