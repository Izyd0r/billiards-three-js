class AnimationManager {
    constructor(speedBarOne, speedBarTwo, speedBarThree) {
      this.speedBarOne = speedBarOne;
      this.speedBarTwo = speedBarTwo;
      this.speedBarThree = speedBarThree;
      this.mode = 1;
      this.isRunning = false;
      this.animationTimeoutId;
    }
  
    async runLoop() {
      if(this.isRunning) {
        if (this.mode === 1) {
          await this.animateUp();
          this.mode = 2;
      } else if (this.mode === 2) {
          await this.animateDown();
          this.mode = 1;
      }
      this.runLoop();
      }
  }

    async animateUp() {
      await this.animateBar(this.speedBarOne, true, 1000);
      await this.animateBar(this.speedBarTwo, true, 1000);
      await this.animateBar(this.speedBarThree, true, 1000);
  }
  
  async animateDown() {
      await this.animateBar(this.speedBarThree, false,1000);
      await this.animateBar(this.speedBarTwo, false,1000);
      await this.animateBar(this.speedBarOne, true,1000);
  }

    async animateBar(bar, isVisible,duration) {
      return new Promise(resolve => {
          const start = performance.now();
          const animate = (time) => {
              const progress = (time - start) / duration;
              const newPosition = isVisible ? Math.min(progress, 1) : Math.max(1 - progress, 0);
  
              bar.visible = newPosition > 0;
              if (progress < 1) {
                this.animationTimeoutId = requestAnimationFrame(animate);
              } else {
                  resolve();
              }
          };
  
          cancelAnimationFrame(this.animationTimeoutId);
          this.animationTimeoutId = requestAnimationFrame(animate);
          switch (bar) {
            case this.speedBarOne:
                this.force = 15;
                break;
            case this.speedBarTwo:
                this.force = 30;
                break;
            case this.speedBarThree:
                this.force = 55;
                break;
            default:
                this.force = 0;
        }
      });
  }
  stopAnimation() {
    this.isRunning = false; 
    cancelAnimationFrame(this.animationTimeoutId);
    this.speedBarOne.visible = false;
    this.speedBarTwo.visible = false;
    this.speedBarThree.visible = false;
    this.mode = 1;
  }
  runAnimation() {
    this.isRunning = true;
  }

  get Force() {
    return this.force;
  }
  }