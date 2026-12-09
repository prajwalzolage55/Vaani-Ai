/**
 * Sthāna Diagram - Interactive Human Vocal Tract Cross-Section SVG
 * Visualizes the Classical Places of Articulation (Pāṇinīya Śikṣā):
 * 1. Kaṇṭha (Throat / Velum)
 * 2. Tālu (Hard Palate)
 * 3. Mūrdhā (Roof / Dome of Palate)
 * 4. Danta (Upper Teeth)
 * 5. Oṣṭha (Lips)
 * 6. Nāsikā (Nasal Cavity)
 * 7. Dantoṣṭha (Teeth & Lips)
 * plus combined Kaṇṭhatālavya and Kaṇṭhoṣṭhya.
 */

const SthanaDiagram = (function() {
  let svgRoot = null;
  let bannerTitleId = "sthana-banner-name";
  let bannerSutraId = "sthana-banner-sutra";

  const KEY_ALIASES = {
    "dantoṣṭhya": "dantoshthya",
    "dantoshthya": "dantoshthya",
    "kanthatālavya": "kanthatalavya",
    "kanthatalavya": "kanthatalavya",
    "kanthoṣṭhya": "kanthoshthya",
    "kanthoshthya": "kanthoshthya",
    "nasika": "nasikya",
    "nasikya": "nasikya"
  };

  function normalizeKey(rawKey) {
    const lower = (rawKey || "kanthya").toLowerCase().trim();
    return KEY_ALIASES[lower] || lower;
  }

  // Coordinates for Sthānas on a 500x380 SVG canvas
  const STHANA_COORDS = {
    kanthya: { x: 195, y: 255, name: "कण्ठ्य (Kaṇṭhya - Throat/Velum)", sutra: "अकुहविसर्जनीयानां कण्ठः" },
    talavya: { x: 260, y: 155, name: "तालव्य (Tālavya - Hard Palate)", sutra: "इचुयशानां तालु" },
    murdhanya: { x: 320, y: 145, name: "मूर्धन्य (Mūrdhanya - Palate Dome)", sutra: "ऋटुरषाणां मूर्धा" },
    dantya: { x: 378, y: 190, name: "दन्त्य (Dantya - Upper Teeth)", sutra: "ऌतुलसानां दन्ताः" },
    oshthya: { x: 425, y: 215, name: "ओष्ठ्य (Oṣṭhya - Lips)", sutra: "उपूपध्मानीयानामोष्ठौ" },
    nasikya: { x: 335, y: 112, name: "नासिक्य (Nāsikya - Nasal Cavity)", sutra: "ञमङणननां नासिका च" },
    dantoshthya: { x: 400, y: 222, name: "दन्तोष्ठ्य (Dantoṣṭhya - Teeth & Lips)", sutra: "वकारस्य दन्तोष्ठम्" },
    kanthatalavya: { x: 228, y: 205, name: "कण्ठतालव्य (Kaṇṭhatālavya - Throat & Palate)", sutra: "एदैतोः कण्ठतालु", markers: ["kanthya", "talavya"] },
    kanthoshthya: { x: 310, y: 235, name: "कण्ठोष्ठ्य (Kaṇṭhoṣṭhya - Throat & Lips)", sutra: "ओदौतोः कण्ठोष्ठम्", markers: ["kanthya", "oshthya"] }
  };

  // Tongue curve paths for each articulation posture
  const TONGUE_PATHS = {
    neutral: "M 180 290 Q 220 280 260 250 Q 300 230 330 225 Q 360 230 380 250 L 320 320 Q 240 330 180 290 Z",
    dantya: "M 180 290 Q 220 280 260 240 Q 310 210 368 194 Q 374 198 370 215 L 320 320 Q 240 330 180 290 Z",
    murdhanya: "M 180 290 Q 220 280 250 230 Q 280 180 310 155 Q 318 160 305 185 L 320 320 Q 240 330 180 290 Z",
    talavya: "M 180 290 Q 210 260 255 172 Q 280 170 320 195 Q 350 220 360 240 L 320 320 Q 240 330 180 290 Z",
    kanthya: "M 180 290 Q 200 230 215 210 Q 230 230 270 245 Q 320 240 350 250 L 320 320 Q 240 330 180 290 Z",
    oshthya: "M 180 290 Q 220 280 260 255 Q 310 245 350 240 Q 375 240 385 245 L 320 320 Q 240 330 180 290 Z",
    nasikya: "M 180 290 Q 215 270 255 235 Q 295 215 335 218 Q 365 224 378 242 L 320 320 Q 240 330 180 290 Z",
    dantoshthya: "M 180 290 Q 220 280 260 250 Q 310 238 355 232 Q 382 225 392 228 L 320 320 Q 240 330 180 290 Z",
    kanthatalavya: "M 180 290 Q 205 235 245 188 Q 280 182 320 208 Q 350 225 365 245 L 320 320 Q 240 330 180 290 Z",
    kanthoshthya: "M 180 290 Q 202 235 225 220 Q 270 240 325 242 Q 365 242 385 246 L 320 320 Q 240 330 180 290 Z"
  };

  function createSVG() {
    return `
      <svg id="vocal-tract-svg" viewBox="0 0 500 380" class="sthana-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pāṇinian vocal tract place of articulation diagram">
        <defs>
          <linearGradient id="tongueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#E57373" />
            <stop offset="100%" stop-color="#C62828" />
          </linearGradient>
          <filter id="glowGold" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <rect width="100%" height="100%" fill="transparent" />

        <!-- Outer Facial Profile & Throat Silhouette -->
        <path d="M 280 40 
                 Q 330 50 370 85 
                 Q 400 115 410 145 
                 Q 425 170 415 185 
                 Q 440 200 445 215
                 Q 440 225 425 228
                 Q 445 240 435 260
                 Q 415 285 390 295
                 Q 370 330 350 360
                 L 150 360
                 L 150 300
                 Q 160 240 180 200
                 Q 210 130 250 70
                 Z" 
              fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2" />

        <!-- Nasal Cavity (Nāsikā) -->
        <path id="zone-nasikya" d="M 320 80 Q 370 85 385 130 Q 350 145 300 140 Q 280 110 320 80 Z" 
              fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.5" />
        <text x="325" y="110" font-family="'Eczar', serif" font-size="11" font-weight="700" fill="#64748B" text-anchor="middle">नासिक्य</text>

        <!-- Hard & Soft Palate Contour -->
        <path d="M 175 285 
                 Q 185 240 210 200
                 Q 250 140 315 142
                 Q 360 145 380 180
                 L 380 200" 
              fill="none" stroke="#475569" stroke-width="3" stroke-linecap="round" />

        <!-- Upper Teeth (Danta) -->
        <path id="zone-dantya-teeth" d="M 374 180 L 378 198 L 386 198 L 383 180 Z" 
              fill="#FFFFFF" stroke="#0F172A" stroke-width="1.8" />

        <!-- Upper & Lower Lips (Oṣṭha) -->
        <path id="upper-lip" d="M 405 200 Q 435 208 425 218 L 398 215 Z" fill="#F87171" stroke="#DC2626" stroke-width="1.5" />
        <path id="lower-lip" d="M 400 230 Q 430 232 420 248 L 392 242 Z" fill="#F87171" stroke="#DC2626" stroke-width="1.5" />

        <!-- Pharynx / Vocal Cords -->
        <path d="M 160 350 Q 175 300 180 260 Q 185 220 200 180" 
              fill="none" stroke="#E65100" stroke-width="2" stroke-dasharray="4,4" opacity="0.6" />
        <text x="145" y="315" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="700" fill="#E65100">स्वरतन्त्री (Glottis)</text>

        <!-- Dynamic Tongue (Jihvā) -->
        <path id="sthana-tongue" d="${TONGUE_PATHS.neutral}" 
              fill="url(#tongueGrad)" stroke="#DC2626" stroke-width="2.2" 
              style="transition: all 0.45s cubic-bezier(0.4, 0, 0.2, 1);" />

        <!-- 1. Kaṇṭhya -->
        <g id="marker-kanthya" class="sthana-marker" transform="translate(195, 255)">
          <circle class="ring-pulse" r="14" fill="#E65100" opacity="0.2" />
          <circle class="core-dot" r="7" fill="#E65100" stroke="#FFF" stroke-width="2" />
          <text x="-10" y="24" font-family="'Eczar', serif" font-size="13" font-weight="700" fill="#0F172A" text-anchor="end">१. कण्ठ्य</text>
        </g>

        <!-- 2. Tālavya -->
        <g id="marker-talavya" class="sthana-marker" transform="translate(260, 155)">
          <circle class="ring-pulse" r="14" fill="#E65100" opacity="0.2" />
          <circle class="core-dot" r="7" fill="#E65100" stroke="#FFF" stroke-width="2" />
          <text x="0" y="-12" font-family="'Eczar', serif" font-size="13" font-weight="700" fill="#0F172A" text-anchor="middle">२. तालव्य</text>
        </g>

        <!-- 3. Mūrdhanya -->
        <g id="marker-murdhanya" class="sthana-marker" transform="translate(320, 145)">
          <circle class="ring-pulse" r="14" fill="#E65100" opacity="0.2" />
          <circle class="core-dot" r="7" fill="#E65100" stroke="#FFF" stroke-width="2" />
          <text x="5" y="-12" font-family="'Eczar', serif" font-size="13" font-weight="700" fill="#0F172A" text-anchor="middle">३. मूर्धन्य</text>
        </g>

        <!-- 4. Dantya -->
        <g id="marker-dantya" class="sthana-marker" transform="translate(378, 190)">
          <circle class="ring-pulse" r="14" fill="#E65100" opacity="0.2" />
          <circle class="core-dot" r="7" fill="#E65100" stroke="#FFF" stroke-width="2" />
          <text x="20" y="14" font-family="'Eczar', serif" font-size="13" font-weight="700" fill="#0F172A">४. दन्त्य</text>
        </g>

        <!-- 5. Oṣṭhya -->
        <g id="marker-oshthya" class="sthana-marker" transform="translate(425, 215)">
          <circle class="ring-pulse" r="14" fill="#E65100" opacity="0.2" />
          <circle class="core-dot" r="7" fill="#E65100" stroke="#FFF" stroke-width="2" />
          <text x="18" y="5" font-family="'Eczar', serif" font-size="13" font-weight="700" fill="#0F172A">५. ओष्ठ्य</text>
        </g>

        <!-- 6. Nāsikya -->
        <g id="marker-nasikya" class="sthana-marker" transform="translate(335, 118)">
          <circle class="ring-pulse" r="11" fill="#E65100" opacity="0.18" />
          <circle class="core-dot" r="5.5" fill="#E65100" stroke="#FFF" stroke-width="1.8" />
        </g>

        <!-- 7. Dantoṣṭhya -->
        <g id="marker-dantoshthya" class="sthana-marker" transform="translate(400, 222)">
          <circle class="ring-pulse" r="11" fill="#E65100" opacity="0.18" />
          <circle class="core-dot" r="5.5" fill="#E65100" stroke="#FFF" stroke-width="1.8" />
        </g>

        <!-- Comparison Arrow Container -->
        <g id="comparison-arrow-layer"></g>
      </svg>
    `;
  }

  function init(containerId, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;
    if (options.bannerTitleId) bannerTitleId = options.bannerTitleId;
    if (options.bannerSutraId) bannerSutraId = options.bannerSutraId;
    container.innerHTML = createSVG();
    svgRoot = container.querySelector("#vocal-tract-svg");
  }

  function setMarkerState(markerEl, color, active = true) {
    if (!markerEl) return;
    const dot = markerEl.querySelector(".core-dot");
    const pulse = markerEl.querySelector(".ring-pulse");
    if (dot) {
      dot.setAttribute("fill", color);
      dot.setAttribute("r", active ? "9" : "6.5");
    }
    if (pulse) {
      pulse.setAttribute("fill", color);
      pulse.setAttribute("opacity", active ? "0.6" : "0.18");
      if (active) pulse.setAttribute("filter", "url(#glowGold)");
      else pulse.removeAttribute("filter");
    }
  }

  function highlight(sthanaKey, customLabel) {
    if (!svgRoot) return;

    const key = normalizeKey(sthanaKey);

    // Reset all markers
    svgRoot.querySelectorAll(".sthana-marker").forEach(m => {
      setMarkerState(m, "#E65100", false);
    });

    // Clear comparison arrows
    const arrowLayer = svgRoot.querySelector("#comparison-arrow-layer");
    if (arrowLayer) arrowLayer.innerHTML = "";

    const meta = STHANA_COORDS[key] || { name: sthanaKey || key, sutra: "" };
    const markerKeys = meta.markers || [key];
    markerKeys.forEach(mk => {
      const marker = svgRoot.querySelector(`#marker-${mk}`);
      setMarkerState(marker, "#EA580C", true);
    });

    // Morph the tongue to the appropriate posture
    const tongue = svgRoot.querySelector("#sthana-tongue");
    if (tongue) {
      const targetPath = TONGUE_PATHS[key] || TONGUE_PATHS.neutral;
      tongue.setAttribute("d", targetPath);
    }

    // Update label banner if present
    const bannerTitle = document.getElementById(bannerTitleId);
    const bannerSutra = document.getElementById(bannerSutraId);
    if (bannerTitle) bannerTitle.textContent = customLabel || meta.name;
    if (bannerSutra) bannerSutra.textContent = meta.sutra || "";
  }

  function compare(expectedSthana, heardSthana) {
    if (!svgRoot) return;

    const expKey = normalizeKey(expectedSthana);
    const hrdKey = normalizeKey(heardSthana);

    highlight(expKey);

    const expMeta = STHANA_COORDS[expKey];
    const expMarkerKeys = (expMeta && expMeta.markers) ? expMeta.markers : [expKey];
    expMarkerKeys.forEach(mk => {
      setMarkerState(svgRoot.querySelector(`#marker-${mk}`), "#059669", true);
    });

    const hrdMeta = STHANA_COORDS[hrdKey];
    const hrdMarkerKeys = (hrdMeta && hrdMeta.markers) ? hrdMeta.markers : [hrdKey];
    if (hrdKey && hrdKey !== expKey) {
      hrdMarkerKeys.forEach(mk => {
        setMarkerState(svgRoot.querySelector(`#marker-${mk}`), "#DC2626", true);
      });

      const arrowLayer = svgRoot.querySelector("#comparison-arrow-layer");
      const start = STHANA_COORDS[hrdKey];
      const end = STHANA_COORDS[expKey];

      if (arrowLayer && start && end) {
        arrowLayer.innerHTML = `
          <defs>
            <marker id="arrowHead" markerWidth="8" markerHeight="8" refX="5" refY="3" orient="auto">
              <path d="M0,0 L0,6 L6,3 z" fill="#059669" />
            </marker>
          </defs>
          <path d="M ${start.x} ${start.y} Q ${(start.x + end.x)/2} ${Math.min(start.y, end.y) - 25} ${end.x} ${end.y}"
                fill="none" stroke="#059669" stroke-width="3" stroke-dasharray="6,4"
                marker-end="url(#arrowHead)" />
          <text x="${(start.x + end.x)/2}" y="${Math.min(start.y, end.y) - 30}" 
                fill="#059669" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="800" text-anchor="middle">
            स्थानान्तरणम् (Shift Tongue Here)
          </text>
        `;
      }
    }
  }

  return {
    init,
    highlight,
    compare
  };
})();
