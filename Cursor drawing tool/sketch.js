//In my final project, I decided to modify one of my weekly assignments, boids, to create a sketching tool. 
//Instead of drawing with a pen or stylus, the sketching tool allows people to draw using a cursor instead. 
//Neon colours were used such that the contrast is stronger 
//Click on spacebar to remove or clear the artboard
//Click on “P” key to save the sketch as a png file

let boids = [];

function setup() {
  createCanvas(1000, 1000);
  background(0); // Shorthand for black

  // Initialize 3 boids with your specific colors
  boids.push(new Boid(random(width), random(height), color(255, 0, 238, 40))); 
  boids.push(new Boid(random(width), random(height), color(0, 255, 132, 40))); 
  boids.push(new Boid(random(width), random(height), color(83, 83, 227, 40))); 
}

function draw() {
  // No background() here = persistent strokes
  for (let b of boids) {
    b.update();
    b.flock(boids);
    b.borders();
    b.show();
  }
}

function keyPressed() {
  if (key === ' ') background(0);
  if (key === 'p' || key === 'P') saveCanvas('my_artwork', 'png');
}

class Boid {
  constructor(x, y, col) {
    this.pos = createVector(x, y);
    this.vel = p5.Vector.random2D();
    this.acc = createVector(0, 0);
    this.prev = this.pos.copy();
    this.color = col;
    this.maxSpeed = 4;
    this.maxForce = 0.2;
  }

  update() {
    this.prev = this.pos.copy(); // Record position before moving
    this.vel.add(this.acc);
    this.vel.limit(this.maxSpeed);
    this.pos.add(this.vel);
    this.acc.mult(0);
  }

  show() {
    stroke(this.color);
    strokeWeight(5);
    line(this.pos.x, this.pos.y, this.prev.x, this.prev.y);
  }

  applyForce(force) {
    this.acc.add(force);
  }

  flock(others) {
    // 1. Seek the mouse
    let mouse = createVector(mouseX, mouseY);
    let seek = this.steer(mouse);
    
    // 2. Separate from other boids
    let separate = createVector(0, 0);
    let dLimit = 50;
    let count = 0;
    
    for (let other of others) {
      let d = dist(this.pos.x, this.pos.y, other.pos.x, other.pos.y);
      if (d > 0 && d < dLimit) {
        let diff = p5.Vector.sub(this.pos, other.pos);
        diff.normalize();
        diff.div(d);
        separate.add(diff);
        count++;
      }
    }
    
    if (count > 0) {
      separate.div(count);
      separate.setMag(this.maxSpeed);
      separate.sub(this.vel);
      separate.limit(this.maxForce);
    }

    this.applyForce(seek.mult(0.6));
    this.applyForce(separate.mult(2.5));
  }

  steer(target) {
    let desired = p5.Vector.sub(target, this.pos);
    desired.setMag(this.maxSpeed);
    let steer = p5.Vector.sub(desired, this.vel);
    steer.limit(this.maxForce);
    return steer;
  }

  borders() {
    let margin = 2;
    let wrapped = false;
    if (this.pos.x < -margin) { this.pos.x = width + margin; wrapped = true; }
    if (this.pos.x > width + margin) { this.pos.x = -margin; wrapped = true; }
    if (this.pos.y < -margin) { this.pos.y = height + margin; wrapped = true; }
    if (this.pos.y > height + margin) { this.pos.y = -margin; wrapped = true; }
    
    if (wrapped) this.prev = this.pos.copy(); // Prevent line jumping across screen
  }
}