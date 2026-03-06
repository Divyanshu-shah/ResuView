import { useEffect, useRef, useCallback } from 'react';

/**
 * WarpBackground — Warp-speed tunnel with colorful streaks and perspective grid.
 *
 * - Streaks fly outward from a center vanishing point
 * - Subtle perspective grid recedes into the horizon
 * - Uses theme colors for streak palette
 * - Auto-pauses when tab is hidden
 * - Honors prefers-reduced-motion
 * - All canvas 2D — lightweight, no WebGL
 */
export default function WarpBackground({
    streakCount = 80,
    speed = 1.5,
    className = '',
}) {
    const canvasRef = useRef(null);
    const animRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        // Check reduced motion preference
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) return;

        let width, height, cx, cy;

        // Color palette — uses theme-aligned colors
        const colors = [
            '#39ff14', // fluorescent green (primary)
            '#6aff85', // fluorescent green light
            '#34d399', // emerald (accent)
            '#10b981', // emerald darker
            '#06b6d4', // cyan
            '#f59e0b', // amber
            '#a78bfa', // violet
            '#f472b6', // pink
            '#22d3ee', // light cyan
        ];

        // Streak data
        let streaks = [];

        const createStreak = (init = false) => {
            const angle = Math.random() * Math.PI * 2;
            const dist = init ? Math.random() * Math.max(width, height) * 0.8 : 0;
            return {
                angle,
                dist,
                speed: (Math.random() * 2 + 1) * speed,
                length: Math.random() * 60 + 20,
                width: Math.random() * 2.5 + 0.5,
                color: colors[Math.floor(Math.random() * colors.length)],
                opacity: Math.random() * 0.5 + 0.3,
            };
        };

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            cx = width / 2;
            cy = height / 2;

            // Reinit streaks
            streaks = [];
            for (let i = 0; i < streakCount; i++) {
                streaks.push(createStreak(true));
            }
        };

        resize();
        window.addEventListener('resize', resize);

        // Grid parameters
        const gridRings = 5;
        const gridRays = 16;

        const drawGrid = () => {
            ctx.strokeStyle = 'rgba(100, 116, 139, 0.06)';
            ctx.lineWidth = 0.5;

            // Perspective rings (rectangles receding into center)
            for (let r = 1; r <= gridRings; r++) {
                const scale = r / gridRings;
                const hw = (width * 0.55) * scale;
                const hh = (height * 0.55) * scale;
                ctx.beginPath();
                ctx.rect(cx - hw, cy - hh, hw * 2, hh * 2);
                ctx.stroke();
            }

            // Radial rays from center
            const maxDist = Math.sqrt(cx * cx + cy * cy);
            for (let i = 0; i < gridRays; i++) {
                const angle = (i / gridRays) * Math.PI * 2;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(cx + Math.cos(angle) * maxDist, cy + Math.sin(angle) * maxDist);
                ctx.stroke();
            }
        };

        const draw = () => {
            // Fade trail effect — instead of full clear, draw semi-transparent overlay
            ctx.fillStyle = 'rgba(2, 6, 23, 0.15)';
            ctx.fillRect(0, 0, width, height);

            // Draw perspective grid
            drawGrid();

            // Update and draw streaks
            for (let i = 0; i < streaks.length; i++) {
                const s = streaks[i];

                // Move outward from center
                s.dist += s.speed;

                // Calculate streak positions
                const cosA = Math.cos(s.angle);
                const sinA = Math.sin(s.angle);

                const x1 = cx + cosA * s.dist;
                const y1 = cy + sinA * s.dist;
                const x2 = cx + cosA * (s.dist - s.length);
                const y2 = cy + sinA * (s.dist - s.length);

                // Scale opacity based on distance — fade in near center, visible when flying out
                const maxDist = Math.max(width, height) * 0.8;
                const progress = Math.min(s.dist / maxDist, 1);
                const alpha = s.opacity * Math.min(progress * 3, 1) * (1 - progress * 0.3);

                // Streak width grows with distance (perspective)
                const dynamicWidth = s.width * (1 + progress * 2);

                // Draw streak
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.strokeStyle = s.color;
                ctx.globalAlpha = alpha;
                ctx.lineWidth = dynamicWidth;
                ctx.lineCap = 'round';
                ctx.stroke();

                // Glow effect for thicker streaks
                if (dynamicWidth > 1.5) {
                    ctx.beginPath();
                    ctx.moveTo(x1, y1);
                    ctx.lineTo(x2, y2);
                    ctx.strokeStyle = s.color;
                    ctx.globalAlpha = alpha * 0.3;
                    ctx.lineWidth = dynamicWidth * 3;
                    ctx.stroke();
                }

                ctx.globalAlpha = 1;

                // Respawn streak when it exits the screen
                if (s.dist > maxDist + s.length) {
                    streaks[i] = createStreak(false);
                }
            }

            // Center glow — vanishing point
            const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 150);
            gradient.addColorStop(0, 'rgba(57, 255, 20, 0.08)');
            gradient.addColorStop(0.5, 'rgba(57, 255, 20, 0.03)');
            gradient.addColorStop(1, 'transparent');
            ctx.fillStyle = gradient;
            ctx.fillRect(cx - 150, cy - 150, 300, 300);

            animRef.current = requestAnimationFrame(draw);
        };

        // Visibility API — pause when tab is hidden
        const handleVisibility = () => {
            if (document.hidden) {
                if (animRef.current) cancelAnimationFrame(animRef.current);
            } else {
                // Clear canvas on resume to avoid stale frames
                ctx.fillStyle = 'rgba(2, 6, 23, 1)';
                ctx.fillRect(0, 0, width, height);
                animRef.current = requestAnimationFrame(draw);
            }
        };
        document.addEventListener('visibilitychange', handleVisibility);

        // Initial clear
        ctx.fillStyle = 'rgba(2, 6, 23, 1)';
        ctx.fillRect(0, 0, width, height);

        animRef.current = requestAnimationFrame(draw);

        return () => {
            if (animRef.current) cancelAnimationFrame(animRef.current);
            window.removeEventListener('resize', resize);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, [streakCount, speed]);

    return (
        <div className={`fixed inset-0 overflow-hidden pointer-events-none ${className}`} style={{ zIndex: 0 }}>
            <canvas
                ref={canvasRef}
                className="absolute inset-0"
                style={{ opacity: 0.6 }}
            />
        </div>
    );
}
