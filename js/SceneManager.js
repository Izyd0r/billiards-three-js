import Ammo from "./lib/ammo/ammo.js";
import * as GameObjects from "./GameObjects.js";

function shuffleArray(array) {
  for (var i = array.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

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
      45,
      window.innerWidth / window.innerHeight,
      1,
      1000
    );
    this.camera.position.z = 2;
    this.camera.position.y = 2;
    this.camera.lookAt(new THREE.Vector3(0, 0, 0));
    this.cameraSpeed = 100;
    this.cameraVelocityX = 0;
  }

  createRenderer() {
    this.renderer = new THREE.WebGLRenderer();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.toneMapping = THREE.ReinhardToneMapping;
    this.renderer.setPixelRatio(window.devicePixelRatio);
    document.body.appendChild(this.renderer.domElement);
  }

  async startAmmo() {
    try {
      this.ammoClone = await Ammo();
      console.log("Ammo.js initialized. Version:",Ammo.VERSION || "Not available");
      this.createAmmo(this.ammoClone);
    } catch (error) {
      console.error("Error when initializing Ammo.js:", error);
    }
  }

  createAmmo(Ammo) {
    this.tempTransform = new Ammo.btTransform();
    this.setupPhysicWorld(Ammo);
  }

  setupPhysicWorld(Ammo) {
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

    let cueballTexture = new THREE.TextureLoader().load(
      "../textures/BallCue.jpg"
    );
    this.CueBall = new GameObjects.BillBall(
      this.scene,
      this.ammoClone,
      this.physicsWorld,
      new THREE.Vector3(0, 0.6, 0),
      cueballTexture
    );
    this.rigidBodies.push(this.CueBall.GraphicObject.Mesh);

    var firstRange = Array.from({ length: 7 }, (_, index) => index + 1);
    var secondRange = Array.from({ length: 7 }, (_, index) => index + 9);
    var combinedArray = firstRange.concat(secondRange);
    shuffleArray(combinedArray);
    combinedArray.splice(4, 0, 8);

    let numberOfBallInRow = 1;
    let ballNumber = 0;
    for (let x = 2; x < 2.64; x += 0.14) {
      for (
        let z = -0.08 * (numberOfBallInRow - 1);
        z < 0.08 * numberOfBallInRow;
        z += 0.16
      ) {
        var ballTexture = new THREE.TextureLoader().load(
          "../textures/Ball" + combinedArray[ballNumber] + ".jpg"
        );
        let balls = new GameObjects.BillBall(
          this.scene,
          this.ammoClone,
          this.physicsWorld,
          new THREE.Vector3(x, 0.6, z),
          ballTexture
        );
        this.rigidBodies.push(balls.GraphicObject.Mesh);
        ballNumber++;
      }
      numberOfBallInRow += 1;
    }
  }

  createLight() {
    const light = new THREE.DirectionalLight(0xffffff, 3);
    light.position.set(0, 100, 0);
    light.castShadow = true;
    this.scene.add(light);
    light.shadow.mapSize.width = 512;
    light.shadow.mapSize.height = 512;
    light.shadow.camera.near = 0.5;
    light.shadow.camera.far = 500;
    const light1 = new THREE.HemisphereLight(0xffffbb, 0x080820, 1);
    this.scene.add(light1);
  }

  input() {
    this.controls = new THREE.OrbitControls(this.camera,this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.1;
    this.controls.rotateSpeed = 0.1;

    this.ballBeingDragged = null;

    this.raycaster = new THREE.Raycaster();
    this.point = new THREE.Vector2();

    document.addEventListener("mousedown", this.onMouseDown.bind(this));
    document.addEventListener("mouseup", this.onMouseUp.bind(this));
  }

  onMouseUp() {
    /*if (this.ballBeingDragged) {
      console.log(this.ballBeingDragged);
    }*/
    let moveX = 1;
    let moveZ = 0;

    const force = new this.ammoClone.btVector3(moveX, 0, moveZ);
    force.op_mul(0.1);

    this.CueBall.PhysicsObject.rigibBody.applyCentralImpulse(force);
    //this.ballBeingDragged = null;
  }

  onMouseDown(event) {
    this.point.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.point.y = -(event.clientY / window.innerHeight) * 2 + 1;
    this.raycaster.setFromCamera(this.point, this.camera);

    const intersects = this.raycaster.intersectObject(
      this.CueBall.GraphicObject.Mesh,false
    );

    if (intersects.length > 0) {
      const selectedBall = intersects[0].object;
      this.ballBeingDragged = selectedBall;
    }
  }

  initScene() {}

  // Main loop

  updatePhysics(delta = this.delta) {
    this.physicsWorld.stepSimulation(delta, 10);
    for (let i = 0; i < this.rigidBodies.length; i++) {
      let threeObject = this.rigidBodies[i];
      let ammoObject = threeObject.userData.physicBody;
      let ms = ammoObject.getMotionState();
      
      if (ms) {
        ms.getWorldTransform(this.tempTransform);
        let pos = this.tempTransform.getOrigin();
        let quat = this.tempTransform.getRotation();
        threeObject.position.set(pos.x(), pos.y(), pos.z());
        threeObject.quaternion.set(quat.x(), quat.y(), quat.z(), quat.w());
      }
    }
  }

  update() {
    this.delta = this.clock.getDelta();
    if (this.physicsWorld) this.updatePhysics(this.delta);
    this.renderer.render(this.scene, this.camera);
  }
}

export { SceneManager };
