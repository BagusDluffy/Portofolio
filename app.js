import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ==========================================
// 1. THREE.JS 3D SCENE SETUP
// ==========================================
const canvas = document.querySelector('#bg-3d');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a0a0a, 0.03); // Moodier fog

// Camera
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 8;
camera.position.y = 2;

// Renderer
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ReinhardToneMapping;
renderer.toneMappingExposure = 1.2;

// Post-Processing
const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.4, // strength (lowered significantly)
    0.8, // radius (softer glow)
    0.3  // threshold
);
const outputPass = new OutputPass();

const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);
composer.addPass(outputPass);

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
scene.add(ambientLight);

const mainLight = new THREE.PointLight(0xc9a84c, 2, 50);
mainLight.position.set(0, 0, 0);
scene.add(mainLight);

const purpleLight = new THREE.PointLight(0xffd700, 1.5, 40);
purpleLight.position.set(-5, 5, -5);
scene.add(purpleLight);

const goldLight = new THREE.PointLight(0xc9a84c, 1.0, 40);
goldLight.position.set(5, -5, 5);
scene.add(goldLight);

// ==========================================
// 3. THE "QUANTUM GAME CORE" OBJECT
// ==========================================
const coreGroup = new THREE.Group();
scene.add(coreGroup);

// Inner Core (Icosahedron)
const innerGeo = new THREE.IcosahedronGeometry(1.2, 1);
const innerMat = new THREE.MeshPhysicalMaterial({
    color: 0xc9a84c,
    emissive: 0xc9a84c,
    emissiveIntensity: 0.2,
    wireframe: true,
    transparent: true,
    opacity: 0.3,
});
const innerCore = new THREE.Mesh(innerGeo, innerMat);
coreGroup.add(innerCore);

// Solid Inner Core (The Dark Heart)
const solidInnerGeo = new THREE.IcosahedronGeometry(0.9, 0);
const solidInnerMat = new THREE.MeshStandardMaterial({
    color: 0x0c0d14,
    metalness: 0.9,
    roughness: 0.1,
});
const solidInnerCore = new THREE.Mesh(solidInnerGeo, solidInnerMat);
coreGroup.add(solidInnerCore);

// Outer Core (Rings/Shell)
const ringGeo1 = new THREE.TorusGeometry(2.8, 0.015, 16, 100);
const ringMat1 = new THREE.MeshStandardMaterial({ color: 0xc9a84c, emissive: 0xc9a84c, emissiveIntensity: 0.8 });
const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
ring1.rotation.x = Math.PI / 2;
coreGroup.add(ring1);

const ringGeo2 = new THREE.TorusGeometry(3.6, 0.02, 16, 100);
const ringMat2 = new THREE.MeshStandardMaterial({ color: 0xf5f2ed, emissive: 0xf5f2ed, emissiveIntensity: 0.5 });
const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
ring2.rotation.y = Math.PI / 3;
coreGroup.add(ring2);

const ringGeo3 = new THREE.TorusGeometry(4.4, 0.01, 16, 100);
const ringMat3 = new THREE.MeshStandardMaterial({ color: 0xc9a84c, emissive: 0xc9a84c, emissiveIntensity: 0.5 });
const ring3 = new THREE.Mesh(ringGeo3, ringMat3);
ring3.rotation.z = Math.PI / 4;
coreGroup.add(ring3);

// Floating Game Dev Elements around the core
const floatingElements = new THREE.Group();
scene.add(floatingElements);

const createFloatingElement = (geometry, color, x, y, z, scale) => {
    const mat = new THREE.MeshPhysicalMaterial({
        color: color,
        metalness: 0.7,
        roughness: 0.2,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.8,
    });
    const mesh = new THREE.Mesh(geometry, mat);
    
    const wireMat = new THREE.MeshBasicMaterial({ color: color, wireframe: true, transparent: true, opacity: 0.6 });
    const wireMesh = new THREE.Mesh(geometry, wireMat);
    wireMesh.scale.set(1.02, 1.02, 1.02);
    mesh.add(wireMesh);
    
    mesh.position.set(x, y, z);
    mesh.scale.set(scale, scale, scale);
    floatingElements.add(mesh);
    return mesh;
};

const obj1 = createFloatingElement(new THREE.TetrahedronGeometry(1), 0xc9a84c, 5, 2, -3, 0.7);
const obj2 = createFloatingElement(new THREE.BoxGeometry(1, 1, 1), 0xf5f2ed, -5, -1, 4, 0.5);
const obj3 = createFloatingElement(new THREE.OctahedronGeometry(1), 0xd4a843, 3, -4, -5, 0.6);
const obj4 = createFloatingElement(new THREE.DodecahedronGeometry(1), 0xc9a84c, -4, 4, 2, 0.8);
const obj5 = createFloatingElement(new THREE.IcosahedronGeometry(1, 0), 0xfff8e7, 0, 5, -4, 0.4);

