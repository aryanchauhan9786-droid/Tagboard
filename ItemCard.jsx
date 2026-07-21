import React from "react";
import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";

export default function ItemCard({ item, onDelete, index = 0 }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.25, delay: index * 0.03 }}
      whileTap={{ scale: 0.97 }}
      className="card"
      style={{ overflow: "hidden" }}
    >
      <div style={{ aspectRatio: "1 / 1", background: "#fff", overflow: "hidden" }}>
        <img src={item.imageUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} loading="lazy" />
      </div>
      {onDelete && (
        <div style={{ display: "flex", justifyContent: "flex-end", padding: 8 }}>
          <button
            onClick={() => onDelete(item.id)}
            aria-label="Delete item"
            style={{ background: "none", border: "none", padding: 4, color: "var(--text-muted)" }}
          >
            <Trash2 size={15} />
          </button>
        </div>
      )}
    </motion.div>
  );
}
