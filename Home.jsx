import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Shirt, Sparkles, ShoppingBag } from "lucide-react";
import NavMenu from "../components/NavMenu.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useWardrobeItems } from "../hooks/useWardrobeItems.js";

const TILES = [
  { to: "/closet", label: "Your Clothes", Icon: Shirt, desc: "Browse & add pieces" },
  { to: "/outfits", label: "Outfits", Icon: Sparkles, desc: "Get an idea instantly" },
  { to: "/shopping-list", label: "Things You Should Buy", Icon: ShoppingBag, desc: "Fill the gaps" },
];

export default function Home() {
  const { user } = useAuth();
  const { items: tops } = useWardrobeItems("top");
  const { items: bottoms } = useWardrobeItems("bottom");
  const { items: shoes } = useWardrobeItems("shoes");
  const { items: accessories } = useWardrobeItems("accessory");
  const total = tops.length + bottoms.length + shoes.length + accessories.length;
  const firstName = user?.displayName?.split(" ")[0] || user?.email?.split("@")[0] || "there";

  return (
    <div style={{ minHeight: "100vh", paddingBottom: 60 }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 20px 4px" }}>
        <div>
          <p style={{ margin: 0, color: "var(--text-muted)", fontSize: 13 }}>Hey {firstName} 👋</p>
          <h1 className="display gradient-text" style={{ fontSize: 26, margin: 0 }}>
            Tagboard
          </h1>
        </div>
        <NavMenu />
      </header>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
        style={{ margin: "20px 20px", padding: 20, background: "var(--gradient)", color: "#fff", border: "none" }}
      >
        <p style={{ margin: 0, fontSize: 13, opacity: 0.85 }}>Wardrobe logged</p>
        <p className="display" style={{ margin: "4px 0 0", fontSize: 34, fontWeight: 700 }}>
          {total} {total === 1 ? "piece" : "pieces"}
        </p>
      </motion.div>

      <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 12 }}>
        {TILES.map(({ to, label, Icon, desc }, i) => (
          <motion.div
            key={to}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 * i }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              to={to}
              className="card"
              style={{ display: "flex", alignItems: "center", gap: 14, padding: 16 }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: "var(--bg)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Icon size={20} color="var(--accent)" />
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: 600, fontSize: 15 }}>{label}</p>
                <p style={{ margin: 0, fontSize: 12.5, color: "var(--text-muted)" }}>{desc}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
