import React, { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "motion/react";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

interface Scroll3DContainerProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number; // 3D rotation intensity multiplier
  id?: string;
  style?: React.CSSProperties;
}

export default function Scroll3DContainer({
  children,
  className = "",
  intensity = 1,
  ...props
}: Scroll3DContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  // Monitor scroll position of the container relative to viewport
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Calculate smooth spring-dampened transitions to avoid layout stutters
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 25,
    restDelta: 0.001,
  });

  // 1. Perspective Rotation: Tilt forward on enter, flat at center, tilt backward on exit
  const rotateX = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    [12 * intensity, 0, -12 * intensity]
  );

  // 2. Depth Offset: Recede in 3D space at screen boundaries
  const translateZ = useTransform(
    smoothProgress,
    [0, 0.25, 0.5, 0.75, 1],
    [-80 * intensity, -20 * intensity, 0, -20 * intensity, -80 * intensity]
  );

  // 3. Subtle scaling to enrich the optical depth illusion
  const scale = useTransform(
    smoothProgress,
    [0, 0.15, 0.5, 0.85, 1],
    [0.93, 0.98, 1, 0.98, 0.93]
  );

  // 4. Soft opacity fade at boundaries for visual elegance
  const opacity = useTransform(
    smoothProgress,
    [0, 0.12, 0.5, 0.88, 1],
    [0.1, 0.9, 1, 0.9, 0.1]
  );

  if (prefersReducedMotion) {
    return <div className={className} {...props}>{children}</div>;
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-visible ${className}`}
      style={{
        perspective: "1200px",
        transformStyle: "preserve-3d",
      }}
      {...props}
    >
      <motion.div
        style={{
          rotateX,
          translateZ,
          scale,
          opacity,
          transformStyle: "preserve-3d",
        }}
        className="w-full h-full origin-center"
      >
        {children}
      </motion.div>
    </div>
  );
}
