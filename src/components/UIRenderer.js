import DOMUtils from '../utils/DOMUtils';
import AnimationFrameLoop from '../utils/AnimationFrameLoop';

export default class UIRenderer {
  /**
   * @param {HTMLElement} container - DOM Container to render sections
   * @param {DataManager} dataManager - Data manager containing JSON data
   */
  constructor(container, dataManager) {
    this.container = container;
    this.dataManager = dataManager;
    
    // Carousel state
    this.carousel = DOMUtils.query('#carousel');
    this.panels = DOMUtils.queryAll('.panel');
    this.currentIndex = 0;
    this.rotationY = 0;
    this.targetRotationY = 0;
    this.isDragging = false;
    this.startX = 0;
    this.currentX = 0;
    
    // Bind methods
    this._handlePanelClick = this._handlePanelClick.bind(this);
    this._handleMouseDown = this._handleMouseDown.bind(this);
    this._handleMouseMove = this._handleMouseMove.bind(this);
    this._handleMouseUp = this._handleMouseUp.bind(this);
    this._handleTouchStart = this._handleTouchStart.bind(this);
    this._handleTouchMove = this._handleTouchMove.bind(this);
  }

  /**
   * Render dynamic contents and setup DOM interfaces
   */
  render() {
    // 1. If container is present, we can mount sections dynamically
    if (this.container) {
      this.container.innerHTML = ''; // Clear container
      
      const nav = this.createNavigation();
      const hero = this.createHero();
      const about = this.createAbout();
      const projects = this.createProjects();
      const skills = this.createSkills();
      const experience = this.createExperience();
      const contact = this.createContact();
      const footer = this.createFooter();

      if (nav) this.container.appendChild(nav);
      if (hero) this.container.appendChild(hero);
      if (about) this.container.appendChild(about);
      if (projects) this.container.appendChild(projects);
      if (skills) this.container.appendChild(skills);
      if (experience) this.container.appendChild(experience);
      if (contact) this.container.appendChild(contact);
      if (footer) this.container.appendChild(footer);
    }

    // 2. Initialize 3D Carousel interactions
    this.setupCarousel();
    
    // 3. Set up animations and listeners
    this.setupRevealAnimation();
    this.setupScrollListener();
    this.setupSmoothScroll();
  }

