class GeometryPlane {
  constructor() {
    this.pos = { x: 0, y: -2, z: 0 };
    this.scale = { x: 30, y: 2, z: 30 };
    this.quaternion = { x: 0, y: 0, z: 0, w: 1 };
    this.mass = 0;
    this.color = 0x808080;

    this.plane = new THREE.Mesh(
      new THREE.BoxGeometry(this.scale.x, this.scale.y, this.scale.z),
      new THREE.MeshLambertMaterial({ color: this.color })
    );

    this.plane.position.set(this.pos.x,this.pos.y,this.pos.z);

    this.plane.castShadow = true;
    this.plane.receiveShadow = true;

    
  }

  get Plane() {
    return this.plane;
  }
}

export {GeometryPlane};