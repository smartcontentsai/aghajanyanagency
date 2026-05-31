/**
 * AGHAJANYANS AGENCY - INTERACTIVE THREE.JS AND LAYOUT ANIMATION RIG
 */

class AgencyStateEngine {
    constructor() {
        this.currentPanel = 0;
        this.totalPanels = 5;
        this.isAnimating = false;
        this.listeners = new Set();
        this.touchStart = 0;
        this.touchEnd = 0;
    }
    subscribe(cb) { this.listeners.add(cb); }
    notify(data) { this.listeners.forEach(cb => cb(data)); }
    setPanel(idx) {
        if (idx < 0 || idx >= this.totalPanels || this.isAnimating) return;
        this.isAnimating = true;
        const prev = this.currentPanel;
        this.currentPanel = idx;
        this.notify({ type: 'PANEL_CHANGED', prev, current: this.currentPanel });
        setTimeout(() => { this.isAnimating = false; }, 850);
    }
    next() { if (this.currentPanel < this.totalPanels - 1) this.setPanel(this.currentPanel + 1); }
    prev() { if (this.currentPanel > 0) this.setPanel(this.currentPanel - 1); }
}

class ThreeDSceneController {
    constructor(canvasId, stateEngine) {
        this.canvas = document.getElementById(canvasId);
        this.state = stateEngine;
        if (!this.canvas) return;
        
        this.mouseX = 0;
        this.mouseY = 0;
        this.targetX = 0;
        this.targetY = 0;
        
        this.initThree();
        this.createEnvironment();
        this.animate();
        
        this.state.subscribe((e) => this.handleStateChange(e));
    }

    initThree() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x030303);
        // Dynamic fog adding premium luxury depth
        this.scene.fog = new THREE.FogExp2(0x030303, 0.015);

        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 15, 35);
        this.camera.lookAt(0, 5, 0);

        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
        this.resize();

        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => this.onMouseMove(e));
        window.addEventListener('touchmove', (e) => this.onTouchMove(e), { passive: true });
    }

    resize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }

    onMouseMove(e) {
        this.targetX = (e.clientX - window.innerWidth / 2) * 0.001;
        this.targetY = (e.clientY - window.innerHeight / 2) * 0.001;
    }

    onTouchMove(e) {
        if(e.touches.length) {
            this.targetX = (e.touches[0].clientX - window.innerWidth / 2) * 0.0015;
            this.targetY = (e.touches[0].clientY - window.innerHeight / 2) * 0.0015;
        }
    }

    createEnvironment() {
        this.mainGroup = new THREE.Group();
        this.scene.add(this.mainGroup);

        // Grid platform representing golden landscape lines
        const gridHelper = new THREE.GridHelper(120, 50, 0xc5a880, 0x18181b);
        gridHelper.position.y = -2;
        this.mainGroup.add(gridHelper);

        // Generate a matrix of abstract 3D skyscraper outline cubes representing premium premium properties
        this.buildings = [];
        const buildingCount = window.innerWidth < 768 ? 20 : 55;
        
        for (let i = 0; i < buildingCount; i++) {
            const h = Math.random() * 18 + 4;
            const w = Math.random() * 4 + 2;
            const d = Math.random() * 4 + 2;

            const geo = new THREE.BoxGeometry(w, h, d);
            // Transform to edge wireframe vectors
            const edges = new THREE.EdgesGeometry(geo);
            const mat = new THREE.LineBasicMaterial({ 
                color: 0xc5a880, 
                transparent: true, 
                opacity: Math.random() * 0.25 + 0.08 
            });
            const line = new THREE.LineSegments(edges, mat);

            // Scatter matrix layout randomly
            line.position.x = (Math.random() - 0.5) * 80;
            line.position.z = (Math.random() - 0.5) * 80;
            line.position.y = h / 2 - 2;

            this.mainGroup.add(line);
            this.buildings.push(line);
        }

        // Ambient architectural light matrices
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);

        this.pointLight = new THREE.PointLight(0xc5a880, 1.5, 100);
        this.pointLight.position.set(0, 10, 10);
        this.scene.add(this.pointLight);
    }

    handleStateChange(e) {
        if (e.type === 'PANEL_CHANGED') {
            // Morph or move the 3D grid layout elements dynamically depending on the active slide panel view index
            const targetYRotation = e.current * (Math.PI / 3);
            const targetZCam = 35 - (e.current * 2);
            
            this.targetCamZ = targetZCam;
            this.targetGroupYRot = targetYRotation;
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        // Smooth mouse rotation interpolation loop
        this.mouseX += (this.targetX - this.mouseX) * 0.05;
        this.mouseY += (this.targetY - this.mouseY) * 0.05;

        this.mainGroup.rotation.y += 0.0012; // Static base rotation twist
        this.mainGroup.rotation.x = this.mouseY * 0.3;
        this.mainGroup.rotation.y += this.mouseX * 0.4;

        // Animate building pulse matrices
        this.buildings.forEach((b, idx) => {
            b.position.y += Math.sin(Date.now() * 0.001 + idx) * 0.004;
        });

        // Dynamic light chasing point
        this.pointLight.position.x = Math.sin(Date.now() * 0.0008) * 20;
        this.pointLight.position.z = Math.cos(Date.now() * 0.0008) * 20;

        this.renderer.render(this.scene, this.camera);
    }
}

class LuxuryUIBinder {
    constructor(engine) {
        this.engine = engine;
        this.panels = document.querySelectorAll('.story-panel');
        this.navLinks = document.querySelectorAll('.nav-link');
        this.mobileAnchors = document.querySelectorAll('.mobile-anchor');
        this.railFill = document.getElementById('rail-fill');
        this.bulletNodes = document.querySelectorAll('.bullet-node');
        this.init();
    }

    init() {
        this.engine.subscribe((e) => this.syncUI(e));
        this.bindEvents();
        this.runPreloader();
    }

    runPreloader() {
        let currentPct = 0;
        const fill = document.getElementById('load-progress');
        const txt = document.getElementById('load-pct');
        const preloader = document.getElementById('agency-preloader');
        
        const task = setInterval(() => {
            currentPct += Math.floor(Math.random() * 12) + 6;
            if (currentPct >= 100) {
                currentPct = 100;
                clearInterval(task);
                setTimeout(() => { preloader.classList.add('fade-out'); }, 400);
            }
            if(fill) fill.style.height = currentPct + '%';
            if(txt) txt.textContent = currentPct + '%';
        }, 40);
    }

    bindEvents() {
        const invoke = (el) => this.engine.setPanel(parseInt(el.getAttribute('data-panel')));

        this.navLinks.forEach(n => n.addEventListener('click', (e) => { e.preventDefault(); invoke(n); }));
        this.bulletNodes.forEach(b => b.addEventListener('click', () => invoke(b)));
        
        this.mobileAnchors.forEach(m => m.addEventListener('click', (e) => {
            e.preventDefault();
            invoke(m);
            document.getElementById('mobile-overlay').classList.remove('open');
            document.getElementById('nav-toggle').classList.remove('active');
        }));

        document.getElementById('go-prev').addEventListener('click', () => this.engine.prev());
        document.getElementById('go-next').addEventListener('click', () => this.engine.next());

        // Quick scroll next linkage inside panels
        const nextTrig = document.querySelector('.scroll-trigger-next');
        if(nextTrig) nextTrig.addEventListener('click', (e) => { e.preventDefault(); this.engine.next(); });

        // Toggle mobile drawer layout
        const burger = document.getElementById('nav-toggle');
        const overlay = document.getElementById('mobile-overlay');
        burger.addEventListener('click', () => {
            burger.classList.toggle('active');
            overlay.classList.toggle('open');
        });

        // Wheel listeners
        window.addEventListener('wheel', (e) => {
            if (this.engine.isAnimating) return;
            if (e.deltaY > 25) this.engine.next();
            if (e.deltaY < -25) this.engine.prev();
        }, { passive: true });

        // Mobile gestures tracking
        window.addEventListener('touchstart', (e) => { this.touchStart = e.touches[0].clientY; }, { passive: true });
        window.addEventListener('touchend', (e) => {
            this.touchEnd = e.changedTouches[0].clientY;
            let d = this.touchStart - this.touchEnd;
            if (Math.abs(d) > 45) {
                if (d > 0) this.engine.next();
                else this.engine.prev();
            }
        }, { passive: true });
    }

    syncUI(e) {
        if (e.type !== 'PANEL_CHANGED') return;

        // Toggle active panels viewport visibility
        this.panels.forEach(p => p.classList.remove('active'));
        const activePanel = document.querySelector(`.story-panel[data-panel-index="${e.current}"]`);
        if (activePanel) activePanel.classList.add('active');

        // Align arrays tracking links state
        const updateArray = (list, attr) => list.forEach(item => {
            item.classList.remove('active');
            if(parseInt(item.getAttribute(attr)) === e.current) item.classList.add('active');
        });

        updateArray(this.navLinks, 'data-panel');
        updateArray(this.mobileAnchors, 'data-panel');
        updateArray(this.bulletNodes, 'data-panel');

        // Move sidebar metrics filling indicator
        if (this.railFill) this.railFill.style.height = (e.current / (this.engine.totalPanels - 1)) * 100 + '%';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const stateEngine = new AgencyStateEngine();
    new ThreeDSceneController('luxury-3d-canvas', stateEngine);
    new LuxuryUIBinder(stateEngine);
});
