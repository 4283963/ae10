class LightRay {
    constructor(scene) {
        this.scene = scene;
        this.raySegments = [];
        this.rayGroup = new THREE.Group();
        this.scene.add(this.rayGroup);
    }

    createRayLine(startPoint, endPoint, color, lineWidth = 2) {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array([
            startPoint[0], startPoint[1], startPoint[2],
            endPoint[0], endPoint[1], endPoint[2]
        ]);
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.LineBasicMaterial({
            color: color,
            linewidth: lineWidth,
            transparent: true,
            opacity: 0.9
        });

        const line = new THREE.Line(geometry, material);
        this.raySegments.push(line);
        this.rayGroup.add(line);

        return line;
    }

    createRayTube(startPoint, endPoint, color, radius = 0.03) {
        const start = new THREE.Vector3(...startPoint);
        const end = new THREE.Vector3(...endPoint);
        const direction = end.clone().sub(start);
        const length = direction.length();

        const geometry = new THREE.CylinderGeometry(radius, radius, length, 12);
        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.8
        });

        const tube = new THREE.Mesh(geometry, material);

        const midPoint = start.clone().add(end).multiplyScalar(0.5);
        tube.position.copy(midPoint);

        const upVector = new THREE.Vector3(0, 1, 0);
        const quaternion = new THREE.Quaternion().setFromUnitVectors(
            upVector,
            direction.clone().normalize()
        );
        tube.quaternion.copy(quaternion);

        this.raySegments.push(tube);
        this.rayGroup.add(tube);

        return tube;
    }

    createGlowEffect(position, color, intensity = 1) {
        const geometry = new THREE.SphereGeometry(0.1, 16, 16);
        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.5 * intensity
        });

        const glow = new THREE.Mesh(geometry, material);
        glow.position.copy(position);
        glow.userData.isGlow = true;
        glow.userData.baseOpacity = 0.5 * intensity;

        this.raySegments.push(glow);
        this.rayGroup.add(glow);

        return glow;
    }

    updateRayPath(rayData) {
        this.clearRays();

        if (!rayData || rayData.length === 0) return;

        rayData.forEach(segment => {
            const startPoint = segment.startPoint;
            const endPoint = segment.endPoint;
            const type = segment.segmentType || "";

            let color;
            if (type.includes("入射")) {
                color = 0xfff9c4;
            } else if (type.includes("折射")) {
                color = 0x7dd3fc;
            } else if (type.includes("出射")) {
                color = 0xfca5a5;
            } else {
                color = 0xffffff;
            }

            const tube = this.createRayTube(startPoint, endPoint, color, 0.025);

            const endVector = new THREE.Vector3(...endPoint);
            this.createGlowEffect(endVector, color, 0.8);
        });
    }

    clearRays() {
        while (this.rayGroup.children.length > 0) {
            const child = this.rayGroup.children[0];
            if (child.geometry) child.geometry.dispose();
            if (child.material) child.material.dispose();
            this.rayGroup.remove(child);
        }
        this.raySegments = [];
    }

    animate(time) {
        this.raySegments.forEach(segment => {
            if (segment.userData.isGlow) {
                const pulse = Math.sin(time * 0.005) * 0.2 + 0.8;
                segment.material.opacity = segment.userData.baseOpacity * pulse;
                segment.scale.setScalar(pulse);
            }
        });
    }

    createSpectrumRays(incidentAngleDeg, gemRefractiveIndex, dispersion) {
        const wavelengths = [400, 450, 500, 550, 600, 650, 700];
        const rays = [];

        wavelengths.forEach(wl => {
            const n = gemRefractiveIndex + dispersion * (1.0 / (wl * wl) - 1.0 / 589.3);
            const incidentRad = incidentAngleDeg * Math.PI / 180;
            const sinRefracted = Math.sin(incidentRad) / n;
            const refractedRad = Math.abs(sinRefracted) > 1.0 ? Math.PI / 2 : Math.asin(sinRefracted);

            rays.push({
                wavelength: wl,
                refractedAngle: refractedRad * 180 / Math.PI,
                color: this.wavelengthToColor(wl)
            });
        });

        return rays;
    }

    wavelengthToColor(wavelength) {
        let r, g, b;

        if (wavelength >= 380 && wavelength < 440) {
            r = -(wavelength - 440) / (440 - 380);
            g = 0;
            b = 1;
        } else if (wavelength >= 440 && wavelength < 490) {
            r = 0;
            g = (wavelength - 440) / (490 - 440);
            b = 1;
        } else if (wavelength >= 490 && wavelength < 510) {
            r = 0;
            g = 1;
            b = -(wavelength - 510) / (510 - 490);
        } else if (wavelength >= 510 && wavelength < 580) {
            r = (wavelength - 510) / (580 - 510);
            g = 1;
            b = 0;
        } else if (wavelength >= 580 && wavelength < 645) {
            r = 1;
            g = -(wavelength - 645) / (645 - 580);
            b = 0;
        } else if (wavelength >= 645 && wavelength <= 780) {
            r = 1;
            g = 0;
            b = 0;
        } else {
            r = g = b = 0;
        }

        r = Math.round(Math.max(0, Math.min(1, r)) * 255);
        g = Math.round(Math.max(0, Math.min(1, g)) * 255);
        b = Math.round(Math.max(0, Math.min(1, b)) * 255);

        return `rgb(${r}, ${g}, ${b})`;
    }
}
