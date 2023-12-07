import Ammo from "./lib/ammo/ammo.js";
import * as Geometries from "./geometries.js";
import { SceneSubject } from "./SceneSubject.js";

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
    this.tempTrannnsform = new Ammo.btTransform();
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
    var geometry = new THREE.BoxGeometry(1, 1, 1);
    var material = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    this.cube = new THREE.Mesh(geometry, material);
    this.plane = new Geometries.GeometryPlane();
    this.subject = new SceneSubject(
      this.scene,
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: 0xffff00 })
    );
    this.subject.setPosition(new THREE.Vector3(1,4,3));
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
    this.scene.add(this.cube);
    this.scene.add(this.plane.Plane);
    this.scene.add(this.light);
  }

  // Main loop
  update() {
    //for(let i=0; i<sceneSubjects.length; i++)
    //  sceneSubjects[i].update();

    this.renderer.render(this.scene, this.camera);
  }
}

export { SceneManager };
