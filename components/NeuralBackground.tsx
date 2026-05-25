'use client';

import { useEffect, useRef } from 'react';

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  type: 'document' | 'vector' | 'neuron';
  opacity: number;
  pulsePhase: number;
}

export default function NeuralBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const nodesRef = useRef<Node[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * window.devicePixelRatio;
      canvas.height = height * window.devicePixelRatio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    const initNodes = () => {
      const count = Math.min(Math.floor((width * height) / 14000), 70);
      const nodes: Node[] = [];
      const types: Node['type'][] = ['document', 'vector', 'neuron'];

      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          radius: Math.random() * 2.5 + 2,
          type: types[Math.floor(Math.random() * types.length)],
          opacity: Math.random() * 0.4 + 0.35,
          pulsePhase: Math.random() * Math.PI * 2,
        });
      }
      nodesRef.current = nodes;
    };

    const getColor = (type: Node['type'], opacity: number) => {
      switch (type) {
        case 'document': return `rgba(79, 70, 229, ${opacity})`;
        case 'vector': return `rgba(139, 92, 246, ${opacity})`;
        case 'neuron': return `rgba(37, 99, 235, ${opacity})`;
      }
    };

    const connectionDistance = 170;
    let time = 0;

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      time += 0.005;

      const nodes = nodesRef.current;

      for (const node of nodes) {
        node.x += node.vx;
        node.y += node.vy;

        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;

        node.x = Math.max(0, Math.min(width, node.x));
        node.y = Math.max(0, Math.min(height, node.y));
      }

      // Draw connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < connectionDistance) {
            const alpha = (1 - dist / connectionDistance) * 0.25;
            const pulse = Math.sin(time * 2 + nodes[i].pulsePhase) * 0.5 + 0.5;
            
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${alpha * (0.6 + pulse * 0.4)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();

            // Data flow particles along connections
            if (dist < connectionDistance * 0.7) {
              const t = (time * 2.5 + nodes[i].pulsePhase) % 1;
              const px = nodes[i].x + (nodes[j].x - nodes[i].x) * t;
              const py = nodes[i].y + (nodes[j].y - nodes[i].y) * t;
              ctx.beginPath();
              ctx.arc(px, py, 2, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(139, 92, 246, ${alpha * 2.5})`;
              ctx.fill();
            }
          }
        }
      }

      // Draw nodes
      for (const node of nodes) {
        const pulse = Math.sin(time * 3 + node.pulsePhase) * 0.3 + 0.7;
        const currentOpacity = node.opacity * pulse;
        const currentRadius = node.radius * (0.85 + pulse * 0.3);

        // Outer glow
        ctx.beginPath();
        ctx.arc(node.x, node.y, currentRadius * 4, 0, Math.PI * 2);
        ctx.fillStyle = getColor(node.type, currentOpacity * 0.08);
        ctx.fill();

        // Inner glow
        ctx.beginPath();
        ctx.arc(node.x, node.y, currentRadius * 2, 0, Math.PI * 2);
        ctx.fillStyle = getColor(node.type, currentOpacity * 0.15);
        ctx.fill();

        // Core node
        ctx.beginPath();
        ctx.arc(node.x, node.y, currentRadius, 0, Math.PI * 2);
        ctx.fillStyle = getColor(node.type, currentOpacity);
        ctx.fill();
      }

      // Draw "vector embeddings" flowing — dots moving along paths
      const flowCount = 8;
      for (let i = 0; i < flowCount; i++) {
        const t = ((time * 0.6 + i * 0.125) % 1);
        const startNode = nodes[i % nodes.length];
        const endNode = nodes[(i + 5) % nodes.length];
        if (!startNode || !endNode) continue;
        
        const fx = startNode.x + (endNode.x - startNode.x) * t;
        const fy = startNode.y + (endNode.y - startNode.y) * t;
        
        ctx.beginPath();
        ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56, 189, 248, ${0.6 * (1 - Math.abs(t - 0.5) * 2)})`;
        ctx.fill();

        // Trail
        ctx.beginPath();
        ctx.arc(fx, fy, 5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56, 189, 248, ${0.15 * (1 - Math.abs(t - 0.5) * 2)})`;
        ctx.fill();
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    resize();
    initNodes();
    animate();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      initNodes();
    });
    resizeObserver.observe(canvas.parentElement!);

    return () => {
      cancelAnimationFrame(animationRef.current);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
