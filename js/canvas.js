import Ammo from "./physics/ammo.js";
import GeometryPlane from "./geometries.js";

export default class Canvas {
  constructor() {
    this.clock = new THREE.Clock();

    this.rigidBodies = [];

    this.createScene();
    this.createCamera();
    this.createRenderer();

    this.createGeometry();
    this.createLight();

    this.initScene();

    this.startAmmo();

    this.input();
    this.update(); // ?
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

  startAmmo() {
    Ammo().then((Ammo) => {
      Ammo = Ammo;
      this.ammoClone = Ammo;
      this.createAmmo(Ammo);
    });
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
    var geometry = new THREE.BoxGeometry(1, 1, 1);
    var material = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    this.cube = new THREE.Mesh(geometry, material);
    this.plane = new GeometryPlane();
  }

  createLight() {
    this.light = new THREE.PointLight(0xffffff, 3, 100);
    this.light.position.set(0, 50, 0);
  }

  input() {
    document.addEventListener("keydown", (event) => {
      switch (event.key) {
        case "ArrowLeft":
          this.cameraVelocityX = -1;
          break;
        case "ArrowRight":
          this.cameraVelocityX = 1;
          break;
        default:
          break;
      }
    });

    document.addEventListener("keyup", (event) => {
      switch (event.key) {
        case "ArrowLeft":
        case "ArrowRight":
          this.cameraVelocityX = 0;
          break;
        default:
          break;
      }
    });
  }

  initScene() {
    this.scene.add(this.cube);
    this.scene.add(this.plane.Plane);
    this.scene.add(this.light);
  }

  // Main loop
  update() {
    this.camera.position.x +=
      this.cameraSpeed * this.cameraVelocityX * this.clock.getDelta();
    this.cube.rotation.z += 0.01;
    this.cube.rotation.y += 0.02;
    this.renderer.render(this.scene, this.camera);
  }
}
