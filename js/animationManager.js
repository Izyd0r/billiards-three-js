class AnimationManager {
    constructor(speedBarOne, speedBarTwo, speedBarThree) {
      this.speedBarOne = speedBarOne;
      this.speedBarTwo = speedBarTwo;
      this.speedBarThree = speedBarThree;
      this.animationTimeoutId = null;
    }
  
    async runLoop() {
      let i = 0;
  
      function animate() {
        if (i === 0) {
          this.speedBarOne.visible = true;
        } else if (i === 1) {
          this.speedBarTwo.visible = true;
        } else if (i === 2) {
          this.speedBarThree.visible = true;
        }
  
        if (i < 3) {
          i++;
          this.animationTimeoutId = setTimeout(animate.bind(this), 1000);}
      }
  
      animate.call(this);
  
      this.stopAnimation.bind(this);
    }
  
    stopAnimation() {
      clearTimeout(this.animationTimeoutId);
      console.log("animation stopped");
    }
  }