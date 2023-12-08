class SceneSubject {
    constructor(scene, geometry, material) {
        this.pos = new THREE.Vector3(0, 0, 0);
        this.scale = new THREE.Vector3(0, 0, 0);
        this.quat = new THREE.Quaternion(0, 0, 0, 1);
        this.mass = 0;
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        
        scene.add(this.mesh);
    }

    setPosition(newPosition) {
        this.pos = newPosition;
        this.mesh.position.copy(this.pos);
    }

    get Mesh() {
        return this.mesh;
    }
}

class Plane extends SceneSubject {
    constructor(scene, ammo, physicsWorld) {
        let geometry = new THREE.BoxGeometry(30, 2, 30)
        let material = new THREE.MeshLambertMaterial({ color: 0x808080 });
        super(scene, geometry, material);

        this.pos = new THREE.Vector3(0,0,0);
        this.scale = new THREE.Vector3(30,2,30);

        this.mesh.position.copy(this.pos);
        this.mesh.rotation.copy(this.quat);

        let transform = new ammo.btTransform();
        transform.setIdentity();
        transform.setOrigin(new ammo.btVector3(this.pos.x, this.pos.y, this.pos.z));
        transform.setRotation(new ammo.btQuaternion(this.quat.x, this.quat.y, this.quat.z,this.quat.w));

        let motionState = new ammo.btDefaultMotionState(transform);

        let localInertia = new ammo.btVector3(0, 0, 0);

        let shape = new ammo.btBoxShape(new ammo.btVector3(this.scale.x * 0.5, this.scale.y * 0.5, this.scale.z * 0.5));
        shape.setMargin(0.05);
        shape.calculateLocalInertia(this.mass, localInertia);

        let rigidBodyInfo = new ammo.btRigidBodyConstructionInfo(this.mass, motionState, shape, localInertia);
        let rBody = new ammo.btRigidBody(rigidBodyInfo);

        physicsWorld.addRigidBody(rBody);
        //this.mesh.userData.physicBody = rBody;
    }
}

class Ball extends SceneSubject {
    constructor(scene, ammo, physicsWorld,posIn) {
        let geometry = new THREE.SphereGeometry(0.5, 32, 16)
        let material = new THREE.MeshPhongMaterial({ color: 0x0000ff });
        super(scene, geometry, material);

        this.mass = 1;
        this.mesh.position.set(posIn.x,posIn.y,posIn.z);
        
        let transform = new ammo.btTransform();
        transform.setIdentity();
        transform.setOrigin(new ammo.btVector3(posIn.x, posIn.y, posIn.z));
        transform.setRotation(new ammo.btQuaternion(this.quat.x, this.quat.y, this.quat.z, this.quat.w));

        let motionState = new ammo.btDefaultMotionState(transform);

        let localInertia = new ammo.btVector3(0, 0, 0);

        let shape = new ammo.btSphereShape(0.5);
        shape.setMargin(0.05);
        shape.calculateLocalInertia(this.mass, localInertia);

        let rigidBodyInfo = new ammo.btRigidBodyConstructionInfo(this.mass, motionState, shape, localInertia);
        let rBody = new ammo.btRigidBody(rigidBodyInfo);

        physicsWorld.addRigidBody(rBody);
        this.mesh.userData.physicBody = rBody;
    }
}

export { SceneSubject, Plane, Ball };