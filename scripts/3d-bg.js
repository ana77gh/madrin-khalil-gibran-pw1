// Removed import * as THREE from 'three'; 
// We are using the global THREE object loaded via CDN script in index.html


const container = document.getElementById('canvas-container');

// Scene setup
const scene = new THREE.Scene();
// Fog for depth
scene.fog = new THREE.FogExp2(0x050505, 0.002);

// Camera
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 20;

// Renderer
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
container.appendChild(renderer.domElement);

// Geometry: Multiple interconnected nodes (looking like a rig network)
const pointsCount = 40;
const points = [];
const spheres = [];
const connections = new THREE.Group();

for (let i = 0; i < pointsCount; i++) {
    const x = (Math.random() - 0.5) * 40;
    const y = (Math.random() - 0.5) * 40;
    const z = (Math.random() - 0.5) * 40;
    points.push(new THREE.Vector3(x, y, z));

    const sGeo = new THREE.SphereGeometry(0.15, 8, 8);
    const sMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff });
    const sMesh = new THREE.Mesh(sGeo, sMat);
    sMesh.position.set(x, y, z);
    scene.add(sMesh);
    spheres.push(sMesh);
}

// Create connections between close points
for (let i = 0; i < pointsCount; i++) {
    for (let j = i + 1; j < pointsCount; j++) {
        const dist = points[i].distanceTo(points[j]);
        if (dist < 15) {
            const lineGeo = new THREE.BufferGeometry().setFromPoints([points[i], points[j]]);
            const lineMat = new THREE.LineBasicMaterial({ color: 0x00f3ff, transparent: true, opacity: 0.2 });
            const line = new THREE.Line(lineGeo, lineMat);
            connections.add(line);
        }
    }
}
scene.add(connections);

// Second geometry: Inner core (Rotating Octahedron)
const coreGeo = new THREE.OctahedronGeometry(5, 0);
const coreMat = new THREE.MeshBasicMaterial({
    color: 0xff00ff,
    wireframe: true,
    transparent: true,
    opacity: 0.5
});
const core = new THREE.Mesh(coreGeo, coreMat);
scene.add(core);

// Particles
const particlesGeo = new THREE.BufferGeometry();
const particleCount = 200;
const posArray = new Float32Array(particleCount * 3);

for (let i = 0; i < particleCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 100;
}

particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
const particlesMat = new THREE.PointsMaterial({
    size: 0.2,
    color: 0xffffff,
    transparent: true,
    opacity: 0.5
});
const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
scene.add(particlesMesh);


// Mouse interaction
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - windowHalfX);
    mouseY = (event.clientY - windowHalfY);
});

// Clock
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const elapsedTime = clock.getElapsedTime();

    targetX = mouseX * 0.001;
    targetY = mouseY * 0.001;

    // Smooth rotation for connections and nodes
    connections.rotation.y += 0.5 * (targetX - connections.rotation.y);
    connections.rotation.x += 0.5 * (targetY - connections.rotation.x);
    connections.rotation.z += 0.001;

    spheres.forEach(s => {
        s.rotation.y = connections.rotation.y;
        s.rotation.x = connections.rotation.x;
    });

    core.rotation.y -= 0.5 * (targetX - core.rotation.y);
    core.rotation.x -= 0.5 * (targetY - core.rotation.x);
    core.rotation.z -= 0.01;

    // Pulse effect
    const scale = 1 + Math.sin(elapsedTime * 2) * 0.05;
    core.scale.set(scale, scale, scale);

    particlesMesh.rotation.y = elapsedTime * 0.05;

    renderer.render(scene, camera);
}

animate();

// Resize handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
