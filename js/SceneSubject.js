class SceneSubject {
    constructor(scene,geometry,material)
    {
        this.pos = new THREE.Vector3(0,0,0);
        this.scale = new THREE.Vector3(0,0,0);
        this.quat = new THREE.Quaternion(0,0,0,1);
        this.mass = 0;
        this.mesh = new THREE.Mesh(geometry,material);
        scene.add(this.mesh);
    }

    setPosition(newPosition)
    {
        this.pos = newPosition;
        this.mesh.position.copy(this.pos);
    }
}
export {SceneSubject};