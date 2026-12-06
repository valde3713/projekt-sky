import * as THREE from "three";

// --------------------------------------------------
// SCENE, KAMERA OG RENDERER
// --------------------------------------------------

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87c8ef);
scene.fog = new THREE.Fog(0x9bd3ef, 900, 6000);

const camera = new THREE.PerspectiveCamera(
  72,
  window.innerWidth / window.innerHeight,
  0.1,
  12000
);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

document.body.appendChild(renderer.domElement);

// --------------------------------------------------
// LYS
// --------------------------------------------------

const skyLight = new THREE.HemisphereLight(
  0xc9ecff,
  0x55713b,
  2.1
);

scene.add(skyLight);

const sun = new THREE.DirectionalLight(0xfff2d2, 2.4);
sun.position.set(-500, 900, -300);
sun.castShadow = true;

scene.add(sun);

// --------------------------------------------------
// VAND
// --------------------------------------------------

const waterMaterial = new THREE.MeshStandardMaterial({
  color: 0x227fa8,
  roughness: 0.35,
  metalness: 0.1
});

const water = new THREE.Mesh(
  new THREE.PlaneGeometry(12000, 12000),
  waterMaterial
);

water.rotation.x = -Math.PI / 2;
water.position.y = -3;

scene.add(water);

// --------------------------------------------------
// Ø
// --------------------------------------------------

const islandMaterial = new THREE.MeshStandardMaterial({
  color: 0x5d9348,
  roughness: 1
});

const island = new THREE.Mesh(
  new THREE.CylinderGeometry(1800, 2300, 35, 48),
  islandMaterial
);

island.position.y = -18;
island.receiveShadow = true;

scene.add(island);

// --------------------------------------------------
// LANDINGSBANE
// --------------------------------------------------

const runwayMaterial = new THREE.MeshStandardMaterial({
  color: 0x30343a,
  roughness: 0.9
});

const runway = new THREE.Mesh(
  new THREE.BoxGeometry(55, 1, 1250),
  runwayMaterial
);

runway.position.set(0, 1, 100);
runway.receiveShadow = true;

scene.add(runway);

// Midterlinjer på landingsbanen

for (let z = -480; z < 680; z += 90) {
  const line = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.06, 45),
    new THREE.MeshBasicMaterial({
      color: 0xffffff
    })
  );

  line.position.set(0, 1.54, z);
  scene.add(line);
}

// Lys langs landingsbanen

for (const x of [-25, 25]) {
  for (let z = -520; z < 720; z += 60) {
    const runwayLight = new THREE.Mesh(
      new THREE.SphereGeometry(1.2, 8, 8),
      new THREE.MeshBasicMaterial({
        color: 0xddf8ff
      })
    );

    runwayLight.position.set(x, 2, z);
    scene.add(runwayLight);
  }
}

// --------------------------------------------------
// BJERGE
// --------------------------------------------------

function createMountain(x, z, size) {
  const mountain = new THREE.Mesh(
    new THREE.ConeGeometry(size, size * 1.25, 9),
    new THREE.MeshStandardMaterial({
      color: 0x617c4f,
      roughness: 1
    })
  );

  mountain.position.set(x, size * 0.55, z);
  scene.add(mountain);
}

createMountain(-900, -500, 420);
createMountain(1050, -650, 490);
createMountain(-1150, 600, 330);
createMountain(950, 950, 300);

// --------------------------------------------------
// FLY
// --------------------------------------------------

const plane = new THREE.Group();

const whiteMaterial = new THREE.MeshStandardMaterial({
  color: 0xf4f7fb,
  roughness: 0.55
});

const blueMaterial = new THREE.MeshStandardMaterial({
  color: 0x1678c8,
  roughness: 0.5
});

const darkMaterial = new THREE.MeshStandardMaterial({
  color: 0x15202a,
  roughness: 0.35
});

// Flyets krop

const fuselage = new THREE.Mesh(
  new THREE.CylinderGeometry(1.15, 0.72, 8, 16),
  whiteMaterial
);

fuselage.rotation.x = Math.PI / 2;
fuselage.castShadow = true;

plane.add(fuselage);

// Flyets næse

const nose = new THREE.Mesh(
  new THREE.ConeGeometry(1.14, 2, 16),
  blueMaterial
);

nose.rotation.x = -Math.PI / 2;
nose.position.z = -5;

plane.add(nose);

// Hovedvinge

const wing = new THREE.Mesh(
  new THREE.BoxGeometry(12, 0.22, 2),
  whiteMaterial
);

wing.position.z = -0.4;
wing.castShadow = true;

plane.add(wing);

// Halevinge

const tailWing = new THREE.Mesh(
  new THREE.BoxGeometry(5, 0.16, 1.2),
  blueMaterial
);

tailWing.position.z = 3.35;

plane.add(tailWing);

// Lodret halefinne

const tailFin = new THREE.Mesh(
  new THREE.BoxGeometry(0.18, 2, 1.5),
  blueMaterial
);

tailFin.position.set(0, 1, 3.2);

plane.add(tailFin);

// Cockpit

const cockpitMaterial = new THREE.MeshStandardMaterial({
  color: 0x6bbbe5,
  transparent: true,
  opacity: 0.65,
  metalness: 0.25
});

const cockpit = new THREE.Mesh(
  new THREE.SphereGeometry(
    1.08,
    16,
    8,
    0,
    Math.PI * 2,
    0,
    Math.PI / 2
  ),
  cockpitMaterial
);

cockpit.position.set(0, 0.65, -1.7);
cockpit.scale.z = 1.5;

plane.add(cockpit);

// Propel

const propeller = new THREE.Mesh(
  new THREE.BoxGeometry(0.15, 4, 0.12),
  darkMaterial
);

propeller.position.z = -6;

plane.add(propeller);
scene.add(plane);

// --------------------------------------------------
// SPILSTATUS
// --------------------------------------------------

const state = {
  speed: 0,
  throttle: 0,
  pitch: 0,
  yaw: 0,
  roll: 0,
  crashed: false,
  cameraMode: 0
};

const keys = {};

// --------------------------------------------------
// TASTATUR
// --------------------------------------------------

window.addEventListener("keydown", (event) => {
  keys[event.code] = true;

  if (event.code === "KeyC") {
    state.cameraMode = (state.cameraMode + 1) % 2;
  }

  if (event.code === "KeyR") {
    resetPlane();
  }
});

window.addEventListener("keyup", (event) => {
  keys[event.code] = false;
});

// --------------------------------------------------
// GENSTART
// --------------------------------------------------

function resetPlane() {
  state.speed = 0;
  state.throttle = 0;
  state.pitch = 0;
  state.yaw = 0;
  state.roll = 0;
  state.crashed = false;

  plane.position.set(0, 3, 620);
  plane.rotation.set(0, Math.PI, 0);

  document
    .querySelector("#crash")
    .classList.add("hidden");
}

resetPlane();

// --------------------------------------------------
// SPILLOOP
// --------------------------------------------------

const clock = new THREE.Clock();

function gameLoop() {
  requestAnimationFrame(gameLoop);

  const deltaTime = Math.min(clock.getDelta(), 0.035);

  if (!state.crashed) {
    updateThrottle(deltaTime);
    updateFlightControls(deltaTime);
    updatePlaneMovement(deltaTime);
    checkGroundCollision(deltaTime);

    propeller.rotation.z += state.speed * deltaTime * 0.22;
  }

  updateCamera(deltaTime);
  updateHUD();

  renderer.render(scene, camera);
}

gameLoop();

// --------------------------------------------------
// GAS
// --------------------------------------------------

function updateThrottle(deltaTime) {
  if (keys.ShiftLeft || keys.ShiftRight) {
    state.throttle += 32 * deltaTime;
  }

  if (keys.ControlLeft || keys.ControlRight) {
    state.throttle -= 32 * deltaTime;
  }

  state.throttle = THREE.MathUtils.clamp(
    state.throttle,
    0,
    100
  );

  const targetSpeed = state.throttle * 2.35;

  state.speed = THREE.MathUtils.lerp(
    state.speed,
    targetSpeed,
    deltaTime * 0.55
  );
}

// --------------------------------------------------
// FLYSTYRING
// --------------------------------------------------

