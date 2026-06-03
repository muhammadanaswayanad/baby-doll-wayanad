import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createWorld } from './world.js';

gsap.registerPlugin(ScrollTrigger);

// 1. Scene Setup
const canvas = document.querySelector('#webgl');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#F0FBF2'); // Match our CSS background
scene.fog = new THREE.Fog('#F0FBF2', 5, 40);

// 2. Camera
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
};
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100);
camera.position.set(0, 5, 20);
scene.add(camera);

// 3. Renderer
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// 4. Lighting
const ambientLight = new THREE.AmbientLight('#ffffff', 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight('#ffffff', 1.2);
directionalLight.position.set(10, 20, 10);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 1024;
directionalLight.shadow.mapSize.height = 1024;
directionalLight.shadow.camera.far = 50;
directionalLight.shadow.camera.left = -20;
directionalLight.shadow.camera.right = 20;
directionalLight.shadow.camera.top = 20;
directionalLight.shadow.camera.bottom = -20;
scene.add(directionalLight);

// 5. Build the World
const worldObjects = createWorld(scene);

// 6. Camera Animations with GSAP ScrollTrigger
const tl = gsap.timeline({
    scrollTrigger: {
        trigger: "body",
        start: "top top",
        end: "bottom bottom",
        scrub: 1 // smooth scrubbing
    }
});

// Define key camera positions for each section of the scroll
// Home: (0, 5, 20) looking forward
tl.to(camera.position, { x: 8, y: 3, z: 8, ease: "power1.inOut" }, 0)
  .to(camera.rotation, { y: Math.PI * 0.15, ease: "power1.inOut" }, 0); // About

tl.to(camera.position, { x: -8, y: 5, z: 2, ease: "power1.inOut" }, 1)
  .to(camera.rotation, { y: -Math.PI * 0.2, ease: "power1.inOut" }, 1); // Services

tl.to(camera.position, { x: 0, y: 2, z: -8, ease: "power1.inOut" }, 2)
  .to(camera.rotation, { y: 0, ease: "power1.inOut" }, 2); // Testimonials

tl.to(camera.position, { x: -5, y: 15, z: -20, ease: "power1.inOut" }, 3)
  .to(camera.rotation, { x: -Math.PI * 0.2, y: -Math.PI * 0.8, ease: "power1.inOut" }, 3); // Contact

// 7. Resize Handler
window.addEventListener('resize', () => {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();
    renderer.setSize(sizes.width, sizes.height);
});

// 8. Animation Loop
const clock = new THREE.Clock();

const tick = () => {
    const elapsedTime = clock.getElapsedTime();

    // Idle animations for floating objects
    if (worldObjects.clouds) {
        worldObjects.clouds.forEach((cloud, i) => {
            cloud.position.x += Math.sin(elapsedTime * 0.2 + i) * 0.01;
            cloud.position.y += Math.sin(elapsedTime * 0.5 + i) * 0.005;
        });
    }

    if (worldObjects.toys) {
        worldObjects.toys.forEach((toy, i) => {
            toy.rotation.x = elapsedTime * 0.2 * (i % 2 === 0 ? 1 : -1);
            toy.rotation.y = elapsedTime * 0.3 * (i % 2 === 0 ? 1 : -1);
            toy.position.y = Math.sin(elapsedTime * 2 + i) * 0.5 + 1.5; // floating effect
        });
    }

    renderer.render(scene, camera);
    window.requestAnimationFrame(tick);
};

tick();
