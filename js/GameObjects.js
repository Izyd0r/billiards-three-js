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

  get rigidBody() {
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
  constructor(scene, ammo, pWorld, pos, texture,whichBall) {
    let ballRestituation = 1.2;
    let ballFriction = 0.5;
    super(
      scene,
      ammo,
      pWorld,
      new THREE.SphereGeometry(0.08, 32, 16),
      new THREE.MeshPhongMaterial({ map: texture }),
      pos,
      new THREE.Quaternion(0, 0, Math.PI / 3, 1),
      new ammo.btSphereShape(0.08),
      5,
      texture
    );
    if(whichBall > 8) {
      this.GraphicObject.Mesh.userData.Stripped = true;
    } else if (whichBall < 8) {
      this.GraphicObject.Mesh.userData.Stripped = false;
    } else if (whichBall == 8){
      this.GraphicObject.Mesh.userData.Eight = true;
    } else {
      this.GraphicObject.Mesh.userData.Cueball = true;
    }
    this.GraphicObject.Mesh.receiveShadow = true;
    this.GraphicObject.Mesh.castShadow = true;
    this.PhysicsObject.rigidBody.setRestitution(ballRestituation);
    this.PhysicsObject.rigidBody.setFriction(ballFriction);
    this.PhysicsObject.rigidBody.setAngularFactor(new ammo.btVector3(1, 1, 1));
    this.PhysicsObject.rigidBody.setDamping(0, 0.9);
  }

  get ObjectTextureContext() {
    return this.ObjectTexture;
  }

  get PhysicsObjectContext() {
    return this.PhysicsObject;
  }
}

export { GraphicObject, PhysicsObject, BillBall, GameObject };