// ==========================================
// 4. DYNAMIC TERRAIN (WIREFRAME GRID)
// ==========================================
const terrainGeo = new THREE.PlaneGeometry(80, 80, 40, 40);
const terrainMat = new THREE.MeshBasicMaterial({
    color: 0xc9a84c,
    wireframe: true,
    transparent: true,
    opacity: 0.05
});
const terrain = new THREE.Mesh(terrainGeo, terrainMat);
terrain.rotation.x = -Math.PI / 2;
terrain.position.y = -5;
scene.add(terrain);

const positionsAttr = terrainGeo.attributes.position;
const terrainOriginalPositions = [];
for (let i = 0; i < positionsAttr.count; i++) {
    terrainOriginalPositions.push(positionsAttr.getZ(i));
}

// ==========================================
// 5. PARTICLE SYSTEM (DATA STREAM)
// ==========================================
const particlesCount = 400; // Drastically reduced from 3000
const pGeometry = new THREE.BufferGeometry();
const pPositions = new Float32Array(particlesCount * 3);
const pColors = new Float32Array(particlesCount * 3);
const pSizes = new Float32Array(particlesCount);

for (let i = 0; i < particlesCount; i++) {
    const i3 = i * 3;
    const radius = 4 + Math.random() * 20;
    const theta = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 20;
    
    pPositions[i3] = Math.cos(theta) * radius;
    pPositions[i3 + 1] = y;
    pPositions[i3 + 2] = Math.sin(theta) * radius;

    const colorChoice = Math.random();
    let r, g, b;
    if (colorChoice < 0.5) {
        r = 0.788; g = 0.659; b = 0.298; // Gold
    } else if (colorChoice < 0.8) {
        r = 0.961; g = 0.949; b = 0.929; // Cream
    } else {
        r = 0.831; g = 0.659; b = 0.263; // Gold dim
    }
    
    pColors[i3] = r;
    pColors[i3 + 1] = g;
    pColors[i3 + 2] = b;
    
    pSizes[i] = Math.random() * 1.5;
}

pGeometry.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
pGeometry.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
pGeometry.setAttribute('size', new THREE.BufferAttribute(pSizes, 1));

const pMaterial = new THREE.PointsMaterial({
    size: 0.1,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    transparent: true,
    opacity: 0.3, // Softer opacity
    depthWrite: false
});

const particles = new THREE.Points(pGeometry, pMaterial);
scene.add(particles);

// ==========================================
// 6. RESPONSIVENESS & CAMERA PARALLAX
// ==========================================
const mouse = { x: 0, y: 0 };
window.addEventListener('mousemove', (event) => {
    mouse.x = (event.clientX / window.innerWidth) - 0.5;
    mouse.y = -(event.clientY / window.innerHeight) + 0.5;
});

let scrollFraction = 0;
window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollHeight > 0) {
        scrollFraction = scrollTop / scrollHeight;
    }
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
});

// Camera targets
const targetCamPos = new THREE.Vector3(0, 2, 12);
const clock = new THREE.Clock();

