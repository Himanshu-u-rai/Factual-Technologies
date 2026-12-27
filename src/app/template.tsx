'use client';

import React from "react";
import { usePathname } from "next/navigation";
import { motion, MotionConfig } from "framer-motion";
import { EASE_ARCHITECTURAL } from "@/components/motion-primitives/reveal";

/**
 * Applies smooth forward transitions across public routes while respecting OS reduced-motion settings.
 * Leaves /admin routes untouched for instant console navigation.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
  }

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        key={pathname}
        initial={{ opacity: 0.88, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: EASE_ARCHITECTURAL }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
