class GraphicObject {
  constructor(scene, geometry, material, startingPosition, startingQuaternion) {
    this.initialize(startingPosition, startingQuaternion);
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    scene.add(this.mesh);
  }

  initialize(startingPosition, startingQuaternion) {
    this.pos = startingPosition || new THREE.Vector3(0, 0, 0);
    this.quat = startingQuaternion || new THREE.Quaternion(0, 0, 0, 1);
  }

  setPosition(newPosition) {
    this.pos = newPosition;
    this.mesh.position.copy(this.pos);
  }

  setScale(newScale) {
    this.scale = newScale;
    this.mesh.scale.copy(this.scale);
  }

  setQuaternion(newQuaternion) {
    this.quat = newQuaternion;
    this.mesh.rotation.copy(this.quat);
  }

  get Mesh() {
    return this.mesh;
  }

  get Position() {
    return this.pos;
  }

  get Scale() {
    return this.scale;
  }

  get Quaternion() {
    return this.quat;
  }
}

class PhysicsObject {
  constructor(graphicObject, ammo, physicsWorld, physicsShape, startingMass) {
    this.mass = startingMass;

    this.transform = new ammo.btTransform();
    this.transform.setIdentity();
    this.transform.setOrigin(
      new ammo.btVector3(
        graphicObject.Position.x,
        graphicObject.Position.y,
        graphicObject.Position.z
      )
    );
    this.transform.setRotation(
      new ammo.btQuaternion(
        graphicObject.Quaternion.x,
        graphicObject.Quaternion.y,
        graphicObject.Quaternion.z,
        graphicObject.Quaternion.w
      )
    );

    this.motionState = new ammo.btDefaultMotionState(this.transform);
    this.localInertia = new ammo.btVector3(0, 0, 0);

    this.shape = physicsShape;
    this.shape.setMargin(0.05);
    this.shape.calculateLocalInertia(this.mass, this.localInertia);

    this.rigidBodyInfo = new ammo.btRigidBodyConstructionInfo(
      this.mass,
      this.motionState,
      this.shape,
      this.localInertia
    );
    this.rBody = new ammo.btRigidBody(this.rigidBodyInfo);
    physicsWorld.addRigidBody(this.rBody);
    graphicObject.Mesh.userData.physicBody = this.rBody;
  }

  get rigibBody() {
    return this.rBody;
  }
}

class GameObject {
  constructor(
    scene,
    ammo,
    pWorld,
    geometry,
    material,
    pos,
    quat,
    pShape,
    mass,
    texture = 0
  ) {
    if (!texture) this.ObjectTexture = new THREE.TextureLoader().load(texture);
    this.GraphicObject = new GraphicObject(
      scene,
      geometry,
      material,
      pos,
      quat
    );
    this.PhysicsObject = new PhysicsObject(
      this.GraphicObject,
      ammo,
      pWorld,
      pShape,
      mass
    );
  }
}

class BillBall extends GameObject {
  constructor(scene, ammo, pWorld, pos, texture) {
    super(
      scene,
      ammo,
      pWorld,
      new THREE.SphereGeometry(0.08, 32, 16),
      new THREE.MeshPhongMaterial({ map: texture }),
      pos,
      new THREE.Quaternion(0, 0, Math.PI/3, 1),
      new ammo.btSphereShape(0.08),
      1,
      texture
    );
    this.GraphicObject.Mesh.receiveShadow = true;
    this.GraphicObject.Mesh.castShadow = true;
  }

  get ObjectTextureContext() {
    return this.ObjectTexture;
  }

  get PhysicsObjectContext() {
    return this.PhysicsObject;
  }
}

// for testing purpose
class Plane extends GraphicObject {
  constructor(scene, ammo, physicsWorld) {
    let geometry = new THREE.BoxGeometry(9, 0.1, 4.5);
    let material = new THREE.MeshLambertMaterial({ color: 0x808080 });
    super(scene, geometry, material);

    this.pos = new THREE.Vector3(0, 0, 0);
    this.scale = new THREE.Vector3(9, 0.1, 4.5);

    this.mesh.receiveShadow = true;

    this.mesh.position.copy(this.pos);
    this.mesh.rotation.copy(this.quat);

    let transform = new ammo.btTransform();
    transform.setIdentity();
    transform.setOrigin(new ammo.btVector3(this.pos.x, this.pos.y, this.pos.z));
    transform.setRotation(
      new ammo.btQuaternion(this.quat.x, this.quat.y, this.quat.z, this.quat.w)
    );

    let motionState = new ammo.btDefaultMotionState(transform);

    let localInertia = new ammo.btVector3(0, 0, 0);
    // make this available for programmer
    let shape = new ammo.btBoxShape(
      new ammo.btVector3(
        this.scale.x * 0.5,
        this.scale.y * 0.5,
        this.scale.z * 0.5
      )
    );

    shape.setMargin(0.05);
    shape.calculateLocalInertia(this.mass, localInertia);

    let rigidBodyInfo = new ammo.btRigidBodyConstructionInfo(
      this.mass,
      motionState,
      shape,
      localInertia
    );
    let rBody = new ammo.btRigidBody(rigidBodyInfo);

    physicsWorld.addRigidBody(rBody);
    //this.mesh.userData.physicBody = rBody;
  }
}

// for testing purpose
class Ball extends GraphicObject {
  constructor(scene, ammo, physicsWorld, posIn) {
    let geometry = new THREE.SphereGeometry(0.5, 32, 16);
    let material = new THREE.MeshPhongMaterial({ color: 0x0000ff });
    super(scene, geometry, material);

    this.mass = 1;
    this.mesh.position.set(posIn.x, posIn.y, posIn.z);

    let transform = new ammo.btTransform();
    transform.setIdentity();
    transform.setOrigin(new ammo.btVector3(posIn.x, posIn.y, posIn.z));
    transform.setRotation(
      new ammo.btQuaternion(this.quat.x, this.quat.y, this.quat.z, this.quat.w)
    );

    let motionState = new ammo.btDefaultMotionState(transform);

    let localInertia = new ammo.btVector3(0, 0, 0);

    let shape = new ammo.btSphereShape(0.5);
    shape.setMargin(0.05);
    shape.calculateLocalInertia(this.mass, localInertia);

    let rigidBodyInfo = new ammo.btRigidBodyConstructionInfo(
      this.mass,
      motionState,
      shape,
      localInertia
    );
    let rBody = new ammo.btRigidBody(rigidBodyInfo);

    physicsWorld.addRigidBody(rBody);
    this.mesh.userData.physicBody = rBody;
  }
}

export { GraphicObject, PhysicsObject, Plane, Ball, BillBall, GameObject };
