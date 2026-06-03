import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createWorld } from './world.js';

gsap.registerPlugin(ScrollTrigger);

// 1. Scene Setup - Bright Blue Sky
const canvas = document.querySelector('#webgl');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#87CEEB'); // Bright Blue Sky
scene.fog = new THREE.Fog('#87CEEB', 10, 60);

// 2. Camera
const sizes = { width: window.innerWidth, height: window.innerHeight };
const camera = new THREE.PerspectiveCamera(70, sizes.width / sizes.height, 0.1, 150);
camera.position.set(0, 5, 20);
scene.add(camera);

// 3. Renderer (Optimized for battery)
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: false,
    antialias: true
});
renderer.setSize(sizes.width, sizes.height);
// CAP pixel ratio to 1.5 to save battery on modern smartphones
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap; // Cheaper than PCFSoft

// 4. Lighting
const ambientLight = new THREE.AmbientLight('#ffffff', 0.7);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight('#ffffff', 1.0);
directionalLight.position.set(20, 30, 10);
directionalLight.castShadow = true;
// Optimize shadow map size for performance
directionalLight.shadow.mapSize.width = 512;
directionalLight.shadow.mapSize.height = 512;
directionalLight.shadow.camera.far = 80;
scene.add(directionalLight);

// 5. Build the World
const worldObjects = createWorld(scene);

// 6. Camera Animations with GSAP
const tl = gsap.timeline({
    scrollTrigger: {
        trigger: "body",
        start: "top top",
        end: "bottom bottom",
        scrub: 1
    }
});

tl.to(camera.position, { x: 8, y: 4, z: 8, ease: "power1.inOut" }, 0)
  .to(camera.rotation, { y: Math.PI * 0.15, ease: "power1.inOut" }, 0); 
tl.to(camera.position, { x: -8, y: 6, z: 2, ease: "power1.inOut" }, 1)
  .to(camera.rotation, { y: -Math.PI * 0.2, ease: "power1.inOut" }, 1); 
tl.to(camera.position, { x: 0, y: 3, z: -8, ease: "power1.inOut" }, 2)
  .to(camera.rotation, { y: 0, ease: "power1.inOut" }, 2);
tl.to(camera.position, { x: -5, y: 15, z: -20, ease: "power1.inOut" }, 3)
  .to(camera.rotation, { x: -Math.PI * 0.2, y: -Math.PI * 0.8, ease: "power1.inOut" }, 3);

// 7. Raycaster & Interactivity (Hover/Tap)
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2(-2, -2); // Start offscreen

const onInteract = (clientX, clientY) => {
    mouse.x = (clientX / sizes.width) * 2 - 1;
    mouse.y = -(clientY / sizes.height) * 2 + 1;
};

window.addEventListener('mousemove', (e) => onInteract(e.clientX, e.clientY));
window.addEventListener('touchstart', (e) => {
    if(e.touches.length > 0) {
        onInteract(e.touches[0].clientX, e.touches[0].clientY);
        checkIntersections(); // Force immediate check on tap
    }
}, { passive: true });

const checkIntersections = () => {
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(worldObjects.interactables, false);

    if (intersects.length > 0) {
        const object = intersects[0].object;
        const data = object.userData;

        if (data.isInteractive && !data.active) {
            data.active = true;

            const target = object.parent.type === 'Group' ? object.parent : object;

            if (data.type === 'balloon') {
                gsap.timeline()
                    .to(target.scale, { x: 1.3, y: 1.3, z: 1.3, duration: 0.15 })
                    .to(target.scale, { x: 0, y: 0, z: 0, duration: 0.1, ease: "back.in(2)" })
                    .to(target.position, { y: 20, duration: 0 }) 
                    .to(target.scale, { x: 1, y: 1, z: 1, duration: 0, delay: 5 })
                    .call(() => { data.active = false; });
            } 
            else if (data.type === 'kite') {
                gsap.to(target.position, {
                    x: target.position.x + (Math.random() - 0.5) * 20,
                    y: target.position.y + 15,
                    z: target.position.z - 20,
                    duration: 1.5,
                    ease: "power2.in",
                    onComplete: () => {
                        target.position.set(
                            (Math.random() - 0.5) * 40,
                            data.originalY,
                            (Math.random() - 0.5) * 40
                        );
                        data.active = false;
                    }
                });
            }
        }
    }
};

// 8. Resize Handler
window.addEventListener('resize', () => {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();
    renderer.setSize(sizes.width, sizes.height);
});

// 9. Animation Loop
const clock = new THREE.Clock();

const tick = () => {
    const elapsedTime = clock.getElapsedTime();

    // Drifting clouds
    for(let i=0; i<worldObjects.clouds.length; i++) {
        const cloud = worldObjects.clouds[i];
        cloud.position.x += 0.02;
        if(cloud.position.x > 80) cloud.position.x = -80;
    }

    // Idle animation for interactables
    for(let i=0; i<worldObjects.interactables.length; i++) {
        const mesh = worldObjects.interactables[i];
        const target = mesh.parent.type === 'Group' ? mesh.parent : mesh;
        const data = mesh.userData;
        
        if(!data.active) {
            target.position.y = data.originalY + Math.sin(elapsedTime * 2 + i) * 0.5;
            if(data.type === 'kite') {
                target.rotation.z = Math.sin(elapsedTime * 3 + i) * 0.2;
            }
        }
    }

    // Raycast on desktop hover
    checkIntersections();

    renderer.render(scene, camera);
    window.requestAnimationFrame(tick);
};

tick();
