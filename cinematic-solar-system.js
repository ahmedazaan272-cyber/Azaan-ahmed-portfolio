(() => {
    if (!window.THREE) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'cinematic-solar-system';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowPower = (navigator.hardwareConcurrency || 4) <= 4 || window.innerWidth < 500;

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !lowPower, powerPreference: 'high-performance' });
    } catch (_) {
        canvas.remove();
        document.documentElement.classList.add('space-fallback');
        return;
    }

    renderer.setClearColor(0x0d1324, 1);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0d1324, 0.0038);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 500);
    camera.position.set(0, 27, 58);

    const world = new THREE.Group();
    world.rotation.x = 0.08;
    world.rotation.z = -0.05;
    scene.add(world);

    scene.add(new THREE.AmbientLight(0x52678a, 0.22));
    const sunLight = new THREE.PointLight(0xffe1a3, 5.2, 190, 1.2);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    function seeded(index) {
        const value = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
        return value - Math.floor(value);
    }

    function canvasTexture(base, bands, seed, land = false) {
        const textureCanvas = document.createElement('canvas');
        textureCanvas.width = 512;
        textureCanvas.height = 256;
        const ctx = textureCanvas.getContext('2d');
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, 512, 256);

        for (let y = 0; y < 256; y += 2) {
            ctx.globalAlpha = 0.12;
            ctx.fillStyle = bands[Math.floor(seeded(seed + y) * bands.length)];
            ctx.fillRect(0, y, 512, 2 + seeded(seed + y * 2) * 5);
        }

        if (land) {
            for (let i = 0; i < 70; i++) {
                const x = seeded(seed + i * 3) * 512;
                const y = seeded(seed + i * 7) * 256;
                const rx = 8 + seeded(seed + i * 11) * 28;
                const ry = 4 + seeded(seed + i * 13) * 16;
                ctx.beginPath();
                ctx.ellipse(x, y, rx, ry, seeded(seed + i) * Math.PI, 0, Math.PI * 2);
                ctx.fillStyle = i % 5 === 0 ? 'rgba(196,170,115,.72)' : 'rgba(38,111,74,.82)';
                ctx.fill();
            }
        }

        ctx.globalAlpha = 1;
        const texture = new THREE.CanvasTexture(textureCanvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
        return texture;
    }

    function sunTexture() {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 256;
        const ctx = c.getContext('2d');
        const gradient = ctx.createLinearGradient(0, 0, 512, 256);
        gradient.addColorStop(0, '#c86a12');
        gradient.addColorStop(0.35, '#ffb42d');
        gradient.addColorStop(0.68, '#fff08a');
        gradient.addColorStop(1, '#ff8a1f');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 512, 256);

        for (let i = 0; i < 520; i++) {
            const x = seeded(i * 5) * 512;
            const y = seeded(i * 9) * 256;
            const r = 1 + seeded(i * 13) * 6;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fillStyle = i % 3 ? 'rgba(255,248,180,.36)' : 'rgba(180,62,8,.28)';
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(c);
        texture.wrapS = THREE.RepeatWrapping;
        texture.colorSpace = THREE.SRGBColorSpace;
        return texture;
    }

    function glowTexture() {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const ctx = c.getContext('2d');
        const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
        gradient.addColorStop(0, 'rgba(255,255,220,1)');
        gradient.addColorStop(0.2, 'rgba(255,190,70,.95)');
        gradient.addColorStop(0.48, 'rgba(255,120,30,.38)');
        gradient.addColorStop(1, 'rgba(255,90,20,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 128, 128);
        return new THREE.CanvasTexture(c);
    }

    const sun = new THREE.Mesh(
        new THREE.SphereGeometry(4.4, 64, 64),
        new THREE.MeshBasicMaterial({ map: sunTexture(), color: 0xffc45a })
    );
    world.add(sun);

    const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sunGlow.scale.set(19, 19, 1);
    world.add(sunGlow);

    const planets = [
        { name: 'Mercury', radius: 0.38, orbit: 6.1, speed: 1.5, rotation: 0.009, base: '#8e8173', bands: ['#aaa08f', '#665e55', '#bdb0a0'] },
        { name: 'Venus', radius: 0.68, orbit: 8.2, speed: 1.12, rotation: -0.004, base: '#c3a16a', bands: ['#efcf96', '#9d7548', '#dec18c'] },
        { name: 'Earth', radius: 0.74, orbit: 10.7, speed: 0.92, rotation: 0.018, base: '#1c75a8', bands: ['#55a8bd', '#155187', '#83c1d0'], land: true },
        { name: 'Mars', radius: 0.52, orbit: 13.3, speed: 0.74, rotation: 0.016, base: '#ad573d', bands: ['#713526', '#d18458', '#572c22'] },
        { name: 'Jupiter', radius: 1.58, orbit: 17.4, speed: 0.40, rotation: 0.025, base: '#c7a783', bands: ['#f1e1bf', '#83604a', '#d1ad87', '#6f4b3c'] },
        { name: 'Saturn', radius: 1.34, orbit: 21.8, speed: 0.29, rotation: 0.023, base: '#d8c18a', bands: ['#f1dfad', '#ad965f', '#d6ba7c'], ring: true },
        { name: 'Uranus', radius: 1.06, orbit: 26.0, speed: 0.21, rotation: -0.018, base: '#76cbd3', bands: ['#a8dfe3', '#53aab4', '#86ccd2'] },
        { name: 'Neptune', radius: 1.02, orbit: 30.2, speed: 0.17, rotation: 0.017, base: '#315da8', bands: ['#527ed0', '#1c3d82', '#6a96df'] }
    ];

    const planetObjects = {};
    const planetPivots = {};

    planets.forEach((data, index) => {
        const orbitGeometry = new THREE.RingGeometry(data.orbit - 0.018, data.orbit + 0.018, lowPower ? 96 : 192);
        const orbit = new THREE.Mesh(orbitGeometry, new THREE.MeshBasicMaterial({
            color: index % 2 ? 0x86add0 : 0x547c9a,
            transparent: true,
            opacity: 0.11,
            side: THREE.DoubleSide,
            depthWrite: false
        }));
        orbit.rotation.x = Math.PI / 2;
        world.add(orbit);

        const planet = new THREE.Mesh(
            new THREE.SphereGeometry(data.radius, lowPower ? 28 : 48, lowPower ? 20 : 32),
            new THREE.MeshStandardMaterial({
                map: canvasTexture(data.base, data.bands, 31 + index * 17, data.land),
                roughness: 0.78,
                metalness: 0.03
            })
        );

        if (data.ring) {
            const ringCanvas = document.createElement('canvas');
            ringCanvas.width = 512;
            ringCanvas.height = 24;
            const ringCtx = ringCanvas.getContext('2d');
            ringCtx.fillStyle = 'rgba(220,200,150,.9)';
            ringCtx.fillRect(0, 0, 512, 24);
            for (let x = 0; x < 512; x += 11) {
                ringCtx.fillStyle = x % 33 === 0 ? 'rgba(255,248,210,.9)' : 'rgba(93,78,55,.42)';
                ringCtx.fillRect(x, 0, 5, 24);
            }
            const ring = new THREE.Mesh(
                new THREE.RingGeometry(1.65, 2.72, lowPower ? 64 : 128),
                new THREE.MeshStandardMaterial({
                    map: new THREE.CanvasTexture(ringCanvas), transparent: true, opacity: 0.88,
                    side: THREE.DoubleSide, roughness: 0.72
                })
            );
            ring.rotation.x = Math.PI / 2.35;
            ring.rotation.y = -0.12;
            planet.add(ring);
        }

        if (data.name === 'Earth') {
            planet.add(new THREE.Mesh(
                new THREE.SphereGeometry(data.radius * 1.045, 32, 24),
                new THREE.MeshBasicMaterial({ color: 0x64bdff, transparent: true, opacity: 0.16, side: THREE.BackSide, blending: THREE.AdditiveBlending })
            ));
        }

        const pivot = new THREE.Object3D();
        pivot.rotation.y = seeded(index * 3.8) * Math.PI * 2;
        planet.position.x = data.orbit;
        planet.rotation.z = (seeded(index + 2) - 0.5) * 0.22;
        pivot.add(planet);
        world.add(pivot);

        planetObjects[data.name] = planet;
        planetPivots[data.name] = pivot;
    });

    function addStarfield() {
        const count = lowPower ? 1800 : 5200;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const radius = 65 + seeded(i * 2.1) * 125;
            const theta = seeded(i * 5.7) * Math.PI * 2;
            const phi = Math.acos(2 * seeded(i * 8.2) - 1);
            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = radius * Math.cos(phi);
            const warm = seeded(i * 11.3);
            colors[i * 3] = warm > 0.84 ? 1 : 0.68;
            colors[i * 3 + 1] = warm > 0.84 ? 0.82 : 0.82;
            colors[i * 3 + 2] = warm > 0.84 ? 0.58 : 1;
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        const stars = new THREE.Points(geometry, new THREE.PointsMaterial({
            size: lowPower ? 0.18 : 0.24,
            vertexColors: true,
            transparent: true,
            opacity: 0.78,
            depthWrite: false
        }));
        scene.add(stars);
        return stars;
    }

    const stars = addStarfield();

    function addNebulaParticles() {
        const count = lowPower ? 260 : 700;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const radius = 35 + seeded(i * 4.3) * 55;
            const angle = seeded(i * 7.1) * Math.PI * 2;
            positions[i * 3] = 28 + Math.cos(angle) * radius;
            positions[i * 3 + 1] = -22 + (seeded(i * 8.7) - 0.5) * 18;
            positions[i * 3 + 2] = -70 - seeded(i * 10.1) * 20;
            colors[i * 3] = 0.34 + seeded(i * 12) * 0.24;
            colors[i * 3 + 1] = 0.48 + seeded(i * 14) * 0.28;
            colors[i * 3 + 2] = 0.9;
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        const particles = new THREE.Points(geometry, new THREE.PointsMaterial({
            size: 0.42,
            vertexColors: true,
            transparent: true,
            opacity: 0.42,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        }));
        scene.add(particles);
        return particles;
    }

    const nebula = addNebulaParticles();

    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener('pointermove', (event) => {
        mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    const sectionIds = ['home', 'about', 'skills', 'services', 'contact'];
    const sectionAnchors = [
        { pos: [0, 24, 58], look: [0, 0, 0] },
        { pos: [10.7, 6, 19], look: [10.7, 0, 0] },
        { pos: [18, 15, 31], look: [0, 0, 0] },
        { pos: [-17, 10, 24], look: [0, 0, 0] },
        { pos: [0, 24, 64], look: [0, 0, 0] }
    ];

    function sectionProgress() {
        const elements = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
        if (!elements.length) return 0;
        const viewportCenter = window.scrollY + window.innerHeight * 0.5;
        let nearest = 0;
        let smallest = Infinity;
        elements.forEach((element, index) => {
            const center = element.offsetTop + element.offsetHeight * 0.5;
            const distance = Math.abs(viewportCenter - center);
            if (distance < smallest) {
                smallest = distance;
                nearest = index;
            }
        });
        const nextIndex = Math.min(nearest + 1, elements.length - 1);
        const nextElement = elements[nextIndex];
        const currentElement = elements[nearest];
        if (!nextElement || !currentElement || nextIndex === nearest) return nearest;
        const currentCenter = currentElement.offsetTop + currentElement.offsetHeight * 0.5;
        const nextCenter = nextElement.offsetTop + nextElement.offsetHeight * 0.5;
        const normalized = (viewportCenter - currentCenter) / Math.max(nextCenter - currentCenter, 1);
        return nearest + Math.max(0, Math.min(1, normalized));
    }

    function resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.25 : 1.7));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();

    const clock = new THREE.Clock();
    const lookTarget = new THREE.Vector3();

    function animate() {
        if (document.hidden) {
            requestAnimationFrame(animate);
            return;
        }

        const elapsed = clock.getElapsedTime();

        if (!reducedMotion) {
            planets.forEach((data) => {
                const pivot = planetPivots[data.name];
                const planet = planetObjects[data.name];
                pivot.rotation.y = pivot.rotation.y + data.speed * 0.00045;
                planet.rotation.y += data.rotation * 0.012;
            });
            sun.rotation.y += 0.0013;
            sunGlow.material.opacity = 0.86 + Math.sin(elapsed * 1.25) * 0.07;
            stars.rotation.y = elapsed * 0.0015;
            nebula.rotation.z = elapsed * 0.0008;
        }

        const progress = sectionProgress();
        const lower = Math.floor(progress);
        const upper = Math.min(lower + 1, sectionAnchors.length - 1);
        const blend = progress - lower;
        const a = sectionAnchors[lower];
        const b = sectionAnchors[upper];

        const earthWorld = new THREE.Vector3();
        planetObjects.Earth.getWorldPosition(earthWorld);

        let targetPos = [
            a.pos[0] + (b.pos[0] - a.pos[0]) * blend,
            a.pos[1] + (b.pos[1] - a.pos[1]) * blend,
            a.pos[2] + (b.pos[2] - a.pos[2]) * blend
        ];

        if (window.innerWidth < 700) {
            targetPos[2] += 10;
            targetPos[1] += 4;
        }

        if (progress >= 0.55 && progress <= 1.45) {
            const earthBlend = 1 - Math.min(Math.abs(progress - 1), 1);
            targetPos[0] += (earthWorld.x - targetPos[0]) * earthBlend * 0.35;
            targetPos[1] += (earthWorld.y - targetPos[1]) * earthBlend * 0.35;
        }

        camera.position.x += (targetPos[0] + mouseX * (lowPower ? 0.45 : 1.1) - camera.position.x) * 0.025;
        camera.position.y += (targetPos[1] - mouseY * (lowPower ? 0.35 : 0.8) - camera.position.y) * 0.025;
        camera.position.z += (targetPos[2] - camera.position.z) * 0.025;

        lookTarget.set(
            a.look[0] + (b.look[0] - a.look[0]) * blend,
            a.look[1] + (b.look[1] - a.look[1]) * blend,
            a.look[2] + (b.look[2] - a.look[2]) * blend
        );
        camera.lookAt(lookTarget);

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }

    animate();
})();
