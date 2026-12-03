// Interactive orbital illustration. Distances and speeds are not to scale.
const stage = document.querySelector('.orbit-stage');
if (stage) {
    const canvas = document.getElementById('galaxy');
    const ctx = canvas.getContext('2d');
    const orbitLayer = document.getElementById('orbits');
    const info = document.getElementById('orbitInfo');
    const pauseButton = document.getElementById('pauseOrbit');
    const speedControl = document.getElementById('orbitSpeed');
    const sizes = [9, 15, 17, 12, 34, 28, 21, 20];
    const speeds = [4.1, 2.7, 2, 1.5, .8, .55, .36, .26];
    let time = 0;
    let previous = 0;
    let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let hovering = false;
    let width, height;
    const stars = Array.from({length: 1600}, () => ({
        x: Math.random(), y: Math.random(), radius: Math.random() * 1.3,
        alpha: Math.random(), phase: Math.random() * 6.28
    }));
    const buttons = planets.map((planet, index) => {
        const button = document.createElement('button');
        button.className = 'orbit-planet';
        button.dataset.index = index;
        button.setAttribute('aria-label', 'Explore ' + planet[0]);
        button.style.setProperty('--planet', planet[5]);
        button.style.setProperty('--diameter', sizes[index] + 'px');
        button.innerHTML = '<span class="sphere"></span><span class="planet-label">' + planet[0] + '</span>';
        button.addEventListener('click', () => {
            info.textContent = planet[0] + ' — ' + planet[4] + ' Diameter: ' + planet[1].toLocaleString() + ' km.';
            const existing = document.querySelectorAll('#planetButtons button')[index];
            if (existing) existing.click();
        });
        orbitLayer.append(button);
        return button;
    });
    orbitLayer.addEventListener('pointerover', event => { hovering = !!event.target.closest('button'); });
    orbitLayer.addEventListener('pointerout', () => { hovering = false; });
    pauseButton.textContent = paused ? 'Resume orbits' : 'Pause orbits';
    pauseButton.addEventListener('click', () => {
        paused = !paused;
        pauseButton.textContent = paused ? 'Resume orbits' : 'Pause orbits';
    });
    function resize() {
        width = stage.clientWidth;
        height = stage.clientHeight;
        const ratio = Math.min(devicePixelRatio, 2);
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    new ResizeObserver(resize).observe(stage);
    resize();
    function draw(now) {
        const delta = Math.min((now - previous) / 1000, .05);
        previous = now;
        if (!paused && !hovering && !orbitLayer.contains(document.activeElement)) {
            time += delta * .055 * Number(speedControl.value);
        }
        ctx.fillStyle = '#02030b';
        ctx.fillRect(0, 0, width, height);
        // A layered, procedural Milky Way-inspired star band.
        ctx.save();
        ctx.translate(width / 2, height * .45);
        ctx.rotate(-.32);
        ctx.scale(1, .24);
        const nebula = ctx.createRadialGradient(0, 0, 0, 0, 0, width * .8);
        nebula.addColorStop(0, '#ad91c75c');
        nebula.addColorStop(.35, '#5267a94d');
        nebula.addColorStop(1, '#02030b00');
        ctx.fillStyle = nebula;
        ctx.fillRect(-width, -width, width * 2, width * 2);
        ctx.restore();
        for (const star of stars) {
            ctx.globalAlpha = star.alpha * (.75 + .25 * Math.sin(time * 4 + star.phase));
            ctx.fillStyle = '#dce7ff';
            ctx.beginPath();
            ctx.arc(star.x * width, star.y * height, star.radius, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        const cx = width / 2, cy = height * .46;
        const radius = Math.min(width * .43, height * .48);
        const flatten = width < 600 ? .85 : .55;
        const sun = ctx.createRadialGradient(cx, cy, 4, cx, cy, 65);
        sun.addColorStop(0, '#fff8c1');
        sun.addColorStop(.27, '#ffb844');
        sun.addColorStop(.45, '#ff780855');
        sun.addColorStop(1, '#ff780800');
        ctx.fillStyle = sun;
        ctx.fillRect(cx - 65, cy - 65, 130, 130);
        ctx.fillStyle = '#ffcf68';
        ctx.beginPath();
        ctx.arc(cx, cy, 15, 0, Math.PI * 2);
        ctx.fill();
        buttons.forEach((button, index) => {
            const r = radius * (.17 + index * .118);
            const angle = time * speeds[index] + index * 2.4;
            ctx.strokeStyle = '#b6c8ef30';
            ctx.beginPath();
            ctx.ellipse(cx, cy, r, r * flatten, 0, 0, Math.PI * 2);
            ctx.stroke();
            button.style.left = cx + Math.cos(angle) * r + 'px';
            button.style.top = cy + Math.sin(angle) * r * flatten + 'px';
        });
        requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
}
