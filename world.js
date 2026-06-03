import * as THREE from 'three';

export function createWorld(scene) {
    const objects = {
        clouds: [],
        trees: [],
        toys: []
    };

    // Shared Materials
    const matGround = new THREE.MeshStandardMaterial({ color: '#B8E0B0', roughness: 0.8 });
    const matWood = new THREE.MeshStandardMaterial({ color: '#8B5A2B', roughness: 0.9 });
    const matLeaves = new THREE.MeshStandardMaterial({ color: '#6CA65E', roughness: 0.7 });
    const matCloud = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 1, flatShading: true });
    
    // Bright toy colors matching our theme
    const toyColors = ['#FF8BA7', '#FFD166', '#90E0EF', '#06D6A0', '#8FCB81'];

    // 1. Ground
    const groundGeometry = new THREE.PlaneGeometry(150, 150);
    const ground = new THREE.Mesh(groundGeometry, matGround);
    ground.rotation.x = -Math.PI * 0.5;
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);

    // 2. Trees (Procedural Generation)
    const createTree = (x, z, scale = 1) => {
        const treeGroup = new THREE.Group();
        
        // Trunk
        const trunkGeo = new THREE.CylinderGeometry(0.2, 0.4, 2, 8);
        const trunk = new THREE.Mesh(trunkGeo, matWood);
        trunk.position.y = 1;
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        treeGroup.add(trunk);

        // Leaves (3 overlapping cones)
        const leafGeo = new THREE.ConeGeometry(1.5, 2.5, 8);
        for(let i=0; i<3; i++) {
            const leaves = new THREE.Mesh(leafGeo, matLeaves);
            leaves.position.y = 2 + (i * 1.2);
            const size = 1 - (i * 0.25);
            leaves.scale.set(size, size, size);
            leaves.castShadow = true;
            treeGroup.add(leaves);
        }

        treeGroup.position.set(x, 0, z);
        treeGroup.scale.setScalar(scale);
        scene.add(treeGroup);
        objects.trees.push(treeGroup);
    };

    // Place trees around the edges and background
    for(let i = 0; i < 35; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 10 + Math.random() * 30;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        createTree(x, z, 0.6 + Math.random() * 0.8);
    }

    // 3. Clouds
    const createCloud = (x, y, z) => {
        const cloudGroup = new THREE.Group();
        const sphereGeo = new THREE.SphereGeometry(1, 8, 8);
        
        for(let i=0; i<5; i++) {
            const puff = new THREE.Mesh(sphereGeo, matCloud);
            puff.position.set(
                (Math.random() - 0.5) * 3,
                (Math.random() - 0.5) * 1.5,
                (Math.random() - 0.5) * 2
            );
            const scale = 0.5 + Math.random() * 1.5;
            puff.scale.setScalar(scale);
            puff.castShadow = true;
            cloudGroup.add(puff);
        }
        
        cloudGroup.position.set(x, y, z);
        const overallScale = 1 + Math.random() * 2;
        cloudGroup.scale.setScalar(overallScale);
        scene.add(cloudGroup);
        objects.clouds.push(cloudGroup);
    };

    for(let i=0; i<15; i++) {
        createCloud(
            (Math.random() - 0.5) * 60,
            12 + Math.random() * 10,
            (Math.random() - 0.5) * 60
        );
    }

    // 4. Floating Toys (Blocks, Pyramids, Spheres)
    const createToy = (x, z) => {
        const type = Math.floor(Math.random() * 3);
        let geo;
        if(type === 0) geo = new THREE.BoxGeometry(1.2, 1.2, 1.2);
        else if (type === 1) geo = new THREE.TetrahedronGeometry(1.2);
        else geo = new THREE.SphereGeometry(0.8, 16, 16);

        const color = toyColors[Math.floor(Math.random() * toyColors.length)];
        const mat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.3, metalness: 0.1 });
        
        const toy = new THREE.Mesh(geo, mat);
        toy.position.set(x, 2, z);
        toy.castShadow = true;
        toy.receiveShadow = true;
        scene.add(toy);
        objects.toys.push(toy);
    };

    // Scatter toys around the playground area
    for(let i = 0; i < 20; i++) {
        const x = (Math.random() - 0.5) * 40;
        const z = (Math.random() - 0.5) * 40;
        createToy(x, z);
    }

    return objects;
}
