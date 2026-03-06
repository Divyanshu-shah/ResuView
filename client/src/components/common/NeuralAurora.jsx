import { useEffect, useRef, useCallback } from 'react';

/**
 * NeuralAurora — Combined neural network dot grid + soft aurora gradient blobs.
 *
 * Layer 1 (CSS): 3 large aurora gradient blobs that slowly drift and morph
 * Layer 2 (Canvas 2D): Neural network — dots that drift and connect with lines
 *
 * Performance:
 * - Canvas uses requestAnimationFrame with delta-time
 * - Aurora blobs are pure CSS animations (GPU-composited transform + opacity)
 * - Honors prefers-reduced-motion
 * - Auto-pauses when tab is not visible
 * - Capped at ~60 particles for smooth 60fps on mid-range devices
 */
export default function NeuralAurora({
    particleCount = 55,
    connectionDistance = 140,
    particleSpeed = 0.3,
    className = '',
}) {
    const canvasRef = useRef(null);
    const animRef = useRef(null);
    const particlesRef = useRef([]);
    const mouseRef = useRef({ x: -1000, y: -1000 });

    const initParticles = useCallback((width, height) => {
        const particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * particleSpeed,
                vy: (Math.random() - 0.5) * particleSpeed,
                radius: Math.random() * 1.8 + 0.8,
                opacity: Math.random() * 0.5 + 0.2,
            });
        }
        return particles;
    }, [particleCount, particleSpeed]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        // Check reduced motion preference
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) return;

        let width, height;

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            // Re-init particles on resize
            particlesRef.current = initParticles(width, height);
        };

        resize();
        window.addEventListener('resize', resize);

        // Mouse tracking for interactive connections
        const handleMouse = (e) => {
            mouseRef.current = { x: e.clientX, y: e.clientY };
        };
        const handleMouseLeave = () => {
            mouseRef.current = { x: -1000, y: -1000 };
        };
        window.addEventListener('mousemove', handleMouse, { passive: true });
        window.addEventListener('mouseleave', handleMouseLeave);

        // Get CSS custom property colors
        const getColor = () => {
            const style = getComputedStyle(document.documentElement);
            const primary = style.getPropertyValue('--color-primary-400').trim() || '#39ff14';
            const accent = style.getPropertyValue('--color-accent-400').trim() || '#34d399';
            return { primary, accent };
        };

        let colors = getColor();
        // Refresh colors periodically in case theme changes
        const colorInterval = setInterval(() => {
            colors = getColor();
        }, 2000);

        // Animation loop
        const draw = () => {
            ctx.clearRect(0, 0, width, height);

            const particles = particlesRef.current;
            const mouse = mouseRef.current;
            const connDist = connectionDistance;
            const connDistSq = connDist * connDist;
            const mouseRadius = 200;
            const mouseRadiusSq = mouseRadius * mouseRadius;

            // Update positions
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;

                // Wrap around edges with padding
                if (p.x < -20) p.x = width + 20;
                if (p.x > width + 20) p.x = -20;
                if (p.y < -20) p.y = height + 20;
                if (p.y > height + 20) p.y = -20;
            }

            // Draw connections
            ctx.lineWidth = 0.6;
            for (let i = 0; i < particles.length; i++) {
                const a = particles[i];
                for (let j = i + 1; j < particles.length; j++) {
                    const b = particles[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const distSq = dx * dx + dy * dy;

                    if (distSq < connDistSq) {
                        const opacity = (1 - distSq / connDistSq) * 0.25;
                        ctx.strokeStyle = `rgba(129, 140, 248, ${opacity})`;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }

                // Mouse connections — brighter accent color
                const mdx = a.x - mouse.x;
                const mdy = a.y - mouse.y;
                const mDistSq = mdx * mdx + mdy * mdy;
                if (mDistSq < mouseRadiusSq) {
                    const opacity = (1 - mDistSq / mouseRadiusSq) * 0.5;
                    ctx.strokeStyle = `rgba(52, 211, 153, ${opacity})`;
                    ctx.lineWidth = 0.8;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                    ctx.lineWidth = 0.6;
                }
            }

            // Draw particles
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];

                // Glow near mouse
                const mdx = p.x - mouse.x;
                const mdy = p.y - mouse.y;
                const mDistSq = mdx * mdx + mdy * mdy;
                const isNearMouse = mDistSq < mouseRadiusSq;
                const dotOpacity = isNearMouse
                    ? p.opacity + (1 - mDistSq / mouseRadiusSq) * 0.6
                    : p.opacity;
                const dotRadius = isNearMouse
                    ? p.radius + (1 - mDistSq / mouseRadiusSq) * 2
                    : p.radius;

                ctx.beginPath();
                ctx.arc(p.x, p.y, dotRadius, 0, Math.PI * 2);
                ctx.fillStyle = isNearMouse
                    ? `rgba(52, 211, 153, ${dotOpacity})`
                    : `rgba(129, 140, 248, ${dotOpacity})`;
                ctx.fill();
            }

            animRef.current = requestAnimationFrame(draw);
        };

        // Visibility API — pause when tab is hidden
        const handleVisibility = () => {
            if (document.hidden) {
                if (animRef.current) cancelAnimationFrame(animRef.current);
            } else {
                animRef.current = requestAnimationFrame(draw);
            }
        };
        document.addEventListener('visibilitychange', handleVisibility);

        animRef.current = requestAnimationFrame(draw);

        return () => {
            if (animRef.current) cancelAnimationFrame(animRef.current);
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', handleMouse);
            window.removeEventListener('mouseleave', handleMouseLeave);
            document.removeEventListener('visibilitychange', handleVisibility);
            clearInterval(colorInterval);
        };
    }, [initParticles, connectionDistance]);

    return (
        <div className={`fixed inset-0 overflow-hidden pointer-events-none ${className}`} style={{ zIndex: 0 }}>
            {/* ── Layer 1: Aurora Gradient Blobs ── */}
            <div className="absolute inset-0">
                {/* Primary aurora blob — top left */}
                <div
                    className="absolute rounded-full aurora-blob-1"
                    style={{
                        width: '60vw',
                        height: '60vw',
                        maxWidth: '900px',
                        maxHeight: '900px',
                        top: '-15%',
                        left: '-10%',
                        background: 'radial-gradient(circle, var(--color-primary-500, #2ee60e) 0%, transparent 70%)',
                        opacity: 0.08,
                        filter: 'blur(80px)',
                        willChange: 'transform',
                    }}
                />
                {/* Accent aurora blob — bottom right */}
                <div
                    className="absolute rounded-full aurora-blob-2"
                    style={{
                        width: '50vw',
                        height: '50vw',
                        maxWidth: '800px',
                        maxHeight: '800px',
                        bottom: '-10%',
                        right: '-5%',
                        background: 'radial-gradient(circle, var(--color-accent-500, #10b981) 0%, transparent 70%)',
                        opacity: 0.07,
                        filter: 'blur(80px)',
                        willChange: 'transform',
                    }}
                />
                {/* Secondary aurora blob — center */}
                <div
                    className="absolute rounded-full aurora-blob-3"
                    style={{
                        width: '40vw',
                        height: '40vw',
                        maxWidth: '600px',
                        maxHeight: '600px',
                        top: '40%',
                        left: '30%',
                        background: 'radial-gradient(circle, var(--color-primary-400, #39ff14) 0%, transparent 70%)',
                        opacity: 0.05,
                        filter: 'blur(100px)',
                        willChange: 'transform',
                    }}
                />
            </div>

            {/* ── Layer 2: Neural Network Canvas ── */}
            <canvas
                ref={canvasRef}
                className="absolute inset-0"
                style={{ opacity: 0.7, mixBlendMode: 'screen' }}
            />

            {/* ── Layer 3: Noise Texture Overlay ── */}
            <div
                className="absolute inset-0 opacity-[0.02]"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
                    mixBlendMode: 'overlay',
                }}
            />
        </div>
    );
}
