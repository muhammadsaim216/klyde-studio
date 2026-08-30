import { useEffect, useRef } from "react";

interface Point3D {
  x: number;
  y: number;
  z: number;
  baseX: number;
  baseY: number;
  baseZ: number;
  size: number;
  color: string;
}

export default function Interactive3DSpace() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Number of 3D nodes/particles
    const nodeCount = 55;
    const nodes: Point3D[] = [];
    const focalLength = 300; // Camera distance perspective projection

    // Initialize random 3D points
    for (let i = 0; i < nodeCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      // Spawn within a sphere
      const radius = 150 + Math.random() * 250;

      const baseX = radius * Math.sin(phi) * Math.cos(theta);
      const baseY = radius * Math.sin(phi) * Math.sin(theta);
      const baseZ = radius * Math.cos(phi);

      nodes.push({
        x: baseX,
        y: baseY,
        z: baseZ,
        baseX,
        baseY,
        baseZ,
        size: 1.5 + Math.random() * 2,
        color: i % 3 === 0 ? "rgba(0, 122, 255, " : "rgba(255, 255, 255, ",
      });
    }

    // Dynamic rotation angles
    let angleX = 0.002;
    let angleY = 0.002;
    let targetAngleX = 0.002;
    let targetAngleY = 0.002;

    // Track mouse coordinates for interactive tilting
    const mouse = { x: 0, y: 0 };
    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX - window.innerWidth / 2) * 0.00003;
      mouse.y = (e.clientY - window.innerHeight / 2) * 0.00003;
      targetAngleX = 0.002 + mouse.y;
      targetAngleY = 0.002 + mouse.x;
    };

    window.addEventListener("mousemove", handleMouseMove);

    // Resize canvas to cover screen
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Track scroll velocity to accelerate the 3D space
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    const render = () => {
      if (!ctx || !canvas) return;

      // Subtle feedback on scroll
      const currentScrollY = window.scrollY;
      const deltaScroll = Math.abs(currentScrollY - lastScrollY);
      scrollVelocity += (deltaScroll * 0.035 - scrollVelocity) * 0.1;
      lastScrollY = currentScrollY;

      // Fade out scroll velocity gently
      scrollVelocity *= 0.95;

      ctx.clearRect(0, 0, width, height);

      // Smoothly interpolate rotation toward target mouse-influenced angles
      angleX += (targetAngleX - angleX) * 0.05;
      angleY += (targetAngleY - angleY) * 0.05;

      // Scale speed dynamically based on scroll velocity (hyperspace visual effect)
      const currentAngleX = angleX * (1 + scrollVelocity * 0.8);
      const currentAngleY = angleY * (1 + scrollVelocity * 0.8);

      const radX = currentAngleX;
      const radY = currentAngleY;

      const cosX = Math.cos(radX);
      const sinX = Math.sin(radX);
      const cosY = Math.cos(radY);
      const sinY = Math.sin(radY);

      // Store projected 2D coordinates for drawing links
      const projectedNodes: { x: number; y: number; z: number; opacity: number; color: string }[] = [];

      nodes.forEach((node) => {
        // Rotate around X axis
        let y1 = node.baseX * sinX + node.baseY * cosX;
        let z1 = node.baseX * cosX - node.baseY * sinX;

        // Rotate around Y axis
        let x2 = node.baseZ * sinY + z1 * cosY;
        let z2 = node.baseZ * cosY - z1 * sinY;

        // Keep updating bases so the sphere perpetually orbits
        node.baseX = x2;
        node.baseY = y1;
        node.baseZ = z2;

        // Dynamic camera zoom/recede based on scroll speed
        const zOffset = 500; // Shift the 3D sphere forward to guarantee positive depth
        const currentFocal = focalLength + scrollVelocity * 1.5;
        const denom = currentFocal + z2 + zOffset;
        const perspectiveScale = denom > 50 ? currentFocal / denom : 0.1;

        // Project to 2D center coordinate with safe perspective scale
        const screenX = width / 2 + x2 * perspectiveScale;
        const screenY = height / 2 + y1 * perspectiveScale;

        // Alpha based on depth (z2 is distance)
        const maxDist = 550;
        const opacityVal = Math.max(0, Math.min(1, (maxDist - z2) / maxDist));

        projectedNodes.push({
          x: screenX,
          y: screenY,
          z: z2,
          opacity: opacityVal,
          color: node.color,
        });

        // Draw node with safe positive radius
        const nodeRadius = Math.max(0.1, node.size * perspectiveScale);
        ctx.beginPath();
        ctx.arc(screenX, screenY, nodeRadius, 0, Math.PI * 2);
        ctx.fillStyle = `${node.color}${opacityVal * 0.65})`;
        ctx.shadowBlur = node.size * 3;
        ctx.shadowColor = "rgba(0, 122, 255, 0.5)";
        ctx.fill();
        ctx.shadowBlur = 0; // Reset shadow for line drawings
      });

      // Draw premium 3D connections (high-tech wireframe network)
      const maxLinkDist = 135;
      for (let i = 0; i < projectedNodes.length; i++) {
        for (let j = i + 1; j < projectedNodes.length; j++) {
          const n1 = projectedNodes[i];
          const n2 = projectedNodes[j];

          const dx = n1.x - n2.x;
          const dy = n1.y - n2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxLinkDist) {
            const linkAlpha = (1 - dist / maxLinkDist) * n1.opacity * n2.opacity * 0.15;
            ctx.beginPath();
            ctx.moveTo(n1.x, n1.y);
            ctx.lineTo(n2.x, n2.y);
            // Blend line colors matching nodes
            const gradient = ctx.createLinearGradient(n1.x, n1.y, n2.x, n2.y);
            gradient.addColorStop(0, `rgba(0, 122, 255, ${linkAlpha})`);
            gradient.addColorStop(1, `rgba(255, 255, 255, ${linkAlpha * 0.3})`);
            ctx.strokeStyle = gradient;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none select-none z-1 opacity-40"
    />
  );
}
