import * as THREE from 'three';

export default class Scene3D {
  constructor(canvasId) {
    this.canvasId = canvasId || 'particles';
    this.canvas = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.particles = null;
    this.wireframeObjects = [];
    this.lights = [];
    
    this.mouseTarget = { x: 0, y: 0 };
    this.mouseCurrent = { x: 0, y: 0 };
    this.lerpSpeed = 0.05;
    this.rotationSpeed = 0.002;
  }

  /**
   * Initialize Three.js scene, camera, renderer
   */
  init() {
    this.canvas = document.getElementById(this.canvasId);
    if (!this.canvas) {
      console.warn(`Canvas with ID ${this.canvasId} not found, creating a new canvas element.`);
      this.canvas = document.createElement('canvas');
      this.canvas.id = this.canvasId;
      document.body.insertBefore(this.canvas, document.body.firstChild);
    }

    // Scene
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0a0a0c, 0.0015);

    // Camera
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    this.camera.position.z = 250;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Setup contents
    this.setupLights();
    this.createParticles();
    this.createWireframes();
    this.setupListeners();
  }

  /**
   * Create interactive particle cloud
   */
  createParticles() {
    const particleCount = 1500;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const color1 = new THREE.Color(0x3b82f6); // Tech blue
    const color2 = new THREE.Color(0x10b981); // Tech green
    const colorBg = new THREE.Color(0xffffff); // White

    for (let i = 0; i < particleCount; i++) {
      // Position inside a large sphere/box
      positions[i * 3] = (Math.random() - 0.5) * 600;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 600;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 600;

      // Randomly color them blue, green or white
      const rand = Math.random();
      let mixedColor;
      if (rand < 0.4) {
        mixedColor = color1;
      } else if (rand < 0.7) {
        mixedColor = color2;
      } else {
        mixedColor = colorBg;
      }

      colors[i * 3] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Create a circular texture dynamically
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 16);
    
    const texture = new THREE.CanvasTexture(canvas);

    const material = new THREE.PointsMaterial({
      size: 3,
      vertexColors: true,
      map: texture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  /**
   * Create wireframe logistics networks (nodes, routing paths, boxes)
   */
  createWireframes() {
    const group = new THREE.Group();

    // 1. Central Abstract Logistics Cube / Hub
    const cubeGeo = new THREE.BoxGeometry(60, 60, 60, 3, 3, 3);
    const cubeMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      wireframe: true,
      transparent: true,
      opacity: 0.15
    });
    const mainHub = new THREE.Mesh(cubeGeo, cubeMat);
    group.add(mainHub);

    // 2. Nodes connected inside the Hub
    const nodeCount = 15;
    const nodeGeo = new THREE.SphereGeometry(1.5, 8, 8);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    
    for (let i = 0; i < nodeCount; i++) {
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      // Random coordinates inside the cube bounds
      node.position.set(
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 50
      );
      group.add(node);
    }

    // 3. Surrounding orbital Ring (Represents supply chain network)
    const ringGeo = new THREE.RingGeometry(80, 81, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.25
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);

    this.scene.add(group);
    this.wireframeObjects.push(group);
  }

  /**
   * Set up basic stage lights
   */
  setupLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);
    this.lights.push(ambientLight);

    const pointLight = new THREE.PointLight(0x3b82f6, 1.5, 300);
    pointLight.position.set(100, 100, 100);
    this.scene.add(pointLight);
    this.lights.push(pointLight);
  }

  /**
   * Setup resizing and mouse interactions
   */
  setupListeners() {
    window.addEventListener('resize', this.onResize.bind(this));
    window.addEventListener('mousemove', this.onMouseMove.bind(this));
  }

  /**
   * Event handler for window resize
   */
  onResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  /**
   * Event handler for mouse movement to calculate target parallax
   */
  onMouseMove(e) {
    this.mouseTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouseTarget.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  /**
   * Update rotation, mouse movement smoothing, and animations
   * @param {number} deltaTime - Time difference between frames
   */
  update(deltaTime) {
    // Smoothly interpolate mouse coordinates
    this.mouseCurrent.x += (this.mouseTarget.x - this.mouseCurrent.x) * this.lerpSpeed;
    this.mouseCurrent.y += (this.mouseTarget.y - this.mouseCurrent.y) * this.lerpSpeed;

    // Apply parallax to camera
    this.camera.position.x = this.mouseCurrent.x * 50;
    this.camera.position.y = this.mouseCurrent.y * 50;
    this.camera.lookAt(this.scene.position);

    // Rotate particles
    if (this.particles) {
      this.particles.rotation.y += this.rotationSpeed * 0.5;
      this.particles.rotation.x += this.rotationSpeed * 0.25;
    }

    // Rotate wireframe objects
    this.wireframeObjects.forEach(obj => {
      obj.rotation.y += this.rotationSpeed;
      obj.rotation.x += this.rotationSpeed * 0.5;
    });
  }

  /**
   * Render the frame
   */
  render() {
    this.renderer.render(this.scene, this.camera);
  }

  /**
   * Dispose resources to prevent leaks
   */
  dispose() {
    window.removeEventListener('resize', this.onResize.bind(this));
    window.removeEventListener('mousemove', this.onMouseMove.bind(this));

    if (this.particles) {
      this.scene.remove(this.particles);
      this.particles.geometry.dispose();
      this.particles.material.dispose();
    }

    this.wireframeObjects.forEach(obj => {
      obj.traverse(child => {
        if (child.isMesh) {
          child.geometry.dispose();
          child.material.dispose();
        }
      });
      this.scene.remove(obj);
    });

    this.renderer.dispose();
  }
}
