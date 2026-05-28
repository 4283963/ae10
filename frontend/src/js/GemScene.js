class GemScene {
    constructor(container) {
        this.container = container;
        this.gemMesh = null;
        this.lightRays = [];
        this.isAutoRotating = false;
        this.rayGroup = null;

        this.init();
        this.animate();
    }

    init() {
        this.scene = new THREE.Scene();
        this.scene.background = null;

        this.camera = new THREE.PerspectiveCamera(
            60,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 3, 8);
        this.camera.lookAt(0, 0, 0);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.container.appendChild(this.renderer.domElement);

        const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
        this.scene.add(ambientLight);

        const mainLight = new THREE.DirectionalLight(0xffffff, 1);
        mainLight.position.set(5, 10, 7);
        mainLight.castShadow = true;
        mainLight.shadow.camera.near = 0.1;
        mainLight.shadow.camera.far = 50;
        mainLight.shadow.camera.left = -10;
        mainLight.shadow.camera.right = 10;
        mainLight.shadow.camera.top = 10;
        mainLight.shadow.camera.bottom = -10;
        this.scene.add(mainLight);

        const fillLight = new THREE.DirectionalLight(0x7dd3fc, 0.3);
        fillLight.position.set(-5, 5, -5);
        this.scene.add(fillLight);

        this.createPlatform();

        this.rayGroup = new THREE.Group();
        this.scene.add(this.rayGroup);

        this.setupControls();

        window.addEventListener('resize', () => this.onWindowResize());
    }

    createPlatform() {
        const platformGeometry = new THREE.CircleGeometry(4, 64);
        const platformMaterial = new THREE.MeshPhongMaterial({
            color: 0x1a1a2e,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        const platform = new THREE.Mesh(platformGeometry, platformMaterial);
        platform.rotation.x = -Math.PI / 2;
        platform.position.y = -1.5;
        platform.receiveShadow = true;
        this.scene.add(platform);

        const gridHelper = new THREE.GridHelper(10, 20, 0x404060, 0x202040);
        gridHelper.position.y = -1.49;
        this.scene.add(gridHelper);
    }

    setupControls() {
        let isDragging = false;
        let previousMousePosition = { x: 0, y: 0 };
        let spherical = { theta: 0, phi: Math.PI / 3, radius: 8 };

        this.renderer.domElement.addEventListener('mousedown', (e) => {
            isDragging = true;
            previousMousePosition = { x: e.clientX, y: e.clientY };
        });

        this.renderer.domElement.addEventListener('mousemove', (e) => {
            if (!isDragging || this.isAutoRotating) return;

            const deltaX = e.clientX - previousMousePosition.x;
            const deltaY = e.clientY - previousMousePosition.y;

            spherical.theta -= deltaX * 0.01;
            spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.phi + deltaY * 0.01));

            this.updateCameraPosition(spherical);
            previousMousePosition = { x: e.clientX, y: e.clientY };
        });

        this.renderer.domElement.addEventListener('mouseup', () => {
            isDragging = false;
        });

        this.renderer.domElement.addEventListener('mouseleave', () => {
            isDragging = false;
        });

        this.renderer.domElement.addEventListener('wheel', (e) => {
            spherical.radius = Math.max(3, Math.min(20, spherical.radius + e.deltaY * 0.01));
            this.updateCameraPosition(spherical);
        });

        this.updateCameraPosition(spherical);
    }

    updateCameraPosition(spherical) {
        this.camera.position.x = spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta);
        this.camera.position.y = spherical.radius * Math.cos(spherical.phi);
        this.camera.position.z = spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta);
        this.camera.lookAt(0, 0, 0);
    }

    resetView() {
        this.camera.position.set(0, 3, 8);
        this.camera.lookAt(0, 0, 0);
    }

    toggleAutoRotate() {
        this.isAutoRotating = !this.isAutoRotating;
        return this.isAutoRotating;
    }

    createGem(gemData) {
        if (this.gemMesh) {
            this.scene.remove(this.gemMesh);
        }

        const colorHex = gemData.colorHex || 0x8888ff;
        const color = new THREE.Color(colorHex);

        const gemMaterial = new THREE.MeshPhysicalMaterial({
            color: color,
            metalness: 0.1,
            roughness: 0.05,
            transmission: 0.9,
            thickness: 1.5,
            ior: gemData.refractiveIndexMean || 2.0,
            clearcoat: 1,
            clearcoatRoughness: 0,
            reflectivity: 0.5,
            transparent: true,
            opacity: 0.9,
            envMapIntensity: 1
        });

        const gemGeometry = this.createGemGeometry();
        this.gemMesh = new THREE.Mesh(gemGeometry, gemMaterial);
        this.gemMesh.castShadow = true;
        this.gemMesh.receiveShadow = true;

        const wireframeMaterial = new THREE.MeshBasicMaterial({
            color: 0x4488ff,
            wireframe: true,
            transparent: true,
            opacity: 0.2
        });
        const wireframe = new THREE.Mesh(gemGeometry.clone(), wireframeMaterial);
        this.gemMesh.add(wireframe);

        this.scene.add(this.gemMesh);
    }

    createGemGeometry() {
        const geometry = new THREE.OctahedronGeometry(1.2, 1);

        const positions = geometry.attributes.position;
        const vertex = new THREE.Vector3();

        for (let i = 0; i < positions.count; i++) {
            vertex.fromBufferAttribute(positions, i);

            const scale = 1.0;
            vertex.y *= scale;

            if (vertex.y > 0) {
                vertex.y *= 0.8;
            } else {
                vertex.y *= 0.6;
            }

            const angle = vertex.y > 0 ? 0.3 : 0.2;
            vertex.x *= 1 + angle * Math.abs(vertex.y);
            vertex.z *= 1 + angle * Math.abs(vertex.y);

            positions.setXYZ(i, vertex.x, vertex.y, vertex.z);
        }

        geometry.computeVertexNormals();
        return geometry;
    }

    updateLightRays(rayData) {
        this.clearLightRays();

        if (!rayData || rayData.length === 0) return;

        rayData.forEach(segment => {
            const start = new THREE.Vector3(...segment.startPoint);
            const end = new THREE.Vector3(...segment.endPoint);
            const type = segment.segmentType || "";

            let color = 0xffffff;
            if (type.includes("入射")) {
                color = 0xfff9c4;
            } else if (type.includes("折射")) {
                color = 0x7dd3fc;
            } else if (type.includes("出射")) {
                color = 0xfca5a5;
            }

            const ray = this.createRaySegment(start, end, color, 0.02);
            this.rayGroup.add(ray);

            const arrow = this.createArrowHead(end, start, color);
            if (arrow) {
                this.rayGroup.add(arrow);
            }
        });

        this.createNormalLine();
    }

    createRaySegment(start, end, color, width) {
        const geometry = new THREE.CylinderGeometry(width, width, start.distanceTo(end), 8);
        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.9
        });

        const mesh = new THREE.Mesh(geometry, material);

        const mid = start.clone().add(end).multiplyScalar(0.5);
        mesh.position.copy(mid);

        const direction = end.clone().sub(start).normalize();
        const up = new THREE.Vector3(0, 1, 0);
        mesh.quaternion.setFromUnitVectors(up, direction);

        return mesh;
    }

    createArrowHead(position, from, color) {
        const direction = position.clone().sub(from).normalize();
        const geometry = new THREE.ConeGeometry(0.06, 0.2, 8);
        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.9
        });

        const cone = new THREE.Mesh(geometry, material);
        cone.position.copy(position);

        const up = new THREE.Vector3(0, 1, 0);
        cone.quaternion.setFromUnitVectors(up, direction);

        const offset = direction.clone().multiplyScalar(0.1);
        cone.position.sub(offset);

        return cone;
    }

    createNormalLine() {
        const start = new THREE.Vector3(0, -2, 0);
        const end = new THREE.Vector3(0, 2, 0);

        const points = [start, end];
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineDashedMaterial({
            color: 0x888888,
            dashSize: 0.2,
            gapSize: 0.1,
            transparent: true,
            opacity: 0.5
        });

        const line = new THREE.Line(geometry, material);
        line.computeLineDistances();
        this.rayGroup.add(line);

        const topMaterial = new THREE.LineBasicMaterial({
            color: 0x888888,
            transparent: true,
            opacity: 0.3
        });

        const surfacePoints = [
            new THREE.Vector3(-3, 0.6, 0),
            new THREE.Vector3(3, 0.6, 0)
        ];
        const surfaceGeometry = new THREE.BufferGeometry().setFromPoints(surfacePoints);
        const surfaceLine = new THREE.Line(surfaceGeometry, topMaterial);
        this.rayGroup.add(surfaceLine);
    }

    clearLightRays() {
        while (this.rayGroup.children.length > 0) {
            const child = this.rayGroup.children[0];
            if (child.geometry) child.geometry.dispose();
            if (child.material) child.material.dispose();
            this.rayGroup.remove(child);
        }
    }

    updateSpectrum(spectrumData) {
        const canvas = document.getElementById('spectrum-canvas');
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (!spectrumData || spectrumData.length === 0) return;

        const barWidth = canvas.width / spectrumData.length;

        spectrumData.forEach((data, index) => {
            ctx.fillStyle = data.color || '#888';
            ctx.fillRect(index * barWidth, 0, barWidth - 2, canvas.height);

            ctx.fillStyle = '#fff';
            ctx.font = '9px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`${Math.round(data.wavelengthNm)}nm`, index * barWidth + barWidth / 2, canvas.height / 2 + 3);
        });

        const legend = document.getElementById('spectrum-legend');
        if (spectrumData.length > 1) {
            legend.innerHTML = `
                <span>紫 380</span>
                <span>蓝 440</span>
                <span>青 490</span>
                <span>绿 510</span>
                <span>黄 550</span>
                <span>红 700</span>
            `;
        } else {
            legend.innerHTML = '';
        }
    }

    onWindowResize() {
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        if (this.isAutoRotating && this.gemMesh) {
            this.gemMesh.rotation.y += 0.005;
        }

        this.lightRays.forEach(ray => {
            if (ray.userData.opacity !== undefined) {
                ray.material.opacity = 0.7 + 0.3 * Math.sin(Date.now() * 0.005);
            }
        });

        this.renderer.render(this.scene, this.camera);
    }
}
