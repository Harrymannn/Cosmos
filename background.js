
// ============================================
// COSMOS - CINEMATIC GALAXY BACKGROUND V3
// ============================================

(() => {

    const canvas = document.createElement("canvas");

    canvas.id = "spaceBackground";
    canvas.setAttribute("aria-hidden", "true");

    document.body.prepend(canvas);

    const ctx = canvas.getContext("2d");

    const reduced = matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let w, h;
    let stars, rocks, satellites, bursts, meteors;

    let last = 0;
    let elapsed = 0;

    let nextBurst = 3;
    let nextMeteor = 1;

    let mouseX = 0;
    let mouseY = 0;

    const random = (a, b) =>
        a + Math.random() * (b - a);


    // ========================================
    // TEXTURED PINK AND CRIMSON NEBULA
    // ========================================

    const texture = document.createElement("canvas");

    texture.width = 960;
    texture.height = 540;

    const tc = texture.getContext("2d");

    // Generate natural-looking cosmic clouds

    function noiseLayer(size) {

        const grid = Array.from(
            { length: (size + 1) ** 2 },
            () => Math.random()
        );

        return (x, y) => {

            x *= size;
            y *= size;

            const ix = Math.min(
                size - 1, Math.floor(x)
            );

            const iy = Math.min(
                size - 1, Math.floor(y)
            );

            let a = x - ix;
            let b = y - iy;

            a = a * a * (3 - 2 * a);
            b = b * b * (3 - 2 * b);

            const i = iy * (size + 1) + ix;

            return (
                grid[i] * (1 - a) +
                grid[i + 1] * a
            ) * (1 - b) + (
                grid[i + size + 1] * (1 - a) +
                grid[i + size + 2] * a
            ) * b;

        };
    }

    const layers = [
        4, 9, 19, 39, 79, 159
    ].map(noiseLayer);

    const image = tc.createImageData(
        texture.width,
        texture.height
    );

    for (let y = 0; y < texture.height; y++) {

        for (let x = 0; x < texture.width; x++) {

            const u = x / texture.width;
            const v = y / texture.height;

            let n = 0;
            let weight = 0.53;

            for (const layer of layers) {

                n += layer(u, v) * weight;
                weight *= 0.55;

            }

            const band = Math.exp(
                -Math.pow(
                    (
                        v - 0.78 +
                        0.65 * u +
                        0.12 * Math.sin(u * 9)
                    ) / 0.23,
                    2
                )
            );

            const cloud =
                Math.max(0, n - 0.30) *
                band * 2.8;

            const filament =
                Math.pow(
                    Math.max(0, n - 0.46) * 2.8,
                    2
                ) * band;

            const i =
                (y * texture.width + x) * 4;

            // Crimson, pink and purple colours

            image.data[i] =
                7 + cloud * 175 + filament * 150;

            image.data[i + 1] =
                3 + cloud * 43 + filament * 100;

            image.data[i + 2] =
                13 + cloud * 105 + filament * 135;

            image.data[i + 3] = 255;

        }
    }

    tc.putImageData(image, 0, 0);


    // ========================================
    // ASTEROID GENERATOR
    // ========================================

    function makeRock(initial = false) {

        const r = random(9, 42);

        return {

            x: initial
                ? random(0, w)
                : w + r * 2,

            y: random(h * 0.08, h * 0.95),

            r: r,

            v: random(30, 95),

            a: random(0, 6.28),

            spin: random(-0.6, 0.6),

            shape: Array.from(
                { length: 11 },
                () => random(0.7, 1.15)
            ),

            craters: Array.from(
                { length: 5 },
                () => [
                    random(-0.45, 0.45),
                    random(-0.45, 0.45),
                    random(0.09, 0.22)
                ]
            )

        };

    }


    // ========================================
    // RESPONSIVE CANVAS
    // ========================================

    function resize() {

        w = innerWidth;
        h = innerHeight;

        const d = Math.min(
            devicePixelRatio || 1, 2
        );

        canvas.width = w * d;
        canvas.height = h * d;

        ctx.setTransform(d, 0, 0, d, 0, 0);

        // Moving stars of different sizes

        stars = Array.from(

            {
                length: Math.min(
                    1300,
                    Math.floor(w * h / 850)
                )
            },

            () => ({

                x: random(0, w),
                y: random(0, h),
                r: random(0.3, 1.7),
                v: random(8, 65),
                phase: random(0, 6.28)

            })

        );

        // Four moving asteroids

        rocks = Array.from(
            { length: 4 },
            () => makeRock(true)
        );

        // Two moving satellites

        satellites = [

            {
                x: w * 0.85,
                y: h * 0.23,
                v: 55,
                s: 0.85
            },

            {
                x: w * 0.3,
                y: h * 0.72,
                v: 35,
                s: 0.55
            }

        ];

        bursts = [];
        meteors = [];

    }


    // ========================================
    // DRAW ROTATING ROCKY ASTEROIDS
    // ========================================

    function rock(o) {

        ctx.save();

        ctx.translate(o.x, o.y);
        ctx.rotate(o.a);

        ctx.beginPath();

        // Create an irregular rocky shape

        o.shape.forEach((r, i) => {

            const a =
                i * 2 * Math.PI / o.shape.length;

            const x =
                Math.cos(a) * r * o.r;

            const y =
                Math.sin(a) * r * o.r;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }

        });

        ctx.closePath();

        // Rocky surface shading

        const g = ctx.createLinearGradient(
            -o.r, -o.r,
            o.r, o.r
        );

        g.addColorStop(0, "#c39a9d");
        g.addColorStop(0.45, "#67515c");
        g.addColorStop(1, "#17131e");

        ctx.fillStyle = g;
        ctx.fill();

        ctx.clip();

        // Asteroid surface craters

        for (const [x, y, r] of o.craters) {

            ctx.beginPath();

            ctx.ellipse(
                x * o.r,
                y * o.r,
                r * o.r,
                r * o.r * 0.7,
                0,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = "#30232e";
            ctx.fill();

            ctx.strokeStyle = "#9b747d";
            ctx.stroke();

        }

        ctx.restore();

    }


    // ========================================
    // DRAW MOVING SATELLITES
    // ========================================

    function satellite(o) {

        ctx.save();

        ctx.translate(o.x, o.y);

        ctx.rotate(
            -0.3 +
            Math.sin(elapsed * 0.4) * 0.15
        );

        ctx.scale(o.s, o.s);

        // Metallic satellite body

        ctx.fillStyle = "#a8aab7";
        ctx.fillRect(-10, -9, 20, 18);

        ctx.fillStyle = "#e8d8c7";
        ctx.fillRect(-7, -7, 8, 14);

        // Solar panels on both sides

        for (const side of [-1, 1]) {

            ctx.fillStyle = "#8691a4";

            ctx.fillRect(
                side * 10 - 2,
                -2,
                side * 8,
                4
            );

            const x =
                side === 1 ? 18 : -50;

            ctx.fillStyle = "#334d83";
            ctx.fillRect(x, -10, 32, 20);

            ctx.strokeStyle = "#9caed8";
            ctx.lineWidth = 0.8;

            ctx.strokeRect(x, -10, 32, 20);

            // Solar panel divisions

            for (let i = 1; i < 4; i++) {

                ctx.beginPath();

                ctx.moveTo(x + i * 8, -10);
                ctx.lineTo(x + i * 8, 10);

                ctx.stroke();

            }

            ctx.beginPath();

            ctx.moveTo(x, 0);
            ctx.lineTo(x + 32, 0);

            ctx.stroke();

        }

        // Satellite antenna dish

        ctx.fillStyle = "#d7d9e0";

        ctx.beginPath();

        ctx.ellipse(
            0, -13,
            8, 4,
            -0.2,
            0, 6.28
        );

        ctx.fill();

        ctx.restore();

    }


    // ========================================
    // MAIN ANIMATION LOOP
    // ========================================

    function frame(now) {

        const dt = reduced.matches
            ? 0
            : Math.min(
                (now - last) / 1000 || 0,
                0.04
            );

        last = now;
        elapsed += dt;

        ctx.fillStyle = "#08030e";

        ctx.fillRect(0, 0, w, h);


        // ====================================
        // ANIMATED NEBULA BACKGROUND
        // ====================================

        const scale = Math.max(
            w / texture.width,
            h / texture.height
        ) * 1.18;

        const tw = texture.width * scale;
        const th = texture.height * scale;

        ctx.drawImage(

            texture,

            (w - tw) / 2 +
            Math.sin(elapsed * 0.12) * 24 +
            mouseX,

            (h - th) / 2 +
            Math.cos(elapsed * 0.1) * 18 +
            mouseY,

            tw,
            th

        );


        // ====================================
        // MOVING AND TWINKLING STARS
        // ====================================

        for (const s of stars) {

            s.x -= s.v * dt;
            s.y += s.v * 0.12 * dt;

            if (s.x < 0) {
                s.x = w;
            }

            if (s.y > h) {
                s.y = 0;
            }

            ctx.globalAlpha =
                0.25 + 0.65 * (
                    0.5 + 0.5 *
                    Math.sin(
                        elapsed * 2 + s.phase
                    )
                );

            ctx.fillStyle = "#ffe5f5";

            ctx.beginPath();

            ctx.arc(
                s.x,
                s.y,
                s.r,
                0,
                6.28
            );

            ctx.fill();

        }

        ctx.globalAlpha = 1;


        // ====================================
        // MOVING ASTEROIDS
        // ====================================

        for (let i = 0; i < rocks.length; i++) {

            const o = rocks[i];

            o.x -= o.v * dt;
            o.y += o.v * 0.15 * dt;

            o.a += o.spin * dt;

            if (o.x < -o.r * 2) {

                rocks[i] = makeRock();

            } else {

                rock(o);

            }

        }


        // ====================================
        // MOVING SATELLITES
        // ====================================

        for (const o of satellites) {

            o.x -= o.v * dt;

            if (o.x < -70) {

                o.x = w + 70;

                o.y = random(
                    h * 0.15,
                    h * 0.8
                );

            }

            satellite(o);

        }


        // ====================================
        // CREATE COSMIC EXPLOSIONS
        // ====================================

        if (elapsed > nextBurst) {

            bursts.push({

                x: random(
                    w * 0.55,
                    w * 0.92
                ),

                y: random(
                    h * 0.15,
                    h * 0.65
                ),

                age: 0,

                particles: Array.from(

                    { length: 45 },

                    () => ({

                        a: random(0, 6.28),

                        v: random(15, 85)

                    })

                )

            });

            // New explosion every 8-15 seconds

            nextBurst =
                elapsed + random(8, 15);

        }


        // ====================================
        // ANIMATE COSMIC EXPLOSIONS
        // ====================================

        for (const b of bursts) {

            b.age += dt;

            const alpha = Math.max(
                0,
                1 - b.age / 3
            );

            const r =
                12 + b.age * 65;

            const g = ctx.createRadialGradient(
                b.x, b.y, 0,
                b.x, b.y, r
            );

            g.addColorStop(
                0,
                `rgba(255,210,230,${alpha * 0.45})`
            );

            g.addColorStop(
                0.35,
                `rgba(255,75,145,${alpha * 0.23})`
            );

            g.addColorStop(
                1,
                "transparent"
            );

            ctx.fillStyle = g;

            ctx.fillRect(
                b.x - r,
                b.y - r,
                r * 2,
                r * 2
            );

            // Expanding shockwave

            ctx.strokeStyle =
                `rgba(255,160,210,${alpha * 0.4})`;

            ctx.beginPath();

            ctx.arc(
                b.x,
                b.y,
                r * 0.7,
                0,
                6.28
            );

            ctx.stroke();

            // Glowing explosion particles

            ctx.fillStyle =
                `rgba(255,190,220,${alpha})`;

            for (const p of b.particles) {

                ctx.beginPath();

                ctx.arc(

                    b.x +
                    Math.cos(p.a) *
                    p.v * b.age,

                    b.y +
                    Math.sin(p.a) *
                    p.v * b.age,

                    1.5,
                    0,
                    6.28

                );

                ctx.fill();

            }

        }

        bursts = bursts.filter(
            b => b.age < 3
        );


        // ====================================
        // CREATE SHOOTING STARS
        // ====================================

        if (elapsed > nextMeteor) {

            meteors.push({

                x: random(w * 0.4, w),

                y: random(0, h * 0.45),

                age: 0

            });

            nextMeteor =
                elapsed + random(2, 5);

        }


        // ====================================
        // ANIMATE SHOOTING STARS
        // ====================================

        for (const m of meteors) {

            m.age += dt;

            m.x -= 300 * dt;
            m.y += 160 * dt;

            const g = ctx.createLinearGradient(
                m.x,
                m.y,
                m.x + 100,
                m.y - 53
            );

            g.addColorStop(

                0,

                `rgba(255,220,245,${Math.max(0, 1 - m.age / 1.4)
                })`

            );

            g.addColorStop(
                1,
                "transparent"
            );

            ctx.strokeStyle = g;
            ctx.lineWidth = 2;

            ctx.beginPath();

            ctx.moveTo(m.x, m.y);

            ctx.lineTo(
                m.x + 100,
                m.y - 53
            );

            ctx.stroke();

        }

        meteors = meteors.filter(
            m => m.age < 1.4
        );


        // Continue animation

        if (!reduced.matches) {

            requestAnimationFrame(frame);

        }

    }


    // ========================================
    // MOUSE PARALLAX EFFECT
    // ========================================

    addEventListener("pointermove", e => {

        if (!reduced.matches) {

            mouseX =
                (e.clientX / w - 0.5) * 25;

            mouseY =
                (e.clientY / h - 0.5) * 25;

        }

    });


    // ========================================
    // WINDOW RESIZE
    // ========================================

    addEventListener("resize", () => {

        resize();

        if (reduced.matches) {

            frame(performance.now());

        }

    });


    // Start the animation

    resize();

    requestAnimationFrame(frame);

})();