function updateFlightControls(deltaTime) {
  const controlAuthority = THREE.MathUtils.clamp(
    state.speed / 75,
    0.12,
    1
  );

  const pitchInput =
    keys.KeyW ? -1 :
    keys.KeyS ? 1 :
    0;

  const rollInput =
    keys.KeyA ? 1 :
    keys.KeyD ? -1 :
    0;

  const yawInput =
    keys.KeyQ ? 1 :
    keys.KeyE ? -1 :
    0;

  state.pitch +=
    pitchInput *
    0.62 *
    controlAuthority *
    deltaTime;

  state.roll +=
    rollInput *
    0.9 *
    controlAuthority *
    deltaTime;

  state.yaw +=
    yawInput *
    0.42 *
    controlAuthority *
    deltaTime;

  // Stabiliser styringen langsomt

  state.pitch *= 1 - deltaTime * 0.42;
  state.roll *= 1 - deltaTime * 0.33;
  state.yaw *= 1 - deltaTime * 0.55;

  plane.rotateX(state.pitch * deltaTime);
  plane.rotateZ(state.roll * deltaTime);
  plane.rotateY(state.yaw * deltaTime);
}

// --------------------------------------------------
// BEVÆGELSE OG LØFT
// --------------------------------------------------

function updatePlaneMovement(deltaTime) {
  const forward = new THREE.Vector3(0, 0, -1);

  forward.applyQuaternion(plane.quaternion);

  const metresPerSecond = state.speed / 3.6;

  plane.position.addScaledVector(
    forward,
    metresPerSecond * deltaTime
  );

  const lift =
    Math.max(0, (state.speed - 65) / 130) * 9.4;

  const gravity = 3.1;

  plane.position.y +=
    (lift - gravity) * deltaTime;
}

// --------------------------------------------------
// LANDING OG STYRT
// --------------------------------------------------

function checkGroundCollision(deltaTime) {
  if (plane.position.y >= 1.6) {
    return;
  }

  const landingTooFast = state.speed > 95;
  const badPitch = Math.abs(plane.rotation.x) > 0.35;
  const badRoll = Math.abs(plane.rotation.z) > 0.48;

  if (landingTooFast || badPitch || badRoll) {
    state.crashed = true;

    document
      .querySelector("#crash")
      .classList.remove("hidden");

    return;
  }

  plane.position.y = 1.6;

  plane.rotation.x = THREE.MathUtils.lerp(
    plane.rotation.x,
    0,
    deltaTime * 3
  );

  plane.rotation.z = THREE.MathUtils.lerp(
    plane.rotation.z,
    0,
    deltaTime * 3
  );
}

// --------------------------------------------------
// KAMERA
// --------------------------------------------------

function updateCamera(deltaTime) {
  let cameraOffset;

  if (state.cameraMode === 0) {
    cameraOffset = new THREE.Vector3(0, 5, 15);
  } else {
    cameraOffset = new THREE.Vector3(0, 1.15, -1.2);
  }

  cameraOffset.applyQuaternion(plane.quaternion);

  const desiredPosition = cameraOffset.add(
    plane.position
  );

  camera.position.lerp(
    desiredPosition,
    1 - Math.pow(0.002, deltaTime)
  );

  const lookPosition = new THREE.Vector3(
    0,
    1,
    -18
  );

  lookPosition.applyQuaternion(plane.quaternion);
  lookPosition.add(plane.position);

  camera.lookAt(lookPosition);
}

// --------------------------------------------------
// HUD
// --------------------------------------------------

function updateHUD() {
  document.querySelector("#speed").textContent =
    Math.round(state.speed);

  document.querySelector("#altitude").textContent =
    Math.max(
      0,
      Math.round(plane.position.y - 1.5)
    );

  document.querySelector("#throttle").textContent =
    Math.round(state.throttle);

  let heading =
    THREE.MathUtils.radToDeg(plane.rotation.y) % 360;

  if (heading < 0) {
    heading += 360;
  }

  document.querySelector("#heading").textContent =
    String(Math.round(heading)).padStart(3, "0");
}

// --------------------------------------------------
// SKÆRMSTØRRELSE
// --------------------------------------------------

window.addEventListener("resize", () => {
  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});

// Fjern indlæsningsskærmen

setTimeout(() => {
  document.querySelector("#loading").remove();
}, 700);
