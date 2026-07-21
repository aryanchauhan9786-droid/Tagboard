import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { Home, Shirt, Sparkles, ShoppingBag, Sun, Moon, LogOut } from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const LINKS = [
  { to: "/", label: "Home", Icon: Home },
  { to: "/closet", label: "Your Clothes", Icon: Shirt },
  { to: "/outfits", label: "Outfits", Icon: Sparkles },
  { to: "/shopping-list", label: "Things You Should Buy", Icon: ShoppingBag },
];

export default function NavMenu() {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { logOut } = useAuth();
  const location = useLocation();

  return (
    <>
      {/* Trigger: animated dot-and-line icon */}
      <button
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
        style={{
          width: 44,
          height: 44,
          borderRadius: "50%",
          border: "1px solid var(--border)",
          background: "var(--bg-elevated)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          zIndex: 60,
        }}
      >
        <motion.span
          animate={{ rotate: open ? 45 : 0, width: open ? 18 : 14 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          style={{ position: "absolute", height: 2, background: "var(--text)", borderRadius: 2, top: 16 }}
        />
        <motion.span
          animate={{ opacity: open ? 0 : 1 }}
          transition={{ duration: 0.15 }}
          style={{ position: "absolute", width: 3, height: 3, borderRadius: "50%", background: "var(--text)", top: 21.5, left: 15 }}
        />
        <motion.span
          animate={{ opacity: open ? 0 : 1 }}
          transition={{ duration: 0.15 }}
          style={{ position: "absolute", width: 3, height: 3, borderRadius: "50%", background: "var(--text)", top: 21.5, left: 21 }}
        />
        <motion.span
          animate={{ opacity: open ? 0 : 1 }}
          transition={{ duration: 0.15 }}
          style={{ position: "absolute", width: 3, height: 3, borderRadius: "50%", background: "var(--text)", top: 21.5, left: 27 }}
        />
        <motion.span
          animate={{ rotate: open ? -45 : 0, width: open ? 18 : 14 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          style={{ position: "absolute", height: 2, background: "var(--text)", borderRadius: 2, top: 27 }}
        />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              style={{ position: "fixed", inset: 0, background: "rgba(15,11,31,0.45)", zIndex: 50, backdropFilter: "blur(2px)" }}
            />
            <motion.nav
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 32 }}
              style={{
                position: "fixed",
                top: 0,
                right: 0,
                bottom: 0,
                width: "78%",
                maxWidth: 320,
                background: "var(--bg-elevated)",
                zIndex: 55,
                padding: "80px 24px 24px",
                display: "flex",
                flexDirection: "column",
                gap: 6,
                boxShadow: "var(--shadow-lg)",
              }}
            >
              {LINKS.map(({ to, label, Icon }, i) => {
                const active = location.pathname === to;
                return (
                  <motion.div
                    key={to}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i, duration: 0.25 }}
                  >
                    <Link
                      to={to}
                      onClick={() => setOpen(false)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 14,
                        padding: "14px 16px",
                        borderRadius: "var(--radius-sm)",
                        background: active ? "var(--gradient)" : "transparent",
                        color: active ? "#fff" : "var(--text)",
                        fontWeight: 600,
                        fontSize: 16,
                      }}
                    >
                      <Icon size={20} />
                      {label}
                    </Link>
                  </motion.div>
                );
              })}

              <div style={{ flex: 1 }} />

              <button
                onClick={toggleTheme}
                className="btn-ghost"
                style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center" }}
              >
                {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                {theme === "dark" ? "Light mode" : "Dark mode"}
              </button>
              <button
                onClick={logOut}
                className="btn-ghost"
                style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", color: "var(--danger)" }}
              >
                <LogOut size={16} />
                Log out
              </button>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
