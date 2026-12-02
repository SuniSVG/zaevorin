'use client';

import { motion, useScroll, useSpring } from 'motion/react';

/** Thin reading-progress bar pinned to the top edge of the viewport. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-blue-600 via-sky-400 to-emerald-400"
      style={{ scaleX }}
    />
  );
}
