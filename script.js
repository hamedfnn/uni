
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { PMREMGenerator } from "three/src/extras/PMREMGenerator.js";

// Scene setup
const scene = new THREE.Scene();

// Camera setup
const camera = new THREE.PerspectiveCamera(
  30,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 0, 10);

// Renderer setup with Anti-Aliasing and Gamma Correction
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap; // PCFSoft for smoother shadows

// Gamma correction and Tone Mapping
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 3; // Adjust based on brightness needs

document.getElementsByClassName("main")[0].appendChild(renderer.domElement);

// Orbit Controls setup
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; // Enable smooth damping

// HDRI setup
const pmremGenerator = new PMREMGenerator(renderer);
pmremGenerator.compileEquirectangularShader();

const rgbeLoader = new RGBELoader();
rgbeLoader.load('/.gitignore/HDR_120_Tunnel.hdr', function (texture) {
  const envMap = pmremGenerator.fromEquirectangular(texture).texture;
  scene.environment = envMap;  // Apply HDRI as environment map
  scene.background = envMap;   // Use HDRI as background
  texture.dispose();
  pmremGenerator.dispose();
});

// Lighting setup (Ambient and Directional)
const ambientLight = new THREE.AmbientLight(0xffffff, 0); // Adjust intensity as needed
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0); // Stronger intensity for better lighting
directionalLight.position.set(10, 10, 10);
directionalLight.castShadow = true;
scene.add(directionalLight);

// Load GLB model
const loader = new GLTFLoader();
let mixer; // کنترل‌کننده انیمیشن‌ها
let doorAction; // متغیر برای انیمیشن درب
let isAnimating = false; // وضعیت انیمیشن

loader.load(
  '/.gitignore/mashinkhkhkhk3.glb',  // Update path to GLB file
  function (gltf) {
    const model = gltf.scene;
      


  loader.load(
    '/.gitignore/mashinkhkhkhk3.glb',
    (gltf) => {
        scene.add(gltf.scene);
        document.getElementById("loadingScreen").style.display = "none";
    },
    (xhr) => {
        let percent = (xhr.loaded / xhr.total) * 100;
        document.getElementById("loadProgress").value = percent;
    }
);






    scene.add(model);

    // Accessing the door object by name
    const door = model.getObjectByName('door_rf_ok.003'); // جایگزین با نام واقعی درب

    // Creating animation mixer for door
    mixer = new THREE.AnimationMixer(model); // Use the entire model for mixer

    // Assuming there is at least one animation
    gltf.animations.forEach((clip) => {
      if (doorAction) doorAction.stop(); // اطمینان حاصل کنید که انیمیشن متوقف شده است
      doorAction = mixer.clipAction(clip); // انیمیشن درب
    });
  },
  undefined,
  function (error) {
    console.error(error);
  }
);

// Handle Caps Lock key press
window.addEventListener('keydown', (event) => {
  if (event.code === 'CapsLock' && !isAnimating) {
    isAnimating = true; // تغییر وضعیت انیمیشن
    doorAction.play(); // پخش انیمیشن
    doorAction.clampWhenFinished = true; // انیمیشن را در فریم آخر متوقف کن
    doorAction.setLoop(THREE.LoopOnce, 1); // پخش فقط یکبار

    // پایان انیمیشن و بازگشت به حالت اولیه
    doorAction.onFinished = () => {
      isAnimating = false; // بازگشت به حالت آماده
      doorAction.stop(); // متوقف کردن انیمیشن
    };
  }
});

// Animation loop
function animate() {
  requestAnimationFrame(animate);
  controls.update(); // Update controls
  if (mixer) mixer.update(0.01); // Update the mixer with the delta time
  renderer.render(scene, camera);
}
animate();

// Handle window resize
window.addEventListener("resize", function () {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});



document.getElementById("toggleDoorBtn").addEventListener("click", () => {
    toggleDoor(); // این فانکشنیه که الان با Caps Lock اجرا میشه
});




