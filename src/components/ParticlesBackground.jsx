import { useEffect, useRef } from 'react';

export default function ParticlesBackground({ condition, period, windSpeed = 0 }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let animationFrameId;
        
        // Particle Pools
        const raindrops = [];
        const splashes = [];
        const snowflakes = [];
        const windLines = [];
        const stars = [];

        // Dynamic Wind Slant factor (slanted to the right)
        // Normalized: wind speed of 30 km/h gives a slant offset of 3px per frame in X
        const getSlant = () => (windSpeed / 30) * 3.5;

        // Resize handler
        const resizeCanvas = () => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;

            // Re-initialize stars to fill screen height
            if (period === 'night') {
                stars.length = 0;
                const starCount = Math.min(Math.floor(width / 15), 100);
                for (let i = 0; i < starCount; i++) {
                    stars.push({
                        x: Math.random() * width,
                        y: Math.random() * height * 0.75,
                        size: 0.7 + Math.random() * 1.3,
                        phase: Math.random() * Math.PI * 2,
                        speed: 0.01 + Math.random() * 0.02,
                        opacity: 0.15 + Math.random() * 0.5
                    });
                }
            }
        };

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        // -------------------------------------------------------------
        // INITIALIZE PARTICLES
        // -------------------------------------------------------------
        const width = canvas.width;
        const height = canvas.height;

        // Rain initialization
        if (condition === 'rain' || condition === 'storm') {
            const rainCount = condition === 'storm' 
                ? Math.min(Math.floor(width / 3.5), 320)
                : Math.min(Math.floor(width / 6), 180);
            
            for (let i = 0; i < rainCount; i++) {
                // Determine layers: 0 (back, slow), 1 (mid, medium), 2 (front, fast)
                const layer = Math.floor(Math.random() * 3);
                let vy = 9 + Math.random() * 3;
                let length = 10 + Math.random() * 6;
                let thickness = 0.8;
                let opacity = 0.12 + Math.random() * 0.1;

                if (layer === 1) {
                    vy = 13 + Math.random() * 4;
                    length = 18 + Math.random() * 8;
                    thickness = 1.3;
                    opacity = 0.22 + Math.random() * 0.15;
                } else if (layer === 2) {
                    vy = 18 + Math.random() * 5;
                    length = 30 + Math.random() * 10;
                    thickness = 2.0;
                    opacity = 0.35 + Math.random() * 0.15;
                }

                raindrops.push({
                    x: Math.random() * (width + 300) - 150,
                    y: Math.random() * height,
                    vy,
                    length,
                    thickness,
                    opacity,
                    layer
                });
            }
        }

        // Snow initialization
        if (condition === 'snow') {
            const snowCount = Math.min(Math.floor(width / 8), 120);
            for (let i = 0; i < snowCount; i++) {
                const layer = Math.floor(Math.random() * 3);
                let vy = 0.6 + Math.random() * 0.5;
                let radius = 1.0 + Math.random() * 0.8;
                let opacity = 0.2 + Math.random() * 0.15;
                let swingRange = 0.6 + Math.random() * 0.5;

                if (layer === 1) {
                    vy = 1.1 + Math.random() * 0.6;
                    radius = 2.0 + Math.random() * 1.2;
                    opacity = 0.35 + Math.random() * 0.20;
                    swingRange = 1.2 + Math.random() * 1.0;
                } else if (layer === 2) {
                    vy = 1.7 + Math.random() * 0.7;
                    radius = 3.5 + Math.random() * 1.8;
                    opacity = 0.5 + Math.random() * 0.25;
                    swingRange = 2.0 + Math.random() * 1.5;
                }

                snowflakes.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vy,
                    radius,
                    opacity,
                    swingPhase: Math.random() * Math.PI * 2,
                    swingSpeed: 0.008 + Math.random() * 0.015,
                    swingRange,
                    layer
                });
            }
        }

        // Wind line initialization (only if wind speed is notable)
        if (windSpeed > 15) {
            const lineCount = Math.min(Math.floor(windSpeed / 8), 8);
            for (let i = 0; i < lineCount; i++) {
                windLines.push({
                    x: Math.random() * width,
                    y: Math.random() * height * 0.85 + height * 0.05,
                    length: 90 + Math.random() * 120,
                    vx: 5 + (windSpeed / 10) * 1.8 + Math.random() * 2,
                    thickness: 0.8 + Math.random() * 1.0,
                    opacity: 0,
                    maxOpacity: 0.08 + Math.random() * 0.1,
                    fadeState: 'in',
                    fadeSpeed: 0.01 + Math.random() * 0.01
                });
            }
        }

        // Lightning tracker variables
        let flashIntensity = 0;
        let nextFlashTime = Date.now() + 2000 + Math.random() * 6000;

        // -------------------------------------------------------------
        // ANIMATION LOOP
        // -------------------------------------------------------------
        const animate = () => {
            const currentWidth = canvas.width;
            const currentHeight = canvas.height;
            ctx.clearRect(0, 0, currentWidth, currentHeight);

            const slant = getSlant();

            // 1. Draw Stars (twinkling)
            if (period === 'night' && stars.length > 0) {
                for (let i = 0; i < stars.length; i++) {
                    const star = stars[i];
                    star.phase += star.speed;
                    const opacity = star.opacity + Math.sin(star.phase) * 0.15;
                    ctx.beginPath();
                    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.08, Math.min(1.0, opacity))})`;
                    ctx.fill();
                }
            }

            // 2. Draw Wind Lines
            if (windLines.length > 0) {
                for (let i = 0; i < windLines.length; i++) {
                    const line = windLines[i];
                    line.x += line.vx;

                    if (line.fadeState === 'in') {
                        line.opacity += line.fadeSpeed;
                        if (line.opacity >= line.maxOpacity) {
                            line.opacity = line.maxOpacity;
                            line.fadeState = 'out';
                        }
                    } else {
                        line.opacity -= line.fadeSpeed * 0.5;
                    }

                    if (line.x > currentWidth || (line.fadeState === 'out' && line.opacity <= 0)) {
                        // Reset line
                        line.x = -line.length - 50;
                        line.y = Math.random() * currentHeight * 0.85 + currentHeight * 0.05;
                        line.vx = 5 + (windSpeed / 10) * 1.8 + Math.random() * 2;
                        line.opacity = 0;
                        line.fadeState = 'in';
                    }

                    if (line.opacity > 0) {
                        ctx.beginPath();
                        ctx.lineWidth = line.thickness;
                        ctx.strokeStyle = period === 'night'
                            ? `rgba(255, 255, 255, ${line.opacity})`
                            : `rgba(0, 0, 0, ${line.opacity * 0.3})`;
                        ctx.moveTo(line.x, line.y);
                        ctx.lineTo(line.x + line.length, line.y);
                        ctx.stroke();
                    }
                }
            }

            // 3. Draw Snowflakes
            if (snowflakes.length > 0) {
                for (let i = 0; i < snowflakes.length; i++) {
                    const flake = snowflakes[i];
                    flake.y += flake.vy;
                    flake.swingPhase += flake.swingSpeed;
                    flake.x += Math.sin(flake.swingPhase) * flake.swingRange + slant * 0.45;

                    if (flake.y >= currentHeight || flake.x < -20 || flake.x > currentWidth + 20) {
                        flake.y = -Math.random() * 20 - 5;
                        flake.x = Math.random() * currentWidth;
                        flake.swingPhase = Math.random() * Math.PI * 2;
                    }

                    ctx.beginPath();
                    ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
                    ctx.fillStyle = period === 'night'
                        ? `rgba(240, 245, 255, ${flake.opacity})`
                        : `rgba(255, 255, 255, ${flake.opacity * 0.85})`;
                    ctx.fill();
                }
            }

            // 4. Draw Raindrops & Splashes
            if (raindrops.length > 0) {
                // Update and draw splashes first (so raindrops draw on top)
                for (let i = splashes.length - 1; i >= 0; i--) {
                    const s = splashes[i];
                    s.x += s.vx;
                    s.y += s.vy;
                    s.vy += 0.25; // gravity pulls splashes down
                    s.alpha -= s.decay;

                    if (s.alpha <= 0) {
                        splashes.splice(i, 1);
                        continue;
                    }

                    ctx.beginPath();
                    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
                    ctx.fillStyle = period === 'night'
                        ? `rgba(180, 212, 255, ${s.alpha})`
                        : `rgba(80, 115, 150, ${s.alpha * 0.6})`;
                    ctx.fill();
                }

                // Update and draw raindrops
                ctx.lineWidth = 1;
                const rainColor = period === 'night' 
                    ? 'rgba(180, 210, 255,' 
                    : 'rgba(74, 110, 145,';

                for (let i = 0; i < raindrops.length; i++) {
                    const r = raindrops[i];
                    r.y += r.vy;
                    r.x += slant;

                    if (r.y >= currentHeight) {
                        // Spawn splashes at ground height (layer 1 and 2 only to maintain performance)
                        if (r.layer > 0 && splashes.length < 120) {
                            const splashCount = r.layer === 1 ? 2 : 4;
                            for (let k = 0; k < splashCount; k++) {
                                splashes.push({
                                    x: r.x + (slant * (r.vy / 12)),
                                    y: currentHeight - 2,
                                    vx: (Math.random() - 0.5) * 4.5 + slant * 0.25,
                                    vy: -Math.random() * 4.5 - 1.5,
                                    radius: 0.5 + Math.random() * 0.9,
                                    alpha: r.opacity,
                                    decay: 0.02 + Math.random() * 0.035
                                });
                            }
                        }
                        
                        r.y = -r.length - Math.random() * 30;
                        r.x = Math.random() * (currentWidth + Math.max(200, slant * 250)) - Math.max(100, slant * 150);
                    }

                    ctx.beginPath();
                    ctx.lineWidth = r.thickness;
                    ctx.strokeStyle = `${rainColor}${r.opacity})`;
                    ctx.moveTo(r.x, r.y);
                    // Match line slant angle with speed
                    ctx.lineTo(r.x + slant * (r.vy / 10), r.y + r.length);
                    ctx.stroke();
                }
            }

            // 5. Draw Storm lightning flash overlay
            if (condition === 'storm') {
                const now = Date.now();
                if (now > nextFlashTime) {
                    flashIntensity = 0.75 + Math.random() * 0.25;
                    nextFlashTime = now + 4000 + Math.random() * 9000;
                    
                    // Double-flash trigger
                    if (Math.random() > 0.45) {
                        setTimeout(() => {
                            flashIntensity = 0.5 + Math.random() * 0.35;
                        }, 200 + Math.random() * 180);
                    }
                }

                if (flashIntensity > 0) {
                    flashIntensity *= 0.88; // decay factor
                    if (flashIntensity < 0.015) flashIntensity = 0;
                    
                    if (flashIntensity > 0) {
                        ctx.fillStyle = `rgba(255, 255, 255, ${flashIntensity * 0.2})`;
                        ctx.fillRect(0, 0, currentWidth, currentHeight);
                    }
                }
            }

            animationFrameId = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            cancelAnimationFrame(animationFrameId);
        };
    }, [condition, period, windSpeed]);

    return (
        <canvas
            ref={canvasRef}
            className="particles-canvas"
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 1
            }}
        />
    );
}
