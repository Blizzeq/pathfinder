"use client";

import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export const AnimatedBackground = () => {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isDark = theme === "dark";

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Base background color that changes with theme */}
      <motion.div
        className="absolute inset-0"
        animate={{
          backgroundColor: isDark ? "#0a0a0a" : "#f8fafc",
        }}
        transition={{ duration: 0.5 }}
      />

      {/* Gradient background */}
      <motion.div
        className="absolute inset-0"
        animate={{
          background: isDark
            ? "radial-gradient(circle at 20% 50%, rgba(34, 197, 94, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(16, 185, 129, 0.15) 0%, transparent 50%)"
            : "radial-gradient(circle at 20% 50%, rgba(34, 197, 94, 0.2) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(16, 185, 129, 0.2) 0%, transparent 50%)",
        }}
        transition={{ duration: 0.5 }}
      />

      {/* Animated orbs */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full blur-3xl"
        animate={{
          x: [0, 100, 0],
          y: [0, 50, 0],
          scale: [1, 1.2, 1],
          opacity: isDark ? 0.3 : 0.3,
          background: isDark
            ? "radial-gradient(circle, rgba(34, 197, 94, 0.5) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(34, 197, 94, 0.4) 0%, transparent 70%)",
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <motion.div
        className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full blur-3xl"
        animate={{
          x: [0, -100, 0],
          y: [0, -50, 0],
          scale: [1, 1.3, 1],
          opacity: isDark ? 0.3 : 0.3,
          background: isDark
            ? "radial-gradient(circle, rgba(16, 185, 129, 0.5) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(16, 185, 129, 0.4) 0%, transparent 70%)",
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Grid pattern */}
      <motion.div
        className="absolute inset-0"
        animate={{
          opacity: isDark ? 0.04 : 0.08,
        }}
        transition={{ duration: 0.5 }}
        style={{
          backgroundImage: `linear-gradient(${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.15)"} 1px, transparent 1px), linear-gradient(90deg, ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.15)"} 1px, transparent 1px)`,
          backgroundSize: "50px 50px",
        }}
      />
    </div>
  );
};
