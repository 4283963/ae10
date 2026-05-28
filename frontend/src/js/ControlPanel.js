class ControlPanel {
    constructor(apiBaseUrl = 'http://localhost:8080') {
        this.apiBaseUrl = apiBaseUrl;
        this.gemTypes = [];
        this.currentGem = null;
        this.currentResult = null;

        this.initElements();
        this.bindEvents();
        this.loadGemTypes();
    }

    initElements() {
        this.gemSelect = document.getElementById('gem-select');
        this.gemInfo = document.getElementById('gem-info');
        this.angleSlider = document.getElementById('angle-slider');
        this.angleValue = document.getElementById('angle-value');
        this.wavelengthSlider = document.getElementById('wavelength-slider');
        this.wavelengthValue = document.getElementById('wavelength-value');
        this.dispersionToggle = document.getElementById('dispersion-toggle');
        this.facetSlider = document.getElementById('facet-slider');
        this.facetValue = document.getElementById('facet-value');

        this.resultRefractiveIndex = document.getElementById('result-refractive-index');
        this.resultRefractedAngle = document.getElementById('result-refracted-angle');
        this.resultCriticalAngle = document.getElementById('result-critical-angle');
        this.resultDispersion = document.getElementById('result-dispersion');
        this.tirWarning = document.getElementById('tir-warning');

        this.gemLabel = document.getElementById('gem-label');
    }

    bindEvents() {
        this.gemSelect.addEventListener('change', () => {
            const gemId = this.gemSelect.value;
            const gem = this.gemTypes.find(g => g.id === gemId);
            if (gem) {
                this.currentGem = gem;
                this.updateGemInfo(gem);
                this.updateGemLabel(gem);
                this.onGemChange && this.onGemChange(gem);
                this.calculateRefraction();
            }
        });

        this.angleSlider.addEventListener('input', () => {
            this.angleValue.textContent = this.angleSlider.value;
            this.calculateRefraction();
        });

        this.wavelengthSlider.addEventListener('input', () => {
            this.wavelengthValue.textContent = this.wavelengthSlider.value;
            this.calculateRefraction();
        });

        this.dispersionToggle.addEventListener('change', () => {
            this.calculateRefraction();
        });

        this.facetSlider.addEventListener('input', () => {
            this.facetValue.textContent = this.facetSlider.value;
            this.calculateRefraction();
        });
    }

    async loadGemTypes() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/api/gems/types`);
            const data = await response.json();
            this.gemTypes = data;
            this.populateGemSelect();
        } catch (error) {
            console.error('加载宝石类型失败:', error);
            this.loadDefaultGemTypes();
        }
    }

    loadDefaultGemTypes() {
        this.gemTypes = [
            { id: 'RUBY', chineseName: '红宝石', englishName: 'Ruby', crystalSystem: '三方晶系', refractiveIndexMin: 1.762, refractiveIndexMax: 1.770, refractiveIndexMean: 1.766, dispersion: 0.008, specificGravity: 2.417, colorHex: '#E0115F' },
            { id: 'SAPPHIRE', chineseName: '蓝宝石', englishName: 'Sapphire', crystalSystem: '三方晶系', refractiveIndexMin: 1.762, refractiveIndexMax: 1.770, refractiveIndexMean: 1.766, dispersion: 0.008, specificGravity: 2.417, colorHex: '#0F52BA' },
            { id: 'EMERALD', chineseName: '祖母绿', englishName: 'Emerald', crystalSystem: '六方晶系', refractiveIndexMin: 1.564, refractiveIndexMax: 1.570, refractiveIndexMean: 1.567, dispersion: 0.006, specificGravity: 2.690, colorHex: '#50C878' },
            { id: 'DIAMOND', chineseName: '钻石', englishName: 'Diamond', crystalSystem: '立方晶系', refractiveIndexMin: 2.417, refractiveIndexMax: 2.417, refractiveIndexMean: 2.417, dispersion: 0.044, specificGravity: 3.520, colorHex: '#B9F2FF' },
            { id: 'AMETHYST', chineseName: '紫水晶', englishName: 'Amethyst', crystalSystem: '六方晶系', refractiveIndexMin: 1.544, refractiveIndexMax: 1.553, refractiveIndexMean: 1.549, dispersion: 0.009, specificGravity: 2.660, colorHex: '#7C3AED' },
            { id: 'CITRINE', chineseName: '黄水晶', englishName: 'Citrine', crystalSystem: '六方晶系', refractiveIndexMin: 1.544, refractiveIndexMax: 1.553, refractiveIndexMean: 1.549, dispersion: 0.009, specificGravity: 2.660, colorHex: '#FDA4AF' },
            { id: 'AQUAMARINE', chineseName: '海蓝宝石', englishName: 'Aquamarine', crystalSystem: '六方晶系', refractiveIndexMin: 1.570, refractiveIndexMax: 1.577, refractiveIndexMean: 1.573, dispersion: 0.007, specificGravity: 2.720, colorHex: '#7FFFD4' },
            { id: 'TOPAZ', chineseName: '托帕石', englishName: 'Topaz', crystalSystem: '正交晶系', refractiveIndexMin: 1.607, refractiveIndexMax: 1.630, refractiveIndexMean: 1.619, dispersion: 0.023, specificGravity: 3.560, colorHex: '#FFC87C' },
            { id: 'GARNET', chineseName: '石榴石', englishName: 'Garnet', crystalSystem: '立方晶系', refractiveIndexMin: 1.740, refractiveIndexMax: 1.740, refractiveIndexMean: 1.740, dispersion: 0.024, specificGravity: 3.650, colorHex: '#7B1F2C' },
            { id: 'PERIDOT', chineseName: '橄榄石', englishName: 'Peridot', crystalSystem: '正交晶系', refractiveIndexMin: 1.654, refractiveIndexMax: 1.690, refractiveIndexMean: 1.672, dispersion: 0.036, specificGravity: 3.340, colorHex: '#94A619' },
            { id: 'TOURMALINE', chineseName: '碧玺', englishName: 'Tourmaline', crystalSystem: '三方晶系', refractiveIndexMin: 1.624, refractiveIndexMax: 1.644, refractiveIndexMean: 1.634, dispersion: 0.020, specificGravity: 3.060, colorHex: '#A855F7' },
            { id: 'OPAL', chineseName: '欧泊', englishName: 'Opal', crystalSystem: '非晶质', refractiveIndexMin: 1.380, refractiveIndexMax: 1.600, refractiveIndexMean: 1.490, dispersion: 0.220, specificGravity: 2.100, colorHex: '#87CEEB' },
            { id: 'QUARTZ', chineseName: '水晶', englishName: 'Quartz', crystalSystem: '六方晶系', refractiveIndexMin: 1.544, refractiveIndexMax: 1.553, refractiveIndexMean: 1.549, dispersion: 0.009, specificGravity: 2.650, colorHex: '#87CEEB' },
            { id: 'ZIRCON', chineseName: '锆石', englishName: 'Zircon', crystalSystem: '四方晶系', refractiveIndexMin: 1.777, refractiveIndexMax: 1.987, refractiveIndexMean: 1.925, dispersion: 0.210, specificGravity: 4.700, colorHex: '#40E0D0' },
            { id: 'GLASS', chineseName: '玻璃', englishName: 'Glass', crystalSystem: '非晶质', refractiveIndexMin: 1.500, refractiveIndexMax: 1.500, refractiveIndexMean: 1.500, dispersion: 0.010, specificGravity: 2.500, colorHex: '#E0E0E0' }
        ];
        this.populateGemSelect();
    }

    populateGemSelect() {
        this.gemSelect.innerHTML = '';
        this.gemTypes.forEach(gem => {
            const option = document.createElement('option');
            option.value = gem.id;
            option.textContent = `${gem.chineseName} (${gem.englishName})`;
            this.gemSelect.appendChild(option);
        });

        if (this.gemTypes.length > 0) {
            this.gemSelect.value = this.gemTypes[0].id;
            this.currentGem = this.gemTypes[0];
            this.updateGemInfo(this.currentGem);
            this.updateGemLabel(this.currentGem);
            this.onGemChange && this.onGemChange(this.currentGem);
            this.calculateRefraction();
        }
    }

    updateGemInfo(gem) {
        this.gemInfo.innerHTML = `
            <div class="info-row">
                <span class="info-label">晶系:</span>
                <span class="info-value">${gem.crystalSystem}</span>
            </div>
            <div class="info-row">
                <span class="info-label">折射率范围:</span>
                <span class="info-value">${gem.refractiveIndexMin} - ${gem.refractiveIndexMax}</span>
            </div>
            <div class="info-row">
                <span class="info-label">色散值:</span>
                <span class="info-value">${gem.dispersion}</span>
            </div>
            <div class="info-row">
                <span class="info-label">比重:</span>
                <span class="info-value">${gem.specificGravity}</span>
            </div>
            <div class="info-row">
                <span class="info-label">颜色:</span>
                <span class="info-value" style="color: ${gem.colorHex};">●</span>
            </div>
        `;
    }

    updateGemLabel(gem) {
        this.gemLabel.textContent = `${gem.chineseName} | ${gem.englishName}`;
    }

    async calculateRefraction() {
        if (!this.currentGem) return;

        const requestBody = {
            gemType: this.currentGem.id,
            incidentAngleDeg: parseFloat(this.angleSlider.value),
            wavelengthNm: parseFloat(this.wavelengthSlider.value),
            useDispersion: this.dispersionToggle.checked,
            facetAngleDeg: parseFloat(this.facetSlider.value)
        };

        try {
            const response = await fetch(`${this.apiBaseUrl}/api/gems/calculate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody)
            });

            if (response.ok) {
                const data = await response.json();
                this.currentResult = data;
                this.updateResults(data);
                this.onResult && this.onResult(data);
            } else {
                console.error('计算失败:', response.status);
                this.calculateLocally(requestBody);
            }
        } catch (error) {
            console.error('计算请求失败:', error);
            this.calculateLocally(requestBody);
        }
    }

    calculateLocally(requestBody) {
        const gem = this.currentGem;
        const n1 = 1.0;
        const n2 = gem.refractiveIndexMean;
        const incidentAngleRad = requestBody.incidentAngleDeg * Math.PI / 180;
        const sinRefracted = (n1 * Math.sin(incidentAngleRad)) / n2;
        let refractedAngleDeg;
        let isTIR = false;

        if (Math.abs(sinRefracted) > 1.0 - 1e-12) {
            isTIR = true;
            refractedAngleDeg = 90;
        } else {
            const clamped = Math.max(-1, Math.min(1, sinRefracted));
            refractedAngleDeg = Math.asin(clamped) * 180 / Math.PI;
        }

        let criticalAngleDeg;
        if (n2 > n1) {
            criticalAngleDeg = Math.asin(n1 / n2) * 180 / Math.PI;
        } else {
            criticalAngleDeg = 90;
        }

        const result = {
            gemName: gem.chineseName,
            gemNameEn: gem.englishName,
            refractiveIndex: n2,
            incidentAngleDeg: requestBody.incidentAngleDeg,
            refractedAngleDeg: refractedAngleDeg,
            exitAngleDeg: requestBody.incidentAngleDeg,
            criticalAngleDeg: criticalAngleDeg,
            totalInternalReflection: isTIR,
            wavelengthNm: requestBody.wavelengthNm,
            dispersion: gem.dispersion,
            crystalSystem: gem.crystalSystem,
            spectrum: this.calculateLocalSpectrum(gem, requestBody),
            rayPath: this.calculateLocalRayPath(incidentAngleRad, refractedAngleDeg, isTIR)
        };

        this.currentResult = result;
        this.updateResults(result);
        this.onResult && this.onResult(result);
    }

    calculateLocalSpectrum(gem, requestBody) {
        if (!requestBody.useDispersion) {
            return [{
                wavelengthNm: requestBody.wavelengthNm,
                refractiveIndex: gem.refractiveIndexMean,
                refractedAngleDeg: this.currentResult?.refractedAngleDeg || 0,
                color: this.wavelengthToColor(requestBody.wavelengthNm)
            }];
        }

        const wavelengths = [380, 440, 490, 510, 550, 589, 630, 700, 780];
        return wavelengths.map(wl => {
            const n = gem.refractiveIndexMean + gem.dispersion * (1.0 / (wl * wl) - 1.0 / 589.3);
            const incidentAngleRad = requestBody.incidentAngleDeg * Math.PI / 180;
            const sinRefracted = Math.sin(incidentAngleRad) / n;
            let angle;
            if (Math.abs(sinRefracted) > 1.0 - 1e-12) {
                angle = 90;
            } else {
                const clamped = Math.max(-1, Math.min(1, sinRefracted));
                angle = Math.asin(clamped) * 180 / Math.PI;
            }
            return {
                wavelengthNm: wl,
                refractiveIndex: n,
                refractedAngleDeg: angle,
                color: this.wavelengthToColor(wl)
            };
        });
    }

    calculateLocalRayPath(incidentAngleRad, refractedAngleDeg, isTIR) {
        const gemHalfHeight = 0.6;
        const entryY = gemHalfHeight;
        const exitY = -gemHalfHeight;

        const startX = -2.5;
        const startY = entryY + 2;
        const dyToEntry = startY - entryY;
        const entryX = startX + Math.tan(incidentAngleRad) * dyToEntry;

        const refractedRad = refractedAngleDeg * Math.PI / 180;
        const dyInside = entryY - exitY;
        const exitX = entryX + Math.tan(refractedRad) * dyInside;

        const exitRad = incidentAngleRad;
        const finalEndY = exitY - 2;
        const dyExit = exitY - finalEndY;
        const finalEndX = exitX + Math.tan(exitRad) * dyExit;

        return [
            {
                startPoint: [startX, startY, 0],
                endPoint: [entryX, entryY, 0],
                segmentType: "入射光"
            },
            {
                startPoint: [entryX, entryY, 0],
                endPoint: [exitX, exitY, 0],
                segmentType: "折射光"
            },
            {
                startPoint: [exitX, exitY, 0],
                endPoint: [finalEndX, finalEndY, 0],
                segmentType: "出射光"
            }
        ];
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

        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }

    updateResults(data) {
        this.resultRefractiveIndex.textContent = data.refractiveIndex.toFixed(4);
        this.resultRefractedAngle.textContent = data.refractedAngleDeg.toFixed(2);
        this.resultCriticalAngle.textContent = data.criticalAngleDeg.toFixed(2);
        this.resultDispersion.textContent = data.dispersion.toFixed(4);

        if (data.totalInternalReflection) {
            this.tirWarning.style.display = 'flex';
        } else {
            this.tirWarning.style.display = 'none';
        }
    }

    onGemChange(callback) {
        this.onGemChange = callback;
    }

    onResult(callback) {
        this.onResult = callback;
    }
}
