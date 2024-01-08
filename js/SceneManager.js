import * as GameObjects from "./GameObjects.js";

function shuffleArray(array) {
  for (var i = array.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

class SceneManager {
  constructor(Ammo) {
    this.clock = new THREE.Clock();

    this.rigidBodies = [];
    this.rigidBodiesBalls = [];
    this.ammoClone = Ammo;

    // game logic
    this.holes = [];
    this.playerTurn = true;
    this.WhichPlayer = 1;
    this.startClickTime;
    this.endClickTime;
    this.playerOneScore = 0;
    this.playerTwoScore = 0;
    this.zforBallsOne = 1.6;
    this.zforBallsTwo = 1.6;
    this.hasPlayerTurnChanged = false;
    this.playerOnePocketedWrongBalls = 0;
    this.playerTwoPocketedWrongBalls = 0;
    this.flagforcheck = true;

    this.contentScorePlayerOne = document.getElementById("playerOneScore");
    this.contentScorePlayerTwo = document.getElementById("playerTwoScore");

    this.createAmmo(Ammo);
    this.createScene();
    this.createCamera();
    this.createRenderer();
    this.createGeometry();
    this.createLight();
    this.initScene();
    this.input();
  }

  initScene() {
    this.contentScorePlayerOne.textContent = 0;
    this.contentScorePlayerTwo.textContent = 0;
  }

  areAllBallsStopped() {
    for (let i = 0; i < this.rigidBodiesBalls.length; i++) {
      let ammoObject = this.rigidBodiesBalls[i].userData.physicBody;
      let linearVelocity = ammoObject.getLinearVelocity();
      let speed = linearVelocity.length();
      if (speed > 0.01) {
        return false;
      }
    }

    return true;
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
    this.camera.position.x = -5;
    this.camera.position.y = 5;
    this.camera.lookAt(new THREE.Vector3(0, 0, 0));
    this.cameraSpeed = 100;
    this.cameraVelocityX = 0;
  }

  createRenderer() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.toneMapping = THREE.ReinhardToneMapping;
    this.renderer.setPixelRatio(window.devicePixelRatio);
    document.body.appendChild(this.renderer.domElement);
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
    var path = "textures/frozen_";
    var format = ".jpg";
    var urls = [
      path + "ft" + format,
      path + "bk" + format,
      path + "up" + format,
      path + "dn" + format,
      path + "rt" + format,
      path + "lf" + format,
    ];
    var reflectionCube = new THREE.CubeTextureLoader().load(urls);
    reflectionCube.format = THREE.RGBFormat;
    this.scene.background = reflectionCube;

    let clothTexture = new THREE.TextureLoader().load(
      "../textures/green-cloth.jpg"
    );

    this.mainPlane = new GameObjects.GameObject(
      this.scene,
      this.ammoClone,
      this.physicsWorld,
      new THREE.BoxGeometry(9.1, 0.1, 4.5),
      new THREE.MeshLambertMaterial({ color: 0x888888, map: clothTexture }),
      new THREE.Vector3(0, 0, 0),
      new THREE.Quaternion(0, 0, 0, 1),
      new this.ammoClone.btBoxShape(
        new this.ammoClone.btVector3(9.1 * 0.5, 0.1 * 0.5, 4.5 * 0.5)
      ),
      0
    );
    this.rigidBodies.push(this.mainPlane.GraphicObject.Mesh);

    this.roof = new GameObjects.GameObject(
      this.scene,
      this.ammoClone,
      this.physicsWorld,
      new THREE.BoxGeometry(10, 0.01, 5),
      new THREE.MeshLambertMaterial({
        color: 0x888888,
        transparent: true,
        opacity: 0,
      }),
      new THREE.Vector3(0, 0.25, 0),
      new THREE.Quaternion(0, 0, 0, 1),
      new this.ammoClone.btBoxShape(
        new this.ammoClone.btVector3(10 * 0.5, 0.01 * 0.5, 5 * 0.5)
      ),
      0
    );
    this.rigidBodies.push(this.roof.GraphicObject.Mesh);
    this.roof.GraphicObject.Mesh.visible = false;

    let holePosition = [];
    holePosition.push(4.6, 2.45);
    holePosition.push(-4.6, 2.45);
    holePosition.push(0, 2.5);

    holePosition.push(4.6, -2.45);
    holePosition.push(-4.6, -2.45);
    holePosition.push(0, -2.5);

    for (let i = 0; i < 12; i += 2) {
      let hole = new GameObjects.GameObject(
        this.scene,
        this.ammoClone,
        this.physicsWorld,
        new THREE.RingGeometry(0.2, 0.5, 25),
        new THREE.MeshLambertMaterial({ color: 0x888888, map: clothTexture }),
        new THREE.Vector3(holePosition[i], 0.05, holePosition[i + 1]),
        new THREE.Quaternion(-1, 0, 0, 1),
        new this.ammoClone.btBoxShape(new this.ammoClone.btVector3(0, 0, 0)),
        0
      );
      this.rigidBodies.push(hole.GraphicObject.Mesh);

      let boxHole = new GameObjects.GraphicObject(
        this.scene,
        new THREE.BoxGeometry(0.5, 0.1, 0.35),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          opacity: 0.5,
          transparent: true,
        }),
        new THREE.Vector3(holePosition[i], -0.05, holePosition[i + 1]),
        new THREE.Quaternion(0, 0, 0, 1)
      );
      boxHole.Mesh.position.set(holePosition[i], -0.25, holePosition[i + 1]);
      this.holes.push(boxHole.Mesh);
    }

    let shortWallPositions = [];
    shortWallPositions.push(new THREE.Vector3(-0.4, 0.15, -2.7));
    shortWallPositions.push(new THREE.Vector3(0.4, 0.15, -2.7));
    shortWallPositions.push(new THREE.Vector3(-4.22, 0.15, -2.7));

    shortWallPositions.push(new THREE.Vector3(-4.95, 0.15, -2.15));
    shortWallPositions.push(new THREE.Vector3(4.22, 0.15, -2.7));
    shortWallPositions.push(new THREE.Vector3(4.95, 0.15, -2.15));

    shortWallPositions.push(new THREE.Vector3(-4.22, 0.15, 2.7));
    shortWallPositions.push(new THREE.Vector3(-4.95, 0.15, 2.15));
    shortWallPositions.push(new THREE.Vector3(4.22, 0.15, 2.7));

    shortWallPositions.push(new THREE.Vector3(4.95, 0.15, 2.15));
    shortWallPositions.push(new THREE.Vector3(-0.4, 0.15, 2.7));
    shortWallPositions.push(new THREE.Vector3(0.4, 0.15, 2.7));

    let shortWallQuaternion = [];

    shortWallQuaternion.push(new THREE.Quaternion(0, Math.PI / 4, 0, 1));
    shortWallQuaternion.push(new THREE.Quaternion(0, -Math.PI / 4, 0, 1));
    shortWallQuaternion.push(new THREE.Quaternion(0, 2, 0, 1));

    shortWallQuaternion.push(new THREE.Quaternion(0, 2, 0, 1));
    shortWallQuaternion.push(new THREE.Quaternion(0, -2, 0, 1));
    shortWallQuaternion.push(new THREE.Quaternion(0, -2, 0, 1));

    shortWallQuaternion.push(new THREE.Quaternion(0, -2, 0, 1));
    shortWallQuaternion.push(new THREE.Quaternion(0, -2, 0, 1));
    shortWallQuaternion.push(new THREE.Quaternion(0, 2, 0, 1));

    shortWallQuaternion.push(new THREE.Quaternion(0, 2, 0, 1));
    shortWallQuaternion.push(new THREE.Quaternion(0, -Math.PI / 4, 0, 1));
    shortWallQuaternion.push(new THREE.Quaternion(0, Math.PI / 4, 0, 1));

    for (let i = 0; i < 12; i++) {
      let shortWall = new GameObjects.GameObject(
        this.scene,
        this.ammoClone,
        this.physicsWorld,
        new THREE.BoxGeometry(0.75, 0.25, 0.5),
        new THREE.MeshLambertMaterial({ color: 0x888888, map: clothTexture }),
        shortWallPositions[i],
        shortWallQuaternion[i],
        new this.ammoClone.btBoxShape(
          new this.ammoClone.btVector3(0.75 * 0.5, 0.25 * 0.5, 0.5 * 0.5)
        ),
        0
      );
      this.rigidBodies.push(shortWall.GraphicObject.Mesh);
      shortWall.PhysicsObject.rigidBody.setRestitution(0.5);
    }

    let mediumWallPosition = [];
    mediumWallPosition.push(new THREE.Vector3(-2.22, 0.15, -2.5));
    mediumWallPosition.push(new THREE.Vector3(2.22, 0.15, -2.5));
    mediumWallPosition.push(new THREE.Vector3(-2.22, 0.15, 2.5));
    mediumWallPosition.push(new THREE.Vector3(2.22, 0.15, 2.5));

    for (let i = 0; i < 4; i++) {
      let wall = new GameObjects.GameObject(
        this.scene,
        this.ammoClone,
        this.physicsWorld,
        new THREE.BoxGeometry(3.95, 0.25, 0.5),
        new THREE.MeshLambertMaterial({ color: 0x888888, map: clothTexture }),
        mediumWallPosition[i],
        new THREE.Quaternion(0, 0, 0, 1),
        new this.ammoClone.btBoxShape(
          new this.ammoClone.btVector3(3.95 * 0.5, 0.25 * 0.5, 0.5 * 0.5)
        ),
        0
      );
      this.rigidBodies.push(wall.GraphicObject.Mesh);
      wall.PhysicsObject.rigidBody.setRestitution(0.5);
    }

    let smallMediumWallPosition = [];
    let smallMediumWallQuaternion = [];
    smallMediumWallPosition.push(new THREE.Vector3(-4.866, 0.15, -2.8));
    smallMediumWallPosition.push(new THREE.Vector3(4.866, 0.15, -2.8));
    smallMediumWallPosition.push(new THREE.Vector3(-4.866, 0.15, 2.8));
    smallMediumWallPosition.push(new THREE.Vector3(4.866, 0.15, 2.8));
    smallMediumWallQuaternion.push(new THREE.Quaternion(0, -3, 0, 1));
    smallMediumWallQuaternion.push(new THREE.Quaternion(0, 3, 0, 1));
    smallMediumWallQuaternion.push(new THREE.Quaternion(0, 3, 0, 1));
    smallMediumWallQuaternion.push(new THREE.Quaternion(0, -3, 0, 1));

    for (let i = 0; i < 4; i++) {
      let tablewall = new GameObjects.GameObject(
        this.scene,
        this.ammoClone,
        this.physicsWorld,
        new THREE.BoxGeometry(1.415, 0.25, 0.5),
        new THREE.MeshLambertMaterial({ color: 0x888888, map: clothTexture }),
        smallMediumWallPosition[i],
        smallMediumWallQuaternion[i],
        new this.ammoClone.btBoxShape(
          new this.ammoClone.btVector3(0.75 * 0.5, 0.25 * 0.5, 0.5 * 0.5)
        ),
        0
      );
      this.rigidBodies.push(tablewall.GraphicObject.Mesh);
      tablewall.PhysicsObject.rigidBody.setRestitution(0.5);
    }

    let longWallPosition = [];
    longWallPosition.push(new THREE.Vector3(0, 0.15, -2.87));
    longWallPosition.push(new THREE.Vector3(0, 0.15, 2.87));
    let anotherLongWallPosition = [];
    anotherLongWallPosition.push(new THREE.Vector3(-4.775, 0.15, 0));
    anotherLongWallPosition.push(new THREE.Vector3(4.775, 0.15, 0));

    for (let i = 0; i < 2; i++) {
      let wall = new GameObjects.GameObject(
        this.scene,
        this.ammoClone,
        this.physicsWorld,
        new THREE.BoxGeometry(1.1, 0.25, 0.5),
        new THREE.MeshLambertMaterial({ color: 0x888888, map: clothTexture }),
        longWallPosition[i],
        new THREE.Quaternion(0, 0, 0, 1),
        new this.ammoClone.btBoxShape(
          new this.ammoClone.btVector3(0.75 * 0.5, 0.25 * 0.5, 0.5 * 0.5)
        ),
        0
      );
      this.rigidBodies.push(wall.GraphicObject.Mesh);

      let anotherWall = new GameObjects.GameObject(
        this.scene,
        this.ammoClone,
        this.physicsWorld,
        new THREE.BoxGeometry(0.5, 0.25, 3.995),
        new THREE.MeshLambertMaterial({ color: 0x888888, map: clothTexture }),
        anotherLongWallPosition[i],
        new THREE.Quaternion(0, 0, 0, 1),
        new this.ammoClone.btBoxShape(
          new this.ammoClone.btVector3(0.5 * 0.5, 0.25 * 0.5, 3.95 * 0.5)
        ),
        0
      );
      this.rigidBodies.push(anotherWall.GraphicObject.Mesh);
      anotherWall.PhysicsObject.rigidBody.setRestitution(0.5);
      wall.PhysicsObject.rigidBody.setRestitution(0.5);
    }

    this.logicPlane = new GameObjects.GameObject(
      this.scene,
      this.ammoClone,
      this.physicsWorld,
      new THREE.BoxGeometry(1000, 0.1, 1000),
      new THREE.MeshLambertMaterial({
        color: 0x888888,
        opacity: 0,
        transparent: true,
      }),
      new THREE.Vector3(0, 0, 0),
      new THREE.Quaternion(0, 0, 0, 1),
      new this.ammoClone.btStaticPlaneShape(new Ammo.btVector3(0, 1, 0), -1),
      0
    );

    let cueballTexture = new THREE.TextureLoader().load(
      "../textures/BallCue.jpg"
    );
    this.CueBall = new GameObjects.BillBall(
      this.scene,
      this.ammoClone,
      this.physicsWorld,
      new THREE.Vector3(0, 0.2, 0),
      cueballTexture
    );
    this.CueBall.PhysicsObject.rigidBody.setMassProps(
      9,
      new this.ammoClone.btVector3(0, 0, 0)
    );
    this.rigidBodies.push(this.CueBall.GraphicObject.Mesh);
    this.rigidBodiesBalls.push(this.CueBall.GraphicObject.Mesh);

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
        let ball = new GameObjects.BillBall(
          this.scene,
          this.ammoClone,
          this.physicsWorld,
          new THREE.Vector3(x, 0.2, z),
          ballTexture,
          combinedArray[ballNumber]
        );
        this.rigidBodies.push(ball.GraphicObject.Mesh);
        this.rigidBodiesBalls.push(ball.GraphicObject.Mesh);

        ballNumber++;
      }
      numberOfBallInRow += 1;
    }

    // visual effects / arrow
    let arrowGeometry = new THREE.BufferGeometry();
    let vertices = new Float32Array([0.25, 0, 0.04, 0.4, 0, 0, 0.25, 0, -0.04]);
    arrowGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(vertices, 3)
    );
    this.arrowMaterial = new THREE.MeshBasicMaterial({
      color: 0xff0000,
      side: THREE.DoubleSide,
    });
    this.arrowMesh = new THREE.Mesh(arrowGeometry, this.arrowMaterial);
    this.scene.add(this.arrowMesh);

    let meterGeometry = new THREE.BufferGeometry();
    let meterVertices = new Float32Array([
      -0.15, 0, -0.05, -0.15, 0, 0.05, -0.2, 0, 0.05,

      -0.2, 0, 0.05, -0.2, 0, -0.05, -0.15, 0, -0.05,
    ]);

    meterGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(meterVertices, 3)
    );
    let basicMeter = new THREE.MeshBasicMaterial({
      color: 0x00ff00,
      side: THREE.DoubleSide,
    });
    this.speedBarOne = new THREE.Mesh(meterGeometry, basicMeter);

    let meterGeometryTwo = new THREE.BufferGeometry();
    let meterVerticesTwo = new Float32Array([
      -0.25, 0, -0.1, -0.25, 0, 0.1, -0.3, 0, 0.1,

      -0.3, 0, 0.1, -0.3, 0, -0.1, -0.25, 0, -0.1,
    ]);

    meterGeometryTwo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(meterVerticesTwo, 3)
    );
    let basicMeterTwo = new THREE.MeshBasicMaterial({
      color: 0xffff00,
      side: THREE.DoubleSide,
    });
    this.speedBarTwo = new THREE.Mesh(meterGeometryTwo, basicMeterTwo);

    let meterGeometryThree = new THREE.BufferGeometry();
    let meterVerticesThree = new Float32Array([
      -0.35, 0, -0.15, -0.35, 0, 0.15, -0.4, 0, 0.15,

      -0.4, 0, 0.15, -0.4, 0, -0.15, -0.35, 0, -0.15,
    ]);

    meterGeometryThree.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(meterVerticesThree, 3)
    );
    let basicMeterThree = new THREE.MeshBasicMaterial({
      color: 0xff0000,
      side: THREE.DoubleSide,
    });
    this.speedBarThree = new THREE.Mesh(meterGeometryThree, basicMeterThree);

    this.meterGroup = new THREE.Group();
    this.meterGroup.add(this.speedBarOne);
    this.meterGroup.add(this.speedBarTwo);
    this.meterGroup.add(this.speedBarThree);
    this.scene.add(this.meterGroup);
    this.speedBarOne.visible = false;
    this.speedBarTwo.visible = false;
    this.speedBarThree.visible = false;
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
    this.controls = new THREE.OrbitControls(
      this.camera,
      this.renderer.domElement
    );
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.1;
    this.controls.rotateSpeed = 0.1;

    this.ballBeingDragged = null;

    this.raycaster = new THREE.Raycaster();
    this.point = new THREE.Vector2();

    document.addEventListener("mousedown", this.onMouseDown.bind(this));
    document.addEventListener("mouseup", this.onMouseUp.bind(this));
    document.addEventListener("mousemove", this.onMouseMove.bind(this));

    this.animationMangeer = new AnimationManager(
      this.speedBarOne,
      this.speedBarTwo,
      this.speedBarThree
    );
  }

  onMouseMove(event) {
    if (this.playerTurn) {
      this.point.x = (event.clientX / window.innerWidth) * 2 - 1;
      this.point.y = -(event.clientY / window.innerHeight) * 2 + 1;
      this.raycaster.setFromCamera(this.point, this.camera);

      let intersects = this.raycaster.intersectObject(
        this.logicPlane.GraphicObject.Mesh
      );

      if (intersects.length > 0) {
        let intersectionPoint = intersects[0].point;
        let direction = new THREE.Vector3()
          .subVectors(
            intersectionPoint,
            this.CueBall.GraphicObject.Mesh.position
          )
          .normalize();
        let angle = Math.atan2(direction.x, direction.z) - Math.PI / 2;
        this.arrowMesh.rotation.y = angle;
        this.meterGroup.rotation.y = angle;
      }
    }
  }

  onMouseUp(event) {
    if (event.button === 0) this.animationMangeer.stopAnimation();
    this.speedBarOne.visible = false;
    this.speedBarTwo.visible = false;
    this.speedBarThree.visible = false;

    this.endClickTime = new Date().getTime();
    const duration = this.endClickTime - this.startClickTime;
    if (duration <= 1000) {
      this.power = 15;
    } else if (duration > 1000 && duration <= 2000) {
      this.power = 30;
    } else {
      this.power = 55;
    }

    if (this.playerTurn && event.button === 0) {
      this.hasPlayerTurnChanged = true;
      this.point.x = (event.clientX / window.innerWidth) * 2 - 1;
      this.point.y = -(event.clientY / window.innerHeight) * 2 + 1;
      this.raycaster.setFromCamera(this.point, this.camera);

      const intersects = this.raycaster.intersectObject(
        this.logicPlane.GraphicObject.Mesh
      );

      if (intersects.length > 0) {
        const intersectionPoint = intersects[0].point;
        const direction = new THREE.Vector3()
          .subVectors(
            intersectionPoint,
            this.CueBall.GraphicObject.Mesh.position
          )
          .normalize();
        const force = new this.ammoClone.btVector3(direction.x, 0, direction.z);
        force.op_mul(this.power);

        this.CueBall.PhysicsObject.rigidBody.applyCentralImpulse(force);
      }
    }
  }

  onMouseDown(event) {
    this.startClickTime = new Date().getTime();
    if (this.playerTurn && event.button === 0) {
      this.animationMangeer.runLoop();
    }
  }

  checkCollision() {
    for (let i = 0; i < this.holes.length; i++) {
      for (let j = 0; j < this.rigidBodiesBalls.length; j++) {
        let holesBoundingBox = new THREE.Box3().setFromObject(this.holes[i]);
        let ballBoundingBox = new THREE.Box3().setFromObject(
          this.rigidBodiesBalls[j]
        );
        let collisionDetectedForNormalBalls =
          holesBoundingBox.intersectsBox(ballBoundingBox);

        if (collisionDetectedForNormalBalls) {
          this.flagforcheck = false;
          if (
            this.rigidBodiesBalls[j].userData.Stripped === true &&
            this.WhichPlayer === 1
          ) {
            console.log("player one got point");
            this.rigidBodiesBalls[j].userData.pocketedForPlayerOne = true;
            this.playerOneScore += 1;
            this.contentScorePlayerOne.textContent = this.playerOneScore;
            console.log(this.playerOneScore);
          } else if (
            this.rigidBodiesBalls[j].userData.Stripped === false &&
            this.WhichPlayer === 2
          ) {
            console.log("player two got point");
            this.rigidBodiesBalls[j].userData.pocketedForPlayerOne = false;
            this.playerTwoScore += 1;
            this.contentScorePlayerTwo.textContent = this.playerTwoScore;
            console.log(this.playerTwoScore);
          }

          if (
            this.rigidBodiesBalls[j].userData.Stripped === false &&
            this.WhichPlayer === 1
          ) {
            this.playerOnePocketedWrongBalls += 1;
            this.rigidBodiesBalls[j].userData.forDeleting = true;
          } else if (
            this.rigidBodiesBalls[j].userData.Stripped === true &&
            this.WhichPlayer === 2
          ) {
            this.playerTwoPocketedWrongBalls += 1;
            this.rigidBodiesBalls[j].userData.forDeleting = true;
          }

          console.log(7 - this.playerTwoPocketedWrongBalls);
          console.log(7 - this.playerOnePocketedWrongBalls);
          if (this.rigidBodiesBalls[j].userData.Eight === true) {
            if (this.playerOneScore >= 7 - this.playerTwoPocketedWrongBalls) {
              document.getElementById("win").style.visibility = "visible";
              document.getElementById("playerName").textContent = "one";
            } else if (
              this.playerTwoScore >=
              7 - this.playerOnePocketedWrongBalls
            ) {
              document.getElementById("win").style.visibility = "visible";
              document.getElementById("playerName").textContent = "two";
            } else if (
              this.playerOneScore < 7 - this.playerTwoPocketedWrongBalls ||
              this.playerTwoScore < 7 - this.playerOnePocketedWrongBalls
            ) {
              document.getElementById("gameOver").style.visibility = "visible";
            }
          }
        }
      }
    }
  }

  // Main loops

  updatePhysics(delta) {
    this.physicsWorld.stepSimulation(delta, 10);
    for (let i = 0; i < this.rigidBodies.length; i++) {
      let threeObject = this.rigidBodies[i];
      let ammoObject = threeObject.userData.physicBody;
      ammoObject.setActivationState(1);
      let ms = ammoObject.getMotionState();

      if (threeObject.userData.forDeleting === true) {
        for (let j = 0; j < this.rigidBodiesBalls.length; j++) {
          if (this.rigidBodies[i] === this.rigidBodiesBalls[j]) {
            this.rigidBodiesBalls.splice(j, 1);
          }
        }
        this.rigidBodies.splice(i, 1);
        this.scene.remove(threeObject);
      }

      if (ms) {
        ms.getWorldTransform(this.tempTransform);
        let pos = this.tempTransform.getOrigin();
        let quat = this.tempTransform.getRotation();
        threeObject.position.set(pos.x(), pos.y(), pos.z());
        threeObject.quaternion.set(quat.x(), quat.y(), quat.z(), quat.w());

        // pocketed cueball
        if (threeObject.userData.Cueball === true) {
          let ballPosition = threeObject.position;
          if (ballPosition.y < 0.1) {
            threeObject.position.set(0, 0.2, 0);
            let transform = new this.ammoClone.btTransform();
            transform.setIdentity();
            transform.setOrigin(new this.ammoClone.btVector3(0, 0.2, 0));
            ammoObject.setWorldTransform(transform);
            ammoObject.setLinearVelocity(new this.ammoClone.btVector3(0, 0, 0));
            ammoObject.setAngularVelocity(
              new this.ammoClone.btVector3(0, 0, 0)
            );
          }
        }

        // pocketed balls for player
        if (threeObject.userData.pocketedForPlayerOne === true) {
          threeObject.position.set(4.7, 1, this.zforBallsOne);
          ammoObject.setLinearVelocity(new this.ammoClone.btVector3(0, 0, 0));
          ammoObject.setAngularVelocity(new this.ammoClone.btVector3(0, 0, 0));
          // check for balls to delete
          for (let j = 0; j < this.rigidBodiesBalls.length; j++) {
            if (this.rigidBodiesBalls[j] === this.rigidBodies[i]) {
              this.rigidBodiesBalls.splice(j, 1);
            }
          }
          this.rigidBodies.splice(i, 1);
          this.zforBallsOne -= 0.4;
        } else if (threeObject.userData.pocketedForPlayerOne === false) {
          threeObject.position.set(-4.7, 1, this.zforBallsTwo);
          ammoObject.setLinearVelocity(new this.ammoClone.btVector3(0, 0, 0));
          ammoObject.setAngularVelocity(new this.ammoClone.btVector3(0, 0, 0));
          for (let j = 0; j < this.rigidBodiesBalls.length; j++) {
            if (this.rigidBodiesBalls[j] === this.rigidBodies[i]) {
              this.rigidBodiesBalls.splice(j, 1);
            }
          }
          this.rigidBodies.splice(i, 1);
          this.zforBallsTwo -= 0.4;
        }
      }
    }
  }

  update() {
    // gamelogic
    if (this.areAllBallsStopped()) {
      this.playerTurn = true;
      this.arrowMesh.visible = true;
    } else {
      this.playerTurn = false;
      this.arrowMesh.visible = false;
    }

    this.meterGroup.position.set(
      this.CueBall.GraphicObject.Mesh.position.x,
      0.2,
      this.CueBall.GraphicObject.Mesh.position.z
    );
    this.arrowMesh.position.set(
      this.CueBall.GraphicObject.Mesh.position.x,
      0.2,
      this.CueBall.GraphicObject.Mesh.position.z
    );

    if (this.playerTurn === true && this.hasPlayerTurnChanged) {
      this.flagforcheck = true;
      if (this.WhichPlayer === 1) {
        this.arrowMaterial.color.set(0x0000ff);
        this.WhichPlayer = 2;
      } else {
        this.arrowMaterial.color.set(0xff0000);
        this.WhichPlayer = 1;
      }
      this.hasPlayerTurnChanged = false;
    }
    this.controls.update();
    var delta = this.clock.getDelta();
    if (this.physicsWorld) this.updatePhysics(delta);
    this.renderer.render(this.scene, this.camera);

    if (this.flagforcheck) {
      this.checkCollision();
    }
  }
}
export { SceneManager };
