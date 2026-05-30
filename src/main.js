// NEXUS // SYSTEM CORE INITIATOR

document.addEventListener('DOMContentLoaded', () => {
  console.log('NEXUS // Initializing system...');

  // 1. Custom Lag Cursors
  const cur = document.querySelector('.cursor');
  const ring = document.querySelector('.cursor-ring');
  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let rx = mx;
  let ry = my;

  window.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    if (cur) {
      cur.style.left = mx + 'px';
      cur.style.top = my + 'px';
    }
  });

  function updateRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    if (ring) {
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
    }
    requestAnimationFrame(updateRing);
  }
  updateRing();

  // Cursor expand on interactive elements
  function bindCursorExpand() {
    document.querySelectorAll('a, .pillar, .ht-item').forEach(el => {
      el.addEventListener('mouseenter', () => {
        if (!ring) return;
        ring.style.width = '44px';
        ring.style.height = '44px';
        ring.style.borderColor = 'rgba(0, 229, 255, 0.8)';
      });
      el.addEventListener('mouseleave', () => {
        if (!ring) return;
        ring.style.width = '34px';
        ring.style.height = '34px';
        ring.style.borderColor = 'rgba(192, 68, 240, 0.5)';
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
            ctx.strokeStyle = `rgba(192, 68, 240, ${0.07 * (1 - d / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });
      requestAnimationFrame(loop);
    }
    loop();
  }

  // 3. Robot 3D Perspective Tilt on Mouse Movement
  const robotWrap = document.querySelector('.robot-wrap');
  if (robotWrap) {
    document.addEventListener('mousemove', e => {
      const rx = (e.clientX / window.innerWidth - 0.5) * 20;
      const ry = (e.clientY / window.innerHeight - 0.5) * 20;
      robotWrap.style.transform = `translateY(0) rotate(0deg) perspective(800px) rotateY(${rx * 0.3}deg) rotateX(${-ry * 0.2}deg)`;
    });
  }

  // 4. Navigation Links Router / Section Switching
  const navLinks = document.querySelectorAll('.nav-links a');
  const sections = document.querySelectorAll('.section-view');

  function activateSection(targetId) {
    sections.forEach(section => {
      if (section.id === `section-${targetId}`) {
        section.classList.add('active');
        // Trigger Sobre Mí reveals when section becomes active
        if (targetId === 'sobremi') {
          triggerSobreMiReveals(section);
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

  console.log('NEXUS // System online.');
});

