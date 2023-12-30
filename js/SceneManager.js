import Ammo from "./lib/ammo/ammo.js";
import * as GameObjects from "./GameObjects.js";

class SceneManager {
  constructor() {
    this.clock = new THREE.Clock();

    this.rigidBodies = [];
    this.ammoClone = null;

    this.createScene();
    this.createCamera();
    this.createRenderer();

    this.startAmmo().then(() => {
      this.createGeometry();
      this.createLight();
      this.initScene();
      this.input();
    });
  }

  createScene() {
    this.scene = new THREE.Scene();
  }

  createCamera() {
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.z = 5;
    this.camera.position.y = 10;
    this.camera.lookAt(new THREE.Vector3(0, 0, 0));
    this.cameraSpeed = 100;
    this.cameraVelocityX = 0;
  }

  createRenderer() {
    this.renderer = new THREE.WebGLRenderer();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(this.renderer.domElement);
  }

  async startAmmo() {
    try {
      this.ammoClone = await Ammo();
      this.createAmmo(this.ammoClone);
    } catch (error) {
      console.error("Error when initializing Ammo.js:", error);
    }
  }

  createAmmo(Ammo = this.ammoClone) {
    this.tempTransform = new Ammo.btTransform();
    this.setupPhysicWorld(Ammo);
  }

  setupPhysicWorld(Ammo = this.ammoClone) {
    let collisionConfiguration = new Ammo.btDefaultCollisionConfiguration();
    let dispatcher = new Ammo.btCollisionDispatcher(collisionConfiguration);
    let overlappingPairCache = new Ammo.btDbvtBroadphase();
    let solver = new Ammo.btSequentialImpulseConstraintSolver();

    this.physicsWorld = new Ammo.btDiscreteDynamicsWorld(
      dispatcher,
      overlappingPairCache,
      solver,
      collisionConfiguration
    );
    this.physicsWorld.setGravity(new Ammo.btVector3(0, -9.8, 0));
    console.log("physics world initialized");
  }

  // getters
  get ammoContext() {
    return this.ammoClone;
  }

  // Game objects are created here
  createGeometry() {
    console.log(this.ammoClone);

    this.plane = new GameObjects.Plane(
      this.scene,
      this.ammoClone,
      this.physicsWorld
    );
    this.PhysicsPlane = new GameObjects.PhysicsObject(
      this.plane,
      this.ammoClone,
      this.physicsWorld,
      new this.ammoClone.btBoxShape(
        new this.ammoClone.btVector3(
          this.plane.Scale.x * 0.5,
          this.plane.Scale.y * 0.5,
          this.plane.Scale.z * 0.5
        )
      ),
      0
    );

    

    for(let i = 0; i < 1000; i++) {
      let ball = new GameObjects.Ball(this.scene, this.ammoClone, this.physicsWorld,new THREE.Vector3(-1,i+50,-1));
      this.rigidBodies.push(ball.Mesh);
    }
  }

  createLight() {
    this.light = new THREE.PointLight(0xffffff, 3, 100);
    this.light.position.set(0, 50, 0);
  }

  input() {
    this.controls = new THREE.OrbitControls(this.camera);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.1;
  }

  initScene() {
    this.scene.add(this.light);
  }

  // Main loop

  updatePhysics(delta) {
    this.physicsWorld.stepSimulation(delta, 10);
    for (let i = 0; i < this.rigidBodies.length; i++) {
      let threeObject = this.rigidBodies[i];
      let ammoObject = threeObject.userData.physicBody; // Poprawione 'physicBody' na 'physicsBody'
      let ms = ammoObject.getMotionState();
  
      if (ms) {
        ms.getWorldTransform(this.tempTransform);
        let pos = this.tempTransform.getOrigin(); // Poprawione 'tempTrannnsform' na 'tempTransform'
        let quat = this.tempTransform.getRotation(); // Poprawione 'tempTrannnsform' na 'tempTransform'
        threeObject.position.set(pos.x(), pos.y(), pos.z());
        threeObject.quaternion.set(quat.x(), quat.y(), quat.z(), quat.w());
      }
    }
    
  }

  update() {
    //for(let i=0; i<sceneSubjects.length; i++)
    //  sceneSubjects[i].update();
    this.delta = this.clock.getDelta();
    if (this.physicsWorld) this.updatePhysics(this.delta);
    this.renderer.render(this.scene, this.camera);
  }
}

export { SceneManager };
