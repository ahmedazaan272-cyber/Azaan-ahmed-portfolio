(() => {
    if (!window.THREE) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const canvas = document.createElement('canvas');
    canvas.id = 'solar-system-background';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
    });
    renderer.setClearColor(0x0d1324, 0.38);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0d1324, 0.0046);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 240);
    camera.position.set(0, 24, 58);
    camera.lookAt(0, 0, 0);

    const world = new THREE.Group();
    world.rotation.z = -0.08;
    world.rotation.x = 0.08;
    scene.add(world);

    scene.add(new THREE.AmbientLight(0x334155, 0.16));

    const sunLight = new THREE.PointLight(0xffe5a3, 3.8, 180, 1.35);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    function random(seed) {
        const x = Math.sin(seed * 12.9898) * 43758.5453;
        return x - Math.floor(x);
    }

    function createPlanetTexture(base, bands, seed, landMode = false) {
        const textureCanvas = document.createElement('canvas');
        textureCanvas.width = 512;
        textureCanvas.height = 256;
        const ctx = textureCanvas.getContext('2d');

        ctx.fillStyle = base;
        ctx.fillRect(0, 0, textureCanvas.width, textureCanvas.height);

        for (let y = 0; y < textureCanvas.height; y += 2) {
            const noise = (random(seed + y * 0.31) - 0.5) * 16;
            ctx.globalAlpha = 0.12;
            ctx.fillStyle = bands[Math.floor(random(seed + y) * bands.length)];
            ctx.fillRect(0, y, 512, 2 + random(seed + y * 2) * 4);
            ctx.globalAlpha = 0.08;
            ctx.fillStyle = `rgb(${128 + noise}, ${128 + noise}, ${128 + noise})`;
            ctx.fillRect(0, y, 512, 1);
        }

        if (landMode) {
            for (let i = 0; i < 48; i++) {
                const x = random(seed + i * 7) * 512;
                const y = random(seed + i * 11) * 256;
                const radius = 5 + random(seed + i * 13) * 24;
                ctx.beginPath();
                ctx.ellipse(x, y, radius * 1.8, radius, random(seed + i) * Math.PI, 0, Math.PI * 2);
                ctx.fillStyle = i % 4 === 0 ? 'rgba(190,160,100,.62)' : 'rgba(52,120,90,.72)';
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

    function makeSpriteTexture() {
        const size = 128;
        const glowCanvas = document.createElement('canvas');
        glowCanvas.width = size;
        glowCanvas.height = size;
        const ctx = glowCanvas.getContext('2d');
        const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
        gradient.addColorStop(0, 'rgba(255,248,196,1)');
        gradient.addColorStop(0.18, 'rgba(255,190,82,.95)');
        gradient.addColorStop(0.45, 'rgba(255,125,38,.34)');
        gradient.addColorStop(1, 'rgba(255,100,20,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
        return new THREE.CanvasTexture(glowCanvas);
    }

    function makeSunTexture() {
        const sunCanvas = document.createElement('canvas');
        sunCanvas.width = 512;
        sunCanvas.height = 256;
        const ctx = sunCanvas.getContext('2d');

        const gradient = ctx.createLinearGradient(0, 0, 512, 256);
        gradient.addColorStop(0, '#ff7a18');
        gradient.addColorStop(0.45, '#ffc04a');
        gradient.addColorStop(0.72, '#ff9d25');
        gradient.addColorStop(1, '#ffe8a3');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 512, 256);

        for (let i = 0; i < 420; i++) {
            const x = random(i * 17.3) * 512;
            const y = random(i * 29.1) * 256;
            const radius = 1 + random(i * 11.7) * 7;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fillStyle = i % 3 === 0 ? 'rgba(255,244,170,.42)' : 'rgba(214,73,8,.28)';
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(sunCanvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.colorSpace = THREE.SRGBColorSpace;
        return texture;
    }

    const sun = new THREE.Mesh(
        new THREE.SphereGeometry(6.4, 64, 64),
        new THREE.MeshStandardMaterial({
            roughness: 0.1,
            metalness: 0.9,
            emissive: 0xffb24a,
            emissiveIntensity: 1.2
        })
    );
    world.add(sun);

    const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeSpriteTexture(),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    }));
    sunGlow.scale.set(24, 24, 1);
    world.add(sunGlow);

    const planetDefinitions = [
        { name: 'Mercury', radius: 0.38, orbit: 5.8, speed: 1.60, rotation: 0.018, base: '#8d8175', bands: ['#756a61', '#b1a18d', '#5d574f'] },
        { name: 'Venus', radius: 0.66, orbit: 7.8, speed: 1.18, rotation: -0.012, base: '#c7a66a', bands: ['#e0c18c', '#a67c45', '#f0d7a2'] },
        { name: 'Earth', radius: 0.72, orbit: 10.1, speed: 1.00, rotation: 0.035, base: '#1f78ad', bands: ['#49a2b8', '#15558a', '#82bed0'], land: true },
        { name: 'Mars', radius: 0.52, orbit: 12.5, speed: 0.81, rotation: 0.032, base: '#ad5639', bands: ['#783725', '#cf8055', '#5d3026'] },
        { name: 'Jupiter', radius: 1.55, orbit: 16.2, speed: 0.44, rotation: 0.052, base: '#c5a280', bands: ['#efe0c3', '#8f684e', '#d4b48f', '#6f4a38'] },
        { name: 'Saturn', radius: 1.30, orbit: 20.4, speed: 0.32, rotation: 0.048, base: '#d8bf82', bands: ['#f1dda9', '#b89d63', '#e8cf99'], ring: true },
        { name: 'Uranus', radius: 1.02, orbit: 24.2, speed: 0.23, rotation: -0.032, base: '#76c9d2', bands: ['#a8dde1', '#54abb7', '#89cbd1'] },
        { name: 'Neptune', radius: 1.00, orbit: 28.0, speed: 0.18, rotation: 0.034, base: '#315da8', bands: ['#527ed0', '#1d3f82', '#6a96df'] }
    ];

    const planets = [];

    planetDefinitions.forEach((data, index) => {
        const orbitGeometry = new THREE.RingGeometry(data.orbit - 0.018, data.orbit + 0.018, 160);
        const orbitMaterial = new THREE.MeshBasicMaterial({
            color: 0x8abbd1,
            transparent: true,
            opacity: 0.16,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        const orbitLine = new THREE.Mesh(orbitGeometry, orbitMaterial);
        orbitLine.rotation.x = Math.PI / 2;
        world.add(orbitLine);

        const texture = createPlanetTexture(data.base, data.bands, 40 + index * 19, data.land);
        const planet = new THREE.Mesh(
            new THREE.SphereGeometry(data.radius, 48, 32),
            new THREE.MeshStandardMaterial({
                map: texture,
                roughness: 0.82,
                metalness: 0.02
            })
        );

        if (data.name === 'Saturn') {
            const ringGeometry = new THREE.RingGeometry(1.65, 2.55, 96);
            const ringCanvas = document.createElement('canvas');
            ringCanvas.width = 512;
            ringCanvas.height = 16;
            const ringCtx = ringCanvas.getContext('2d');
            ringCtx.fillStyle = '#d7c49a';
            ringCtx.fillRect(0, 0, 512, 16);
            for (let x = 0; x < 512; x += 16) {
                ringCtx.fillStyle = x % 32 === 0 ? 'rgba(255,246,203,.75)' : 'rgba(94,79,58,.38)';
                ringCtx.fillRect(x, 0, 7, 16);
            }
            const ringTexture = new THREE.CanvasTexture(ringCanvas);
            ringTexture.wrapS = THREE.RepeatWrapping;

            const ring = new THREE.Mesh(
                ringGeometry,
                new THREE.MeshStandardMaterial({
                    map: ringTexture,
                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.82,
                    roughness: 0.75
                })
            );
            ring.rotation.x = Math.PI / 2.45;
            ring.rotation.y = -0.12;
            planet.add(ring);
        }

        if (data.name === 'Earth') {
            const atmosphere = new THREE.Mesh(
                new THREE.SphereGeometry(data.radius * 1.055, 32, 24),
                new THREE.MeshBasicMaterial({
                    color: 0x65bfff,
                    transparent: true,
                    opacity: 0.14,
                    side: THREE.BackSide,
                    blending: THREE.AdditiveBlending
                })
            );
            planet.add(atmosphere);
        }

        const pivot = new THREE.Object3D();
        pivot.rotation.y = random(index * 3.7) * Math.PI * 2;
        pivot.add(planet);
        planet.position.x = data.orbit;
        planet.rotation.z = data.name === 'Saturn' ? 0.38 : (random(index) - 0.5) * 0.16;

        world.add(pivot);
        planets.push({ pivot, planet, data, phase: random(index * 9.1) });
    });

    function createStarfield() {
        const count = window.innerWidth < 700 ? 1100 : 2200;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            const radius = 70 + random(i * 5) * 100;
            const theta = random(i * 7.1) * Math.PI * 2;
            const phi = Math.acos(2 * random(i * 9.3) - 1);
            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.72;
            positions[i * 3 + 2] = radius * Math.cos(phi);

            const warmth = random(i * 13);
            colors[i * 3] = warmth > 0.82 ? 1 : 0.72;
            colors[i * 3 + 1] = warmth > 0.82 ? 0.86 : 0.86;
            colors[i * 3 + 2] = warmth > 0.82 ? 0.68 : 1;
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 0.28,
            sizeAttenuation: true,
            vertexColors: true,
            transparent: true,
            opacity: 0.72,
            depthWrite: false
        });

        const stars = new THREE.Points(geometry, material);
        scene.add(stars);
        return stars;
    }

    const stars = createStarfield();

    function createGalaxy() {
        const count = window.innerWidth < 700 ? 700 : 1400;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            const arm = i % 3;
            const radius = random(i * 2.7) * 28;
            const angle = radius * 0.42 + arm * ((Math.PI * 2) / 3);
            const spread = (random(i * 4.1) - 0.5) * (2.2 + radius * 0.08);

            positions[i * 3] = 42 + Math.cos(angle) * (radius + spread);
            positions[i * 3 + 1] = -22 + Math.sin(angle) * (radius * 0.35 + spread * 0.25);
            positions[i * 3 + 2] = -85 + (random(i * 8.3) - 0.5) * 7;

            const blue = 0.68 + random(i * 11) * 0.32;
            colors[i * 3] = 0.48 * blue;
            colors[i * 3 + 1] = 0.68 * blue;
            colors[i * 3 + 2] = blue;
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const galaxy = new THREE.Points(geometry, new THREE.PointsMaterial({
            size: 0.32,
            vertexColors: true,
            transparent: true,
            opacity: 0.34,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        }));
        scene.add(galaxy);
        return galaxy;
    }

    const galaxy = createGalaxy();

    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener('pointermove', (event) => {
        mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    const clock = new THREE.Clock();
    let scrollOffset = 0;
    window.addEventListener('scroll', () => {
        scrollOffset = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 4);
    }, { passive: true });

    function resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 700 ? 1.35 : 1.65));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.position.z = width < 700 ? 66 : 52;
        camera.position.y = width < 700 ? 16 : 19;
        camera.updateProjectionMatrix();
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();

    function animate() {
        const elapsed = clock.getElapsedTime();

        world.position.y += (scrollOffset * 1.8 - world.position.y) * 0.012;

        if (!reducedMotion) {
            planets.forEach(({ pivot, planet, data, phase }) => {
                pivot.rotation.y = phase + elapsed * data.speed * 0.055;
                planet.rotation.y += data.rotation * 0.01;
            });

            sun.rotation.y += 0.0012;
            sunGlow.material.opacity = 0.88 + Math.sin(elapsed * 1.15) * 0.06;
            stars.rotation.y = elapsed * 0.002;
            galaxy.rotation.z = elapsed * 0.002;
        }

        camera.position.x += (mouseX * 1.8 - camera.position.x) * 0.018;
        camera.position.y += ((widthForCamera() < 700 ? 16 : 19) - mouseY * 1.1 - camera.position.y) * 0.018;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }

    function widthForCamera() {
        return window.innerWidth;
    }

    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) clock.start();
    });

    animate();
})();
