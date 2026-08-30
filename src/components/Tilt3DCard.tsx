import React, { useRef, useState, MouseEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number; // Maximum rotation in degrees
  perspective?: number; // Perspective distance in pixels
  scaleOnHover?: number; // Scale factor on hover
}

export default function Tilt3DCard({
  children,
  className = "",
  maxTilt = 8,
  perspective = 1000,
  scaleOnHover = 1.02,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  // Motion values for X/Y rotation
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Smooth springs to dampen the tilt action
  const rotateX = useSpring(x, { stiffness: 120, damping: 20 });
  const rotateY = useSpring(y, { stiffness: 120, damping: 20 });

  // Spring for scaling the card
  const scaleValue = useMotionValue(1);
  const scale = useSpring(scaleValue, { stiffness: 120, damping: 20 });

  // Specs for specular glare
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    // Relative mouse coordinates from -0.5 to 0.5
    const relativeX = (e.clientX - rect.left) / width - 0.5;
    const relativeY = (e.clientY - rect.top) / height - 0.5;

    // Calculate rotation angles
    // Y-mouse movement rotates around X-axis, X-mouse movement rotates around Y-axis
    x.set(-relativeY * maxTilt);
    y.set(relativeX * maxTilt);

    // Update specular glare percentage
    const glareX = ((e.clientX - rect.left) / width) * 100;
    const glareY = ((e.clientY - rect.top) / height) * 100;
    setGlarePos({ x: glareX, y: glareY });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    scaleValue.set(scaleOnHover);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    scaleValue.set(1);
    x.set(0);
    y.set(0);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative ${className}`}
      style={{ perspective: `${perspective}px`, transformStyle: "preserve-3d" }}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          scale,
          transformStyle: "preserve-3d",
        }}
        className="w-full h-full relative"
      >
        {/* Dynamic Specular Glare Reflection Overlay */}
        <div
          className="absolute inset-0 rounded-inherit pointer-events-none z-30 transition-opacity duration-300 rounded-[inherit]"
          style={{
            opacity: isHovered ? 0.15 : 0,
            background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,0.8) 0%, transparent 60%)`,
            mixBlendMode: "overlay",
          }}
        />

        {/* Ambient Back Glow Shadow */}
        <div
          className="absolute -inset-1 rounded-[inherit] bg-accent/20 blur-xl opacity-0 transition-opacity duration-500 pointer-events-none z-0"
          style={{
            opacity: isHovered ? 0.35 : 0,
            transform: "translateZ(-10px)",
          }}
        />

        {/* Core content slot */}
        <div className="relative z-10 w-full h-full" style={{ transform: "translateZ(15px)", transformStyle: "preserve-3d" }}>
          {children}
        </div>
      </motion.div>
    </div>
  );
}