// ==========================================
// 7. TICK ANIMATION LOOP
// ==========================================
const tick = () => {
    const elapsedTime = clock.getElapsedTime();

    // 7.1 Core Animations
    coreGroup.position.y = Math.sin(elapsedTime * 0.8) * 0.4;
    
    innerCore.rotation.y = elapsedTime * 0.3;
    innerCore.rotation.x = elapsedTime * 0.15;
    
    solidInnerCore.rotation.y = -elapsedTime * 0.2;
    solidInnerCore.rotation.z = elapsedTime * 0.15;
    
    ring1.rotation.y = elapsedTime * 0.6;
    ring2.rotation.x = elapsedTime * 0.4;
    ring3.rotation.y = -elapsedTime * 0.5;
    ring3.rotation.x = elapsedTime * 0.3;

    // 7.2 Floating Elements Animations
    floatingElements.rotation.y = elapsedTime * 0.08;
    
    obj1.rotation.x += 0.01; obj1.rotation.y += 0.02;
    obj1.position.y = 2 + Math.sin(elapsedTime * 1.2) * 0.5;
    
    obj2.rotation.x -= 0.02; obj2.rotation.z += 0.01;
    obj2.position.y = -1 + Math.sin(elapsedTime * 1.5 + 1) * 0.5;
    
    obj3.rotation.y += 0.03; obj3.rotation.z -= 0.02;
    obj3.position.y = -4 + Math.sin(elapsedTime * 0.8 + 2) * 0.8;
    
    obj4.rotation.x += 0.015; obj4.rotation.y -= 0.015;
    obj4.position.y = 4 + Math.sin(elapsedTime * 1.1 + 3) * 0.6;
    
    obj5.rotation.x -= 0.02; obj5.rotation.y += 0.03;
    obj5.position.y = 5 + Math.sin(elapsedTime * 1.3 + 4) * 0.7;

    // 7.3 Particle Stream Animation
    particles.rotation.y = elapsedTime * 0.03;
    particles.position.y = Math.sin(elapsedTime * 0.5) * 0.5;

    // 7.4 Terrain Animation (Wave effect)
    const positions = terrainGeo.attributes.position;
    for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const y = positions.getY(i);
        // Complex wave function for digital sea
        const z = Math.sin(x * 0.3 + elapsedTime * 1.2) * 0.6 + Math.cos(y * 0.3 + elapsedTime * 0.8) * 0.6;
        positions.setZ(i, terrainOriginalPositions[i] + z);
    }
    positions.needsUpdate = true;

    // 7.5 Camera Choreography (Linked to Scroll)
    if (scrollFraction < 0.25) {
        // Hero to About
        const t = scrollFraction / 0.25;
        targetCamPos.x = THREE.MathUtils.lerp(0, -6, t);
        targetCamPos.y = THREE.MathUtils.lerp(2, 0, t);
        targetCamPos.z = THREE.MathUtils.lerp(12, 9, t);
    } else if (scrollFraction < 0.50) {
        // About to Projects
        const t = (scrollFraction - 0.25) / 0.25;
        targetCamPos.x = THREE.MathUtils.lerp(-6, 6, t);
        targetCamPos.y = THREE.MathUtils.lerp(0, 4, t);
        targetCamPos.z = THREE.MathUtils.lerp(9, 7, t);
    } else if (scrollFraction < 0.75) {
        // Projects to Education
        const t = (scrollFraction - 0.50) / 0.25;
        targetCamPos.x = THREE.MathUtils.lerp(6, -4, t);
        targetCamPos.y = THREE.MathUtils.lerp(4, -2, t);
        targetCamPos.z = THREE.MathUtils.lerp(7, 13, t);
    } else {
        // Education to Contact
        const t = (scrollFraction - 0.75) / 0.25;
        targetCamPos.x = THREE.MathUtils.lerp(-4, 0, t);
        targetCamPos.y = THREE.MathUtils.lerp(-2, 1, t);
        targetCamPos.z = THREE.MathUtils.lerp(13, 6, t);
    }

    // 7.6 Mouse Parallax Integration
    const finalTargetCamX = targetCamPos.x + (mouse.x * 3.0);
    const finalTargetCamY = targetCamPos.y + (mouse.y * 3.0);
    const finalTargetCamZ = targetCamPos.z;

    camera.position.x += (finalTargetCamX - camera.position.x) * 0.04;
    camera.position.y += (finalTargetCamY - camera.position.y) * 0.04;
    camera.position.z += (finalTargetCamZ - camera.position.z) * 0.04;

    // Camera always looks at the core smoothly
    const targetLookAt = new THREE.Vector3(0, coreGroup.position.y, 0);
    camera.lookAt(targetLookAt);

    // 7.7 Render Scene with Composer
    composer.render();
    window.requestAnimationFrame(tick);
};

tick();

// ==========================================
// 8. UI/UX INTERACTIVE BEHAVIORS
// ==========================================

// Custom Mouse Follower Cursor
const cursor = document.querySelector('#custom-cursor');
const cursorDot = document.querySelector('#custom-cursor-dot');
let cursorX = 0, cursorY = 0;
let targetCursorX = 0, targetCursorY = 0;

window.addEventListener('mousemove', (e) => {
    targetCursorX = e.clientX;
    targetCursorY = e.clientY;
    
    if(cursor && cursorDot) {
        cursor.style.opacity = '1';
        cursorDot.style.opacity = '1';
        cursorDot.style.left = `${targetCursorX}px`;
        cursorDot.style.top = `${targetCursorY}px`;
    }
});

const updateCursor = () => {
    if(cursor) {
        cursorX += (targetCursorX - cursorX) * 0.16;
        cursorY += (targetCursorY - cursorY) * 0.16;
        cursor.style.left = `${cursorX}px`;
        cursor.style.top = `${cursorY}px`;
    }
    requestAnimationFrame(updateCursor);
};
updateCursor();

const hoverables = document.querySelectorAll('a, button, input, textarea, .project-card, .filter-btn');
hoverables.forEach(item => {
    item.addEventListener('mouseenter', () => {
        document.body.classList.add('cursor-hover');
    });
    item.addEventListener('mouseleave', () => {
        document.body.classList.remove('cursor-hover');
    });
});

const updateScrollProgress = () => {
    const scrollBar = document.querySelector('#scroll-progress-bar');
    if(scrollBar) {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
        scrollBar.style.width = `${progress}%`;
    }
};
window.addEventListener('scroll', updateScrollProgress);

