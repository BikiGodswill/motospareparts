"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

const holes = Array.from({ length: 24 }, (_, i) => (i * Math.PI) / 12);
const spokes = Array.from({ length: 6 }, (_, i) => i * 60);

// original vector brake disc, used until a hero photo is uploaded in settings
export default function HeroArt() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, reduce ? 0 : 90]);
  return (
    <motion.svg style={{ y }} viewBox="0 0 500 500" aria-hidden="true" className="pointer-events-none absolute -right-28 top-16 w-[34rem] max-w-none opacity-60 lg:right-0 lg:opacity-100">
      <defs>
        <radialGradient id="glow"><stop offset="0" stopColor="#ff2a32" stopOpacity=".5" /><stop offset="1" stopColor="#ff2a32" stopOpacity="0" /></radialGradient>
        <linearGradient id="metal" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#8b8b94" /><stop offset=".5" stopColor="#232328" /><stop offset="1" stopColor="#5c5c66" /></linearGradient>
      </defs>
      <circle cx="250" cy="250" r="250" fill="url(#glow)" />
      <circle cx="250" cy="250" r="180" fill="none" stroke="url(#metal)" strokeWidth="56" />
      {holes.map((a) => <circle key={a} cx={(250 + 180 * Math.cos(a)).toFixed(1)} cy={(250 + 180 * Math.sin(a)).toFixed(1)} r="8" fill="#08080a" />)}
      {spokes.map((r) => <rect key={r} x="236" y="96" width="28" height="100" fill="url(#metal)" transform={`rotate(${r} 250 250)`} />)}
      <circle cx="250" cy="250" r="66" fill="url(#metal)" /><circle cx="250" cy="250" r="26" fill="#08080a" />
      <path d="M365 108a182 182 0 0 1 66 122l-58 6a124 124 0 0 0-44-82z" fill="#c1121f" />
    </motion.svg>
  );
}
