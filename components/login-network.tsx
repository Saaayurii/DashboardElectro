"use client";

import { useEffect, useRef } from "react";

type NetworkNode = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  tone: "cyan" | "mint" | "violet";
};

const colors = {
  cyan: "34, 211, 238",
  mint: "74, 222, 128",
  violet: "167, 139, 250",
};

export function LoginNetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: -1000, y: -1000 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const canvasContext = context;
    const canvasElement = canvas;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frameId = 0;
    let nodes: NetworkNode[] = [];
    let width = 0;
    let height = 0;
    let pixelRatio = 1;

    function createNodes() {
      const count = Math.max(24, Math.min(54, Math.round((width * height) / 30000)));
      const tones: NetworkNode["tone"][] = ["cyan", "mint", "violet"];
      nodes = Array.from({ length: count }, (_, index) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        size: 1.4 + Math.random() * 1.8,
        tone: tones[index % tones.length],
      }));
    }

    function resize() {
      const rect = canvasElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvasElement.width = Math.max(1, Math.floor(width * pixelRatio));
      canvasElement.height = Math.max(1, Math.floor(height * pixelRatio));
      canvasContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      createNodes();
    }

    function draw() {
      canvasContext.clearRect(0, 0, width, height);
      canvasContext.fillStyle = "#06111f";
      canvasContext.fillRect(0, 0, width, height);

      canvasContext.strokeStyle = "rgba(148, 163, 184, 0.08)";
      canvasContext.lineWidth = 1;
      for (let x = 0; x < width; x += 56) {
        canvasContext.beginPath();
        canvasContext.moveTo(x, 0);
        canvasContext.lineTo(x, height);
        canvasContext.stroke();
      }
      for (let y = 0; y < height; y += 56) {
        canvasContext.beginPath();
        canvasContext.moveTo(0, y);
        canvasContext.lineTo(width, y);
        canvasContext.stroke();
      }

      for (let index = 0; index < nodes.length; index += 1) {
        const node = nodes[index];
        for (let otherIndex = index + 1; otherIndex < nodes.length; otherIndex += 1) {
          const other = nodes[otherIndex];
          const dx = node.x - other.x;
          const dy = node.y - other.y;
          const distance = Math.hypot(dx, dy);
          const maxDistance = 156;
          if (distance > maxDistance) continue;

          const opacity = (1 - distance / maxDistance) * 0.26;
          canvasContext.strokeStyle = `rgba(${colors[node.tone]}, ${opacity})`;
          canvasContext.lineWidth = 1;
          canvasContext.beginPath();
          canvasContext.moveTo(node.x, node.y);
          canvasContext.lineTo(other.x, other.y);
          canvasContext.stroke();
        }

        const pointerDistance = Math.hypot(node.x - pointerRef.current.x, node.y - pointerRef.current.y);
        if (pointerDistance < 190) {
          canvasContext.strokeStyle = `rgba(${colors[node.tone]}, ${(1 - pointerDistance / 190) * 0.42})`;
          canvasContext.lineWidth = 1.2;
          canvasContext.beginPath();
          canvasContext.moveTo(node.x, node.y);
          canvasContext.lineTo(pointerRef.current.x, pointerRef.current.y);
          canvasContext.stroke();
        }
      }

      nodes.forEach((node) => {
        canvasContext.fillStyle = `rgba(${colors[node.tone]}, 0.95)`;
        canvasContext.shadowBlur = 14;
        canvasContext.shadowColor = `rgba(${colors[node.tone]}, 0.8)`;
        canvasContext.beginPath();
        canvasContext.arc(node.x, node.y, node.size, 0, Math.PI * 2);
        canvasContext.fill();
      });
      canvasContext.shadowBlur = 0;
    }

    function animate() {
      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < -12 || node.x > width + 12) node.vx *= -1;
        if (node.y < -12 || node.y > height + 12) node.vy *= -1;
      });
      draw();
      frameId = window.requestAnimationFrame(animate);
    }

    function updatePointer(event: PointerEvent) {
      const rect = canvasElement.getBoundingClientRect();
      pointerRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }

    resize();
    if (reducedMotion) {
      draw();
    } else {
      animate();
    }

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", updatePointer, { passive: true });
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", updatePointer);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