const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-links .nav-link');

const highlightNavOnScroll = () => {
    let currentSectionId = 'hero';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.scrollY >= sectionTop - sectionHeight / 3) {
            currentSectionId = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSectionId}`) {
            link.classList.add('active');
        }
    });
};
window.addEventListener('scroll', highlightNavOnScroll);

// Theme Toggle (Dark & Light Mode)
const themeToggle = document.querySelector('#theme-toggle');
const savedTheme = localStorage.getItem('theme') || 'dark';

document.documentElement.setAttribute('data-theme', savedTheme);

const update3DThemeColors = (theme) => {
    if (theme === 'light') {
        scene.fog.color.setHex(0xe8e3d9);
        terrainMat.color.setHex(0xc9a84c);
        terrainMat.opacity = 0.15;
        
        innerMat.color.setHex(0x0066cc);
        innerMat.emissive.setHex(0x0066cc);
        
        solidInnerMat.color.setHex(0xe8e3d9);
        
        ringMat1.color.setHex(0x5e00eb);
        ringMat1.emissive.setHex(0x5e00eb);
        
        ringMat2.color.setHex(0x0066cc);
        ringMat2.emissive.setHex(0x0066cc);
        
        ambientLight.intensity = 0.8;
        bloomPass.strength = 0.1; // very minimal bloom in light mode
    } else {
        scene.fog.color.setHex(0x0a0a0a);
        terrainMat.color.setHex(0xc9a84c);
        terrainMat.opacity = 0.05;
        
        innerMat.color.setHex(0x00f0ff);
        innerMat.emissive.setHex(0x00f0ff);
        
        solidInnerMat.color.setHex(0x0c0d14);
        
        ringMat1.color.setHex(0x7000ff);
        ringMat1.emissive.setHex(0x7000ff);
        
        ringMat2.color.setHex(0x00f0ff);
        ringMat2.emissive.setHex(0x00f0ff);
        
        ambientLight.intensity = 0.2;
        bloomPass.strength = 0.4; // softer bloom in dark mode
    }
};

update3DThemeColors(savedTheme);

if(themeToggle) {
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        update3DThemeColors(newTheme);
    });
}

// Mobile Overlay Toggle
const menuToggle = document.querySelector('.mobile-menu-toggle');
const navbarNode = document.querySelector('.navbar');
const mobileOverlay = document.querySelector('.mobile-nav-overlay');
const mobileLinks = document.querySelectorAll('.mobile-nav-link, .btn-primary-mobile');

if(menuToggle && navbarNode && mobileOverlay) {
    const toggleMobileMenu = () => {
        navbarNode.classList.toggle('menu-open');
        mobileOverlay.classList.toggle('active');
        document.body.style.overflow = mobileOverlay.classList.contains('active') ? 'hidden' : 'auto';
    };

    menuToggle.addEventListener('click', toggleMobileMenu);

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            navbarNode.classList.remove('menu-open');
            mobileOverlay.classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    });
}

// Project Category Filtering
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

if(filterButtons.length > 0 && projectCards.length > 0) {
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filterValue = btn.getAttribute('data-filter');
            
            projectCards.forEach(card => {
                const categories = card.getAttribute('data-category').split(' ');
                
                if (filterValue === 'all' || categories.includes(filterValue)) {
                    card.style.display = 'flex';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

// Contact Form submission feedback
const contactForm = document.querySelector('#contact-form');
const successMessage = document.querySelector('#form-success-msg');

if(contactForm && successMessage) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const submitBtn = contactForm.querySelector('.btn-submit');
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.innerHTML = 'Sending...';
        submitBtn.disabled = true;
        
        setTimeout(() => {
            successMessage.style.display = 'flex';
            submitBtn.innerHTML = originalBtnText;
            submitBtn.disabled = false;
            contactForm.reset();
            
            setTimeout(() => {
                successMessage.style.opacity = '0';
                setTimeout(() => {
                    successMessage.style.display = 'none';
                    successMessage.style.opacity = '1';
                }, 500);
            }, 5000);
            
        }, 1200);
    });
}

// Scroll Intersection Reveal
const revealElements = document.querySelectorAll('.glass-card, .section-header, .timeline-item');

if(revealElements.length > 0) {
    const revealOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px'
    });

    try {
        const styleSheet = document.styleSheets[0] || document.head.appendChild(document.createElement("style")).sheet;
        styleSheet.insertRule('.revealed { opacity: 1 !important; transform: translateY(0) !important; }', styleSheet.cssRules.length);
    } catch(e) {
        console.warn('Could not inject dynamic CSS rule', e);
    }

    revealElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(25px)';
        el.style.transition = 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
        revealOnScroll.observe(el);
    });
}