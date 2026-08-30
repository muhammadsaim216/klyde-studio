import React, { ReactNode } from "react";
import { motion, HTMLMotionProps } from "motion/react";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export type AnimationType = 
  | "fade-up" 
  | "fade-down" 
  | "fade-left" 
  | "fade-right" 
  | "scale-up" 
  | "stagger-container" 
  | "stagger-item";

interface ScrollRevealProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: ReactNode;
  variant?: AnimationType;
  delay?: number;
  duration?: number;
  threshold?: number;
  distance?: number;
  once?: boolean;
}

const easeCurve: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function ScrollReveal({
  children,
  variant = "fade-up",
  delay = 0,
  duration = 0.6,
  threshold = 0.1,
  distance = 30,
  once = true,
  className = "",
  ...props
}: ScrollRevealProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const getVariants = () => {
    switch (variant) {
      case "fade-up":
        return {
          hidden: { opacity: 0, y: distance },
          visible: { 
            opacity: 1, 
            y: 0,
            transition: { duration, delay, ease: easeCurve }
          },
        };
      case "fade-down":
        return {
          hidden: { opacity: 0, y: -distance },
          visible: { 
            opacity: 1, 
            y: 0,
            transition: { duration, delay, ease: easeCurve }
          },
        };
      case "fade-left":
        return {
          hidden: { opacity: 0, x: distance },
          visible: { 
            opacity: 1, 
            x: 0,
            transition: { duration, delay, ease: easeCurve }
          },
        };
      case "fade-right":
        return {
          hidden: { opacity: 0, x: -distance },
          visible: { 
            opacity: 1, 
            x: 0,
            transition: { duration, delay, ease: easeCurve }
          },
        };
      case "scale-up":
        return {
          hidden: { opacity: 0, scale: 0.95 },
          visible: { 
            opacity: 1, 
            scale: 1,
            transition: { duration, delay, ease: easeCurve }
          },
        };
      case "stagger-container":
        return {
          hidden: { opacity: 1 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: delay || 0.1,
              delayChildren: 0.05,
            },
          },
        };
      case "stagger-item":
        return {
          hidden: { opacity: 0, y: distance },
          visible: {
            opacity: 1,
            y: 0,
            transition: { duration, ease: easeCurve },
          },
        };
      default:
        return {
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { duration, delay } },
        };
    }
  };

  const isStaggerItem = variant === "stagger-item";

  // Stagger items rely on parent's state, so we don't apply whileInView directly to them
  if (isStaggerItem) {
    return (
      <motion.div
        variants={getVariants()}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: threshold }}
      variants={getVariants()}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}