  /**
   * Set up 3D carousel properties and event listeners
   */
  setupCarousel() {
    if (!this.carousel || this.panels.length === 0) return;

    // Arrange panels in a circle/cylinder
    const count = this.panels.length;
    const radius = 280; // Distance from center
    const angleStep = 360 / count;

    this.panels.forEach((panel, i) => {
      const angle = i * angleStep;
      panel.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`;
      
      // Bind click handler
      DOMUtils.on(panel, 'click', (e) => this._handlePanelClick(i, e));
    });

    // Bind nav item clicks
    const navItems = DOMUtils.queryAll('.nav-item');
    navItems.forEach((navItem, i) => {
      DOMUtils.on(navItem, 'click', () => {
        this.focusPanel(i);
      });
    });

    // Mark initial active panel
    this.updateActivePanel();

    // Bind dragging events
    const scene = DOMUtils.query('#scene') || document.body;
    DOMUtils.on(scene, 'mousedown', this._handleMouseDown);
    DOMUtils.on(scene, 'mousemove', this._handleMouseMove);
    DOMUtils.on(window, 'mouseup', this._handleMouseUp);
    
    DOMUtils.on(scene, 'touchstart', this._handleTouchStart);
    DOMUtils.on(scene, 'touchmove', this._handleTouchMove);
    DOMUtils.on(window, 'touchend', this._handleMouseUp);

    // Initial frame tick
    this.tickCarousel();
  }

  /**
   * Handle panel selection on click
   */
  _handlePanelClick(index, e) {
    // Avoid triggering click during drag
    if (this.isDragging && Math.abs(this.currentX - this.startX) > 10) return;
    
    this.focusPanel(index);
  }

  /**
   * Focus a specific panel index
   * @param {number} index 
   */
  focusPanel(index) {
    const count = this.panels.length;
    this.currentIndex = index;
    
    // Calculate the shortest rotation angle
    const angleStep = 360 / count;
    this.targetRotationY = -index * angleStep;
    
    this.updateActivePanel();
  }

  /**
   * Set 'active' class on current focused panel
   */
  updateActivePanel() {
    this.panels.forEach((panel, i) => {
      if (i === this.currentIndex) {
        DOMUtils.addClass(panel, 'active');
      } else {
        DOMUtils.removeClass(panel, 'active');
      }
    });

    const navItems = DOMUtils.queryAll('.nav-item');
    navItems.forEach((navItem, i) => {
      if (i === this.currentIndex) {
        DOMUtils.addClass(navItem, 'active');
      } else {
        DOMUtils.removeClass(navItem, 'active');
      }
    });
  }

  /**
   * Dragging handlers
   */
  _handleMouseDown(e) {
    this.isDragging = true;
    this.startX = e.clientX;
    this.currentX = e.clientX;
  }

  _handleMouseMove(e) {
    if (!this.isDragging) return;
    this.currentX = e.clientX;
    const deltaX = this.currentX - this.startX;
    
    // Adjust target rotation based on drag distance
    this.targetRotationY += deltaX * 0.15;
    this.startX = this.currentX; // Update start location
  }

  _handleMouseUp() {
    if (!this.isDragging) return;
    this.isDragging = false;
    
    // Snap to nearest panel angle
    const count = this.panels.length;
    const angleStep = 360 / count;
    
    // Find closest index
    const relativeRotation = this.targetRotationY % 360;
    let closestIndex = Math.round(-this.targetRotationY / angleStep) % count;
    if (closestIndex < 0) closestIndex += count;
    
    this.currentIndex = closestIndex;
    this.targetRotationY = -closestIndex * angleStep;
    this.updateActivePanel();
  }

  _handleTouchStart(e) {
    if (e.touches.length > 0) {
      this.isDragging = true;
      this.startX = e.touches[0].clientX;
      this.currentX = e.touches[0].clientX;
    }
  }

  _handleTouchMove(e) {
    if (!this.isDragging || e.touches.length === 0) return;
    this.currentX = e.touches[0].clientX;
    const deltaX = this.currentX - this.startX;
    
    this.targetRotationY += deltaX * 0.25;
    this.startX = this.currentX;
  }

  /**
   * Update frame interpolation loop for carousel rotation
   */
  tickCarousel() {
    this.rotationY = AnimationFrameLoop.lerp(this.rotationY, this.targetRotationY, 0.1);
    if (this.carousel) {
      this.carousel.style.transform = `translate(-50%, -50%) translateZ(-400px) rotateY(${this.rotationY}deg)`;
    }
    requestAnimationFrame(() => this.tickCarousel());
  }

  /**
   * Dynamic template generation functions
   */
  createNavigation() {
    const header = document.createElement('header');
    const heroData = this.dataManager.get('hero');
    if (!heroData) return null;

    header.innerHTML = `
      <h1>${heroData.name}</h1>
      <h2>${heroData.role}</h2>
      <p class="tagline">${heroData.description}</p>
    `;
    return header;
  }

  createHero() {
    const heroData = this.dataManager.get('hero');
    if (!heroData || !heroData.stats) return null;

    const section = document.createElement('section');
    section.className = 'hero-section reveal';
    
    let statsHTML = '';
    heroData.stats.forEach(stat => {
      statsHTML += `
        <div class="stat-card">
          <div class="stat-value">${stat.value}</div>
          <div class="stat-label">${stat.label}</div>
        </div>
      `;
    });

    section.innerHTML = `
      <div class="stats-container">
        ${statsHTML}
      </div>
    `;
    return section;
  }

  createAbout() {
    const aboutData = this.dataManager.get('about');
    if (!aboutData) return null;

    const section = document.createElement('section');
    section.className = 'about-section reveal';
    
    let paragraphsHTML = '';
    aboutData.paragraphs.forEach(para => {
      paragraphsHTML += `<p class="descripcion">${para}</p>`;
    });

    section.innerHTML = `
      <h2>${aboutData.title}</h2>
      <div class="about-content">
        ${paragraphsHTML}
      </div>
    `;
    return section;
  }

  createProjects() {
    const projectsData = this.dataManager.get('projects');
    if (!projectsData) return null;

    const section = document.createElement('section');
    section.className = 'proyectos reveal';
    
    let itemsHTML = '';
    projectsData.items.forEach(item => {
      let tagsHTML = '';
      item.tags.forEach(tag => {
        tagsHTML += `<span>${tag}</span>`;
      });

      itemsHTML += `
        <div class="tarjeta-proyecto" id="proj-${item.id}">
          <span class="badge">PROYECTO</span>
          <h3>${item.title}</h3>
          <p class="descripcion">${item.description}</p>
          <div class="tags">
            ${tagsHTML}
          </div>
        </div>
      `;
    });

    section.innerHTML = `
      <h2>${projectsData.title}</h2>
      ${itemsHTML}
    `;
    return section;
  }

  createSkills() {
    const skillsData = this.dataManager.get('skills');
    if (!skillsData) return null;

    const section = document.createElement('section');
    section.className = 'skills-section reveal';

    let listHTML = '';
    skillsData.items.forEach(skill => {
      listHTML += `
        <div class="skill-bar-wrapper">
          <div class="skill-info">
            <span>${skill.name}</span>
            <span>${skill.percentage}%</span>
          </div>
          <div class="skill-bar-outer">
            <div class="skill-bar-inner" style="width: ${skill.percentage}%"></div>
          </div>
        </div>
      `;
    });

    return section;
  }

  createExperience() {
    return null; // Add dynamic render templates if requested
  }

  createContact() {
    return null;
  }

  createFooter() {
    return null;
  }

  /**
   * Setup reveal classes animation based on viewport scroll
   */
  setupRevealAnimation() {
    const reveals = DOMUtils.queryAll('.reveal');
    
    const checkReveal = () => {
      reveals.forEach(el => {
        const windowHeight = window.innerHeight;
        const elementTop = el.getBoundingClientRect().top;
        const elementVisible = 150;

        if (elementTop < windowHeight - elementVisible) {
          DOMUtils.addClass(el, 'active');
        } else {
          DOMUtils.removeClass(el, 'active');
        }
      });
    };

    window.addEventListener('scroll', checkReveal);
    // Initial check
    setTimeout(checkReveal, 300);
  }

  setupScrollListener() {
    // Add additional scroll reactivity if necessary
  }

  setupSmoothScroll() {
    // Smooth scroll for anchor tags
    DOMUtils.queryAll('a[href^="#"]').forEach(anchor => {
      DOMUtils.on(anchor, 'click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const target = DOMUtils.query(targetId);
        if (target) {
          target.scrollIntoView({
            behavior: 'smooth'
          });
        }
      });
    });
  }
}
