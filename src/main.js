// NEXUS // SYSTEM CORE INITIATOR

document.addEventListener('DOMContentLoaded', () => {
  gsap.registerPlugin(ScrollTrigger);
  console.log('NEXUS // Initializing system...');

  // 1. GSAP Custom Cursors
  const dot = document.getElementById('cdot');
  const ring = document.getElementById('cring');
  let rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    gsap.to(dot, { x: e.clientX, y: e.clientY, duration: 0.08 });
    rx += (e.clientX - rx) * 0.1;
    ry += (e.clientY - ry) * 0.1;
  });

  (function loop() {
    gsap.set(ring, { x: rx, y: ry });
    requestAnimationFrame(loop);
  })();

  // Legacy cursor hide
  document.querySelectorAll('.cursor, .cursor-ring').forEach(el => el.style.display = 'none');

  // Cursor expand on interactive elements
  function bindCursorExpand() {
    document.querySelectorAll('a, button, .pillar, .ht-item, .proyecto-card, .services-list li, [class*="card"], [class*="item"]').forEach(el => {
      el.addEventListener('mouseenter', () => {
        gsap.to(ring, { scale: 2, borderColor: 'rgba(201,168,76,0.8)', duration: 0.3 });
      });
      el.addEventListener('mouseleave', () => {
        gsap.to(ring, { scale: 1, borderColor: 'rgba(201,168,76,0.4)', duration: 0.3 });
      });
    });
  }
  bindCursorExpand();

  // 2. Interactive Background Canvas Particle Network
  const canvas = document.getElementById('c');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let W, H;
    let pts = [];

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      pts = [];
      const density = Math.min(Math.floor((W * H) / 15000), 70);
      for (let i = 0; i < density; i++) {
        pts.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4
        });
      }
    }

    window.addEventListener('resize', resize);
    resize();

    function loop() {
      ctx.clearRect(0, 0, W, H);
      pts.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;

        pts.forEach(o => {
          const d = Math.hypot(p.x - o.x, p.y - o.y);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(o.x, o.y);
            ctx.strokeStyle = `rgba(201, 168, 76, ${0.05 * (1 - d / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });
      requestAnimationFrame(loop);
    }
    loop();
  }

  // 3. Geodesic Sphere — replaces robot SVG
  (function initGeodesicSphere() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    const container = canvas.parentElement;
    let W = container.clientWidth;
    let H = container.clientHeight;
    if (W < 1) W = window.innerWidth / 2;
    if (H < 1) H = window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 1000);
    camera.position.set(0, 1.5, 10);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // ── Fibonacci sphere: 48 gold nodes ──
    const N = 48, R = 4;
    const pos = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const rAtY = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      pos.push(new THREE.Vector3(
        Math.cos(theta) * rAtY * R,
        y * R,
        Math.sin(theta) * rAtY * R
      ));
    }

    const sphereGroup = new THREE.Group();
    scene.add(sphereGroup);

    // Nodes
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0xC9A84C });
    const nodeGeo = new THREE.SphereGeometry(0.08, 8, 8);
    pos.forEach(p => {
      const m = new THREE.Mesh(nodeGeo, nodeMat);
      m.position.copy(p);
      sphereGroup.add(m);
    });

    // Connections
    const connMat = new THREE.LineBasicMaterial({ color: 0xC9A84C, transparent: true, opacity: 0.12 });
    const edges = [];
    pos.forEach((p1, i) => {
      pos.forEach((p2, j) => {
        if (j <= i) return;
        if (p1.distanceTo(p2) < 2.2) {
          edges.push({ from: i, to: j });
          const g = new THREE.BufferGeometry().setFromPoints([p1, p2]);
          sphereGroup.add(new THREE.Line(g, connMat));
        }
      });
    });

    // Traveling particles (18)
    const partMat = new THREE.MeshBasicMaterial({ color: 0xE8C96A });
    const partGeo = new THREE.SphereGeometry(0.05, 4, 4);
    const particles = [];
    for (let i = 0; i < 18; i++) {
      const edge = edges[Math.floor(Math.random() * edges.length)];
      if (!edge) continue;
      const m = new THREE.Mesh(partGeo, partMat.clone());
      m.position.copy(pos[edge.from].clone().lerp(pos[edge.to], Math.random()));
      sphereGroup.add(m);
      particles.push({
        mesh: m, edge,
        t: Math.random(),
        speed: 0.003 + Math.random() * 0.005,
        delay: Math.random() * 150
      });
    }

    // Orbital rings (3)
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xC9A84C, transparent: true, opacity: 0.06,
      side: THREE.DoubleSide, wireframe: true
    });
    const rings = [
      { rx: 0, ry: 0, r: 4.8 },
      { rx: Math.PI / 3, ry: Math.PI / 4, r: 5.2 },
      { rx: Math.PI / 1.5, ry: -Math.PI / 3, r: 4.6 }
    ].map(cfg => {
      const g = new THREE.TorusGeometry(cfg.r, 0.015, 16, 80);
      const m = new THREE.Mesh(g, ringMat);
      m.rotation.x = cfg.rx;
      m.rotation.y = cfg.ry;
      scene.add(m);
      return m;
    });

    // Pulsing core
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xC9A84C });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), coreMat);
    sphereGroup.add(core);

    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xC9A84C, transparent: true, opacity: 0.2
    });
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 16), glowMat);
    sphereGroup.add(glow);

    // Mouse tracking
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    canvas.style.pointerEvents = 'none';
    document.addEventListener('mousemove', e => {
      const rect = container.getBoundingClientRect();
      mouse.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.ty = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    });

    // Animation loop
    let frame = 0;
    function animate() {
      requestAnimationFrame(animate);
      frame++;

      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      sphereGroup.rotation.x = mouse.y * 0.4;
      sphereGroup.rotation.y = mouse.x * 0.4;
      sphereGroup.rotation.z = mouse.x * 0.1;

      rings[0].rotation.z += 0.004;
      rings[1].rotation.x += 0.002;
      rings[1].rotation.y += 0.003;
      rings[2].rotation.z -= 0.003;
      rings[2].rotation.x += 0.003;

      const pulse = 1 + Math.sin(frame * 0.025) * 0.2;
      core.scale.set(pulse, pulse, pulse);
      glow.scale.set(pulse * 1.3, pulse * 1.3, pulse * 1.3);
      glowMat.opacity = 0.15 + Math.sin(frame * 0.025) * 0.1;

      particles.forEach(p => {
        if (p.delay > 0) { p.delay--; return; }
        p.t += p.speed;
        if (p.t >= 1) {
          p.t = 0;
          const next = edges.filter(e => e.from === p.edge.to || e.to === p.edge.to);
          if (next.length) {
            p.edge = next[Math.floor(Math.random() * next.length)];
            p.speed = 0.003 + Math.random() * 0.005;
          }
        }
        p.mesh.position.lerpVectors(pos[p.edge.from], pos[p.edge.to], p.t);
      });

      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w < 1 || h < 1) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
  })();

  // 4. Navigation Links Router / Section Switching
  const navLinks = document.querySelectorAll('.nav-links a');
  const sections = document.querySelectorAll('.section-view');

  function activateSection(targetId) {
    sections.forEach(section => {
      if (section.id === `section-${targetId}`) {
        section.classList.add('active');
        if (targetId === 'sobremi') {
          triggerSobreMiReveals(section);
        }
        if (targetId === 'proyectos') {
          triggerProyectosReveals(section);
        }
      } else {
        section.classList.remove('active');
      }
    });
    navLinks.forEach(l => {
      l.classList.toggle('active', l.getAttribute('data-target') === targetId);
    });
  }

  navLinks.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const targetId = link.getAttribute('data-target');
      activateSection(targetId);
    });
  });

  // 5. Sobre Mí: Scroll Reveal with IntersectionObserver
  function triggerSobreMiReveals(section) {
    // Force-show intro band elements immediately (they are in view on load)
    setTimeout(() => {
      section.querySelectorAll('.intro-left, .intro-right, .reveal-left, .reveal-right').forEach(el => {
        el.classList.add('visible');
      });
    }, 200);

    // Use viewport-based observer (root: null) so it works with the scrollable section
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1, root: null });

    section.querySelectorAll('.reveal').forEach((el, i) => {
      el.style.transitionDelay = (i * 0.08) + 's';
      obs.observe(el);
    });

    // Re-bind cursor expand for pillar and timeline cards
    bindCursorExpand();
  }

  // 6. Proyectos: Scroll Reveal with IntersectionObserver
  function triggerProyectosReveals(section) {
    setTimeout(() => {
      section.querySelectorAll('.proyectos-header').forEach(el => {
        el.classList.add('visible');
      });
    }, 200);

    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1, root: null });

    section.querySelectorAll('.reveal-project').forEach((el, i) => {
      el.style.transitionDelay = (i * 0.08) + 's';
      obs.observe(el);
    });

    bindCursorExpand();
  }

  // 7. GSAP Hero Entrance Animation
  const heroTL = gsap.timeline({ delay: 0.5 });
  heroTL
    .fromTo('.big-name .l1', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' })
    .fromTo('.big-name .l2', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, '-=0.6')
    .fromTo('.subtitle', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, '-=0.3');

  console.log('NEXUS // System online.');
});

