/* ==========================================================================
   Epic Adcraft — Interactive Space & Earth Orbital Canvas (Mouse-Reactive)
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('hero-space-canvas');
  const hero = document.getElementById('hero');
  if (!canvas || !hero) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let isVisible = true;
  let rafId = null;

  // Normalized mouse state (-1 to +1) with smooth damping
  const pointer = {
    targetX: 0,
    targetY: 0,
    x: 0,
    y: 0,
    rawX: 0.65,
    rawY: 0.45
  };

  // Multi-depth starfield
  const STAR_COUNT = 210;
  const stars = Array.from({ length: STAR_COUNT }, () => {
    const depth = 0.2 + Math.random() * 0.8;
    const tintRoll = Math.random();
    let color = '248, 250, 255';
    if (tintRoll > 0.78) color = '186, 230, 253'; // starlight blue
    else if (tintRoll > 0.62) color = '240, 195, 255'; // cosmic violet

    return {
      nx: Math.random(),
      ny: Math.random(),
      depth,
      radius: 0.55 + depth * 1.25,
      alpha: 0.25 + Math.random() * 0.65,
      twinkleSpeed: 0.8 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      color
    };
  });

  // 3D Earth surface nodes (ocean grid + city-light clusters)
  const EARTH_POINTS = 520;
  const earthNodes = [];
  for (let i = 0; i < EARTH_POINTS; i++) {
    // Fibonacci sphere distribution
    const phi = Math.acos(1 - (2 * (i + 0.5)) / EARTH_POINTS);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;

    // Pseudo-continental clustering via harmonic noise
    const wave =
      Math.sin(theta * 2.1 + phi * 1.4) +
      Math.cos(theta * 3.7 - phi * 2.2) * 0.7 +
      Math.sin(phi * 5.0) * 0.4;
    const isCityCluster = wave > 0.78;
    const isCoastNode = wave > 0.25 && wave <= 0.78;

    earthNodes.push({
      phi,
      theta,
      isCityCluster,
      isCoastNode,
      size: isCityCluster ? 1.55 : isCoastNode ? 1.0 : 0.7,
      twinkleOffset: Math.random() * Math.PI * 2
    });
  }

  // Orbital satellites / signal packets
  const satellites = [
    { angle: 0.4, speed: 0.28, tiltX: 0.36, tiltZ: -0.32, radiusScale: 1.14, color: '#38bdf8' },
    { angle: 2.8, speed: -0.2, tiltX: -0.28, tiltZ: 0.42, radiusScale: 1.24, color: '#e410a8' },
    { angle: 4.9, speed: 0.16, tiltX: 0.18, tiltZ: 0.22, radiusScale: 1.33, color: '#a78bfa' }
  ];

  function resize() {
    const rect = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(320, rect.width);
    height = Math.max(480, rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updatePointer(clientX, clientY) {
    const rect = hero.getBoundingClientRect();
    const rx = (clientX - rect.left) / Math.max(1, rect.width);
    const ry = (clientY - rect.top) / Math.max(1, rect.height);
    pointer.rawX = rx;
    pointer.rawY = ry;
    pointer.targetX = (rx - 0.5) * 2;
    pointer.targetY = (ry - 0.5) * 2;
  }

  window.addEventListener(
    'pointermove',
    (e) => {
      updatePointer(e.clientX, e.clientY);
    },
    { passive: true }
  );

  hero.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches && e.touches[0]) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );

  window.addEventListener('resize', resize, { passive: true });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(hero);
  }

  let startTime = performance.now();

  function drawFrame(now) {
    const elapsed = (now - startTime) * 0.001;

    // Smoothly ease pointer coordinates
    pointer.x += (pointer.targetX - pointer.x) * 0.055;
    pointer.y += (pointer.targetY - pointer.y) * 0.055;

    // 1. Deep space backdrop
    ctx.clearRect(0, 0, width, height);
    const spaceGrad = ctx.createRadialGradient(
      width * (0.68 + pointer.x * 0.05),
      height * (0.46 + pointer.y * 0.05),
      20,
      width * 0.55,
      height * 0.5,
      Math.max(width, height) * 0.95
    );
    spaceGrad.addColorStop(0, '#130c2a');
    spaceGrad.addColorStop(0.42, '#080716');
    spaceGrad.addColorStop(1, '#040408');
    ctx.fillStyle = spaceGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle cosmic nebula band
    const nebulaGrad = ctx.createRadialGradient(
      width * (0.76 - pointer.x * 0.04),
      height * (0.28 - pointer.y * 0.04),
      10,
      width * 0.72,
      height * 0.36,
      width * 0.55
    );
    nebulaGrad.addColorStop(0, 'rgba(165, 2, 168, 0.16)');
    nebulaGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.07)');
    nebulaGrad.addColorStop(1, 'rgba(4, 4, 8, 0)');
    ctx.fillStyle = nebulaGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Parallax Starfield + subtle pointer constellation glow
    const mousePxX = pointer.rawX * width;
    const mousePxY = pointer.rawY * height;

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const sx = ((s.nx * width - pointer.x * 38 * s.depth) + width) % width;
      const sy = ((s.ny * height - pointer.y * 26 * s.depth) + height) % height;
      const twinkle = 0.65 + 0.35 * Math.sin(elapsed * s.twinkleSpeed + s.phase);

      const dx = sx - mousePxX;
      const dy = sy - mousePxY;
      const dist = Math.hypot(dx, dy);
      const proximityBoost = dist < 140 ? (1 - dist / 140) * 0.45 : 0;

      ctx.beginPath();
      ctx.arc(sx, sy, s.radius + proximityBoost * 0.8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.color}, ${Math.min(1, s.alpha * twinkle + proximityBoost)})`;
      ctx.fill();

      if (dist < 115 && s.depth > 0.65) {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(mousePxX, mousePxY);
        ctx.strokeStyle = `rgba(168, 85, 247, ${(1 - dist / 115) * 0.14})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    // 3. Earth Exterior Orbital Sphere (positioned cleanly on the right / horizon)
    const isCompact = width < 960;
    const earthRadius = isCompact ? Math.min(width * 0.62, 270) : Math.min(width * 0.32, height * 0.48, 390);
    const earthX = (isCompact ? width * 0.54 : width * 0.72) - pointer.x * 22;
    const earthY = (isCompact ? height * 0.66 : height * 0.54) - pointer.y * 16;

    // Outer Atmospheric Scatter Halo
    const atmoOuter = ctx.createRadialGradient(
      earthX - earthRadius * 0.18,
      earthY - earthRadius * 0.18,
      earthRadius * 0.86,
      earthX,
      earthY,
      earthRadius * 1.32
    );
    atmoOuter.addColorStop(0, 'rgba(56, 189, 248, 0.38)');
    atmoOuter.addColorStop(0.28, 'rgba(99, 102, 241, 0.22)');
    atmoOuter.addColorStop(0.65, 'rgba(228, 16, 168, 0.08)');
    atmoOuter.addColorStop(1, 'rgba(4, 4, 8, 0)');
    ctx.beginPath();
    ctx.arc(earthX, earthY, earthRadius * 1.32, 0, Math.PI * 2);
    ctx.fillStyle = atmoOuter;
    ctx.fill();

    // Planetary Body (Daylight-to-Night Orbital Shading)
    const planetGrad = ctx.createRadialGradient(
      earthX - earthRadius * 0.46 + pointer.x * 24,
      earthY - earthRadius * 0.44 + pointer.y * 24,
      earthRadius * 0.08,
      earthX + earthRadius * 0.15,
      earthY + earthRadius * 0.15,
      earthRadius * 1.05
    );
    planetGrad.addColorStop(0, '#1e3a8a');
    planetGrad.addColorStop(0.32, '#17153b');
    planetGrad.addColorStop(0.68, '#090818');
    planetGrad.addColorStop(1, '#030308');

    ctx.save();
    ctx.beginPath();
    ctx.arc(earthX, earthY, earthRadius, 0, Math.PI * 2);
    ctx.fillStyle = planetGrad;
    ctx.fill();
    ctx.clip();

    // Rotating 3D Earth Surface Points (Continents + Illuminated City Lights)
    const rotY = elapsed * 0.11 + pointer.x * 0.42;
    const tiltX = 0.26 + pointer.y * 0.22;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(tiltX);
    const sinX = Math.sin(tiltX);

    for (let i = 0; i < earthNodes.length; i++) {
      const node = earthNodes[i];
      const x0 = Math.sin(node.phi) * Math.cos(node.theta);
      const y0 = Math.cos(node.phi);
      const z0 = Math.sin(node.phi) * Math.sin(node.theta);

      // Rotate around Y (spin)
      const x1 = x0 * cosY - z0 * sinY;
      const z1 = x0 * sinY + z0 * cosY;

      // Tilt around X (mouse vertical reactivity)
      const y2 = y0 * cosX - z1 * sinX;
      const z2 = y0 * sinX + z1 * cosX;

      if (z2 <= 0) continue; // Back hemisphere culled

      const px = earthX + x1 * earthRadius * 0.985;
      const py = earthY + y2 * earthRadius * 0.985;
      const fade = Math.pow(z2, 0.7);

      if (node.isCityCluster) {
        const pulse = 0.72 + 0.28 * Math.sin(elapsed * 2.0 + node.twinkleOffset);
        ctx.beginPath();
        ctx.arc(px, py, node.size * (0.85 + z2 * 0.45), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(251, 191, 36, ${0.65 * fade * pulse})`;
        ctx.fill();
      } else if (node.isCoastNode) {
        ctx.beginPath();
        ctx.arc(px, py, node.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56, 189, 248, ${0.42 * fade})`;
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(px, py, node.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(139, 92, 246, ${0.18 * fade})`;
        ctx.fill();
      }
    }

    // Crisp Orbital Atmospheric Rim Highlight inside planet clip
    const rimGrad = ctx.createRadialGradient(
      earthX + earthRadius * 0.14,
      earthY + earthRadius * 0.14,
      earthRadius * 0.78,
      earthX,
      earthY,
      earthRadius
    );
    rimGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    rimGrad.addColorStop(0.84, 'rgba(56, 189, 248, 0.18)');
    rimGrad.addColorStop(0.95, 'rgba(125, 211, 252, 0.62)');
    rimGrad.addColorStop(1, 'rgba(228, 16, 168, 0.45)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(earthX - earthRadius, earthY - earthRadius, earthRadius * 2, earthRadius * 2);
    ctx.restore();

    // 4. Orbital Rings & Satellites around Earth
    for (let sIdx = 0; sIdx < satellites.length; sIdx++) {
      const sat = satellites[sIdx];
      const orbitR = earthRadius * sat.radiusScale;
      const tilt = sat.tiltX + pointer.y * 0.14;
      const rot = sat.tiltZ + pointer.x * 0.12;

      ctx.save();
      ctx.translate(earthX, earthY);
      ctx.rotate(rot);
      ctx.scale(1, Math.max(0.24, Math.abs(Math.sin(tilt)) + 0.24));

      ctx.beginPath();
      ctx.arc(0, 0, orbitR, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const a = sat.angle + elapsed * sat.speed;
      const sx = Math.cos(a) * orbitR;
      const sy = Math.sin(a) * orbitR;

      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = sat.color;
      ctx.shadowColor = sat.color;
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.restore();
    }

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame((t) => {
        if (isVisible && !document.hidden) {
          drawFrame(t);
        } else {
          rafId = requestAnimationFrame(loopWait);
        }
      });
    }
  }

  function loopWait(t) {
    if (isVisible && !document.hidden) {
      drawFrame(t);
    } else {
      rafId = requestAnimationFrame(loopWait);
    }
  }

  resize();
  drawFrame(performance.now());

  window.addEventListener('beforeunload', () => {
    if (rafId) cancelAnimationFrame(rafId);
  });
});
