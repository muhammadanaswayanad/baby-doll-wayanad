import * as THREE from 'three';

export function createWorld(scene) {
    const objects = {
        clouds: [],
        trees: [],
        interactables: []
    };

    // Shared Materials (Optimized)
    const matGround = new THREE.MeshStandardMaterial({ color: '#A9D896', roughness: 1.0 });
    const matWood = new THREE.MeshStandardMaterial({ color: '#8B5A2B', roughness: 0.9 });
    const matLeaves = new THREE.MeshStandardMaterial({ color: '#6CA65E', roughness: 0.8 });
    const matCloud = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 1, flatShading: true });
    const matBalloon = new THREE.MeshStandardMaterial({ color: '#FF6B6B', roughness: 0.4 });
    const matKite = new THREE.MeshStandardMaterial({ color: '#FFD166', roughness: 0.6, side: THREE.DoubleSide });
    
    // Shared Geometries (Low Poly to save battery)
    const groundGeometry = new THREE.PlaneGeometry(200, 200);
    const trunkGeo = new THREE.CylinderGeometry(0.3, 0.5, 2.5, 5); 
    const leafGeo = new THREE.ConeGeometry(1.8, 3, 5); 
    const cloudGeo = new THREE.IcosahedronGeometry(1, 0); 
    const balloonGeo = new THREE.IcosahedronGeometry(0.8, 1);
    const balloonStringGeo = new THREE.CylinderGeometry(0.02, 0.02, 1, 3);
    const kiteGeo = new THREE.ConeGeometry(1, 2, 4); // Diamond shape

    // 1. Ground
    const ground = new THREE.Mesh(groundGeometry, matGround);
    ground.rotation.x = -Math.PI * 0.5;
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);

    // 2. Trees
    const createTree = (x, z, scale = 1) => {
        const treeGroup = new THREE.Group();
        
        const trunk = new THREE.Mesh(trunkGeo, matWood);
        trunk.position.y = 1.25;
        trunk.castShadow = true;
        treeGroup.add(trunk);

        for(let i=0; i<2; i++) {
            const leaves = new THREE.Mesh(leafGeo, matLeaves);
            leaves.position.y = 2.5 + (i * 1.2);
            const size = 1 - (i * 0.3);
            leaves.scale.set(size, size, size);
            leaves.castShadow = true;
            treeGroup.add(leaves);
        }

        treeGroup.position.set(x, 0, z);
        treeGroup.scale.setScalar(scale);
        scene.add(treeGroup);
        objects.trees.push(treeGroup);
    };

    for(let i = 0; i < 20; i++) { // Reduced count for mobile
        const angle = Math.random() * Math.PI * 2;
        const radius = 12 + Math.random() * 40;
        createTree(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.8 + Math.random() * 0.7);
    }

    // 3. Clouds (Low Poly Drifting)
    const createCloud = (x, y, z) => {
        const cloudGroup = new THREE.Group();
        
        for(let i=0; i<3; i++) {
            const puff = new THREE.Mesh(cloudGeo, matCloud);
            puff.position.set(
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 1,
                (Math.random() - 0.5) * 2
            );
            puff.scale.setScalar(1 + Math.random() * 1.5);
            // No shadows on clouds for performance
            cloudGroup.add(puff);
        }
        
        cloudGroup.position.set(x, y, z);
        cloudGroup.scale.setScalar(1.5 + Math.random() * 2);
        scene.add(cloudGroup);
        objects.clouds.push(cloudGroup);
    };

    for(let i=0; i<15; i++) {
        createCloud(
            (Math.random() - 0.5) * 80,
            15 + Math.random() * 15,
            (Math.random() - 0.5) * 80
        );
    }

    // 4. Interactive Balloons
    const createBalloon = (x, y, z) => {
        const group = new THREE.Group();
        
        const body = new THREE.Mesh(balloonGeo, matBalloon);
        group.add(body);
        
        const string = new THREE.Mesh(balloonStringGeo, matCloud);
        string.position.y = -0.8;
        group.add(string);

        group.position.set(x, y, z);
        group.userData = { isInteractive: true, type: 'balloon', originalY: y, active: false };
        
        body.userData = group.userData;
        
        scene.add(group);
        objects.interactables.push(body); // Raycast against body only
        return group;
    };

    // 5. Interactive Kites
    const createKite = (x, y, z) => {
        const kite = new THREE.Mesh(kiteGeo, matKite);
        kite.position.set(x, y, z);
        kite.rotation.x = Math.PI * 0.5; // Lay flat like a diamond
        kite.rotation.y = Math.random() * Math.PI;
        kite.userData = { isInteractive: true, type: 'kite', originalY: y, active: false };
        
        scene.add(kite);
        objects.interactables.push(kite);
        return kite;
    };

    // Spawn balloons and kites
    for(let i=0; i<8; i++) {
        createBalloon(
            (Math.random() - 0.5) * 30,
            3 + Math.random() * 5,
            (Math.random() - 0.5) * 30
        );
        createKite(
            (Math.random() - 0.5) * 40,
            8 + Math.random() * 10,
            (Math.random() - 0.5) * 40
        );
    }

    return objects;
}
