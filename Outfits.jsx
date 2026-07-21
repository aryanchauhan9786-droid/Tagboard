import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shuffle, Heart } from "lucide-react";
import NavMenu from "../components/NavMenu.jsx";
import { useWardrobeItems } from "../hooks/useWardrobeItems.js";

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function Outfits() {
  const { items: tops } = useWardrobeItems("top");
  const { items: bottoms } = useWardrobeItems("bottom");
  const { items: shoes } = useWardrobeItems("shoes");
  const { items: accessories } = useWardrobeItems("accessory");
  const [outfit, setOutfit] = useState(null);

  const canGenerate = tops.length && bottoms.length && shoes.length;

  const generate = () => {
    const numAcc = accessories.length ? Math.floor(Math.random() * Math.min(3, accessories.length + 1)) : 0;
    const shuffled = [...accessories].sort(() => Math.random() - 0.5).slice(0, numAcc);
    setOutfit({
      id: Date.now(),
      top: pick(tops),
      bottom: pick(bottoms),
      shoes: pick(shoes),
      accessories: shuffled,
    });
  };

  return (
    <div style={{ minHeight: "100vh", paddingBottom: 60 }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 20px 12px" }}>
        <h1 className="display" style={{ fontSize: 22, margin: 0 }}>
          Outfits
        </h1>
        <NavMenu />
      </header>

      <div style={{ display: "flex", justifyContent: "center", padding: "20px 20px 8px" }}>
        <motion.button
          whileTap={{ scale: 0.94 }}
          onClick={generate}
          disabled={!canGenerate}
          className="btn-primary"
          style={{ display: "flex", alignItems: "center", gap: 8 }}
        >
          <Shuffle size={16} />
          {outfit ? "Shuffle again" : "Generate an outfit"}
        </motion.button>
      </div>

      {!canGenerate && (
        <p style={{ textAlign: "center", color: "var(--text-muted)", fontSize: 13, padding: "0 40px" }}>
          Add at least one top, bottom, and pair of shoes in Your Clothes first.
        </p>
      )}

      <AnimatePresence mode="wait">
        {outfit && (
          <motion.div
            key={outfit.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="card"
            style={{ margin: "12px 20px", padding: 20, display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center" }}
          >
            {[outfit.top, outfit.bottom, outfit.shoes, ...outfit.accessories].map((item, i) => (
              <div key={item.id} style={{ width: 100 }}>
                <div style={{ aspectRatio: "1 / 1", borderRadius: "var(--radius-sm)", overflow: "hidden", background: "#fff" }}>
                  <img src={item.imageUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              </div>
            ))}
            <button className="btn-ghost" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Heart size={14} /> Save this look
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
