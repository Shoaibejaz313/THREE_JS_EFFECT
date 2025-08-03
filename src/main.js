import * as THREE from "three";
import * as dat from 'dat.gui';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import gsap from "gsap"

const raycaster = new THREE.Raycaster();


const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, .1, 1000);
scene.add(camera);


camera.position.z = 5;

const geometry = new THREE.PlaneGeometry(20, 10, 12, 12);
const material = new THREE.MeshPhongMaterial({ side: THREE.DoubleSide, flatShading: true, vertexColors: true });
const mesh = new THREE.Mesh(geometry, material);
scene.add(mesh);


let { array } = mesh.geometry.attributes.position;
for (let i = 0; i < array.length; i += 3) {
  const x = array[i];
  const y = array[i + 1];
  const z = array[i + 2];

  array[i + 2] = z + Math.random();
}


const color = [];
for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
  color.push(0.082, 0.396, 0.753)
}

const canvas = document.querySelector("canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.render(scene, camera);


let light = new THREE.DirectionalLight(0xffffff, 5)
light.position.set(0, 1, 1)
scene.add(light)

let backlight = new THREE.DirectionalLight(0xffffff, 5)
backlight.position.set(0, 1, -1)
scene.add(backlight)


// let ambientLight = new THREE.AmbientLight(0X404040,1.5)
// scene.add(ambientLight)


const gui = new dat.GUI();
const world = {
  plane: {
    width: 10,
    heigth: 10,
    widthSegments: 10,
    heightSegments: 10
  }
}
gui.add(world.plane, "width", 1, 20).onChange(generatePlane)
gui.add(world.plane, "heigth", 1, 20).onChange(generatePlane)
gui.add(world.plane, "widthSegments", 1, 20).onChange(generatePlane);
gui.add(world.plane, "heightSegments", 1, 20).onChange(generatePlane);




function generatePlane() {
  mesh.geometry.dispose();
  mesh.geometry = new THREE.PlaneGeometry(world.plane.width, world.plane.heigth, world.plane.widthSegments, world.plane.heightSegments);


  let { array } = mesh.geometry.attributes.position;
  for (let i = 0; i < array.length; i += 3) {
    const x = array[i];
    const y = array[i + 1];
    const z = array[i + 2];

    array[i + 2] = z + Math.random();
  }

  const color = [];
  for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
    color.push(0.082, 0.396, 0.753)
  }

  mesh.geometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array(color), 3))

}

mesh.geometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array(color), 3))

const controls = new OrbitControls(camera, renderer.domElement);
controls.dampingFactor = .3;
controls.enableDamping = true;



const mouse = {
  x: undefined,
  y: undefined
}
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObject(mesh);
  if (intersects.length > 0) {
    const face = intersects[0].face;
    const colorAttr = intersects[0].object.geometry.getAttribute('color');
    colorAttr.setXYZ(face.a, 1, 0.922, 0.231);
    colorAttr.setXYZ(face.b, 1, 0.922, 0.231);
    colorAttr.setXYZ(face.c, 1, 0.922, 0.231);
    colorAttr.needsUpdate = true;

    const initalColor = {
      r: .082,
      g: .396,
      b: .753
    }

    const hoverColor = {
      r: 1,
      g: .922,
      b: .231
    }

    gsap.to(hoverColor, {
      r: initalColor.r,
      g: initalColor.g,
      b: initalColor.b,
      duration: .5,
      onUpdate: () => {
        colorAttr.setXYZ(face.a, hoverColor.r, hoverColor.g, hoverColor.b);
        colorAttr.setXYZ(face.b, hoverColor.r, hoverColor.g, hoverColor.b);
        colorAttr.setXYZ(face.c, hoverColor.r, hoverColor.g, hoverColor.b);
        colorAttr.needsUpdate = true;
      }
    })


  }


}


addEventListener("mousemove", (e) => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / innerHeight) * 2 + 1
})
animate()