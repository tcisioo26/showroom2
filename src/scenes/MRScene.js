import * as THREE from 'three';
import { SneakerModel } from '../components/SneakerModel.js';

export class MRScene {
  constructor(scene, camera, renderer, productManager) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.productManager = productManager;
    this.xrMode = false;

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.sneakerModels = new Map();
    this.anchors = new Map();
    this.focusedProduct = null;

    this._setupEnvironment();
    this._setupProductDisplays();
  }

  _setupEnvironment() {
    const floorGeo = new THREE.PlaneGeometry(20, 20);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.8,
      metalness: 0.1,
      transparent: true,
      opacity: 0.3,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    this.group.add(floor);

    const grid = new THREE.GridHelper(20, 20, 0xff6b00, 0x1a1a1a);
    grid.position.y = 0.01;
    grid.material.opacity = 0.3;
    grid.material.transparent = true;
    this.group.add(grid);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    this.group.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
    mainLight.position.set(5, 10, 5);
    this.group.add(mainLight);
  }

  _setupProductDisplays() {
    const products = this.productManager.getAllProducts();

    products.slice(0, 6).forEach((product, index) => {
      const display = new SneakerModel(product);
      this.sneakerModels.set(product.id, display);
      this.group.add(display.mesh);

      const angle = (index / 6) * Math.PI * 2;
      const radius = 3;
      display.mesh.position.set(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius
      );

      display.mesh.userData.productId = product.id;
      display.mesh.userData.interactive = true;
    });
  }

  setXRMode(enabled) {
    this.xrMode = enabled;
    if (enabled) {
      this.camera.position.set(0, 1.6, 0);
    } else {
      this.camera.position.set(0, 1.6, 3);
    }
  }

  addAnchor(anchor) {
    const anchorObj = new THREE.Group();
    this.group.add(anchorObj);
    this.anchors.set(anchor.anchorId, anchorObj);
    return anchorObj;
  }

  removeAnchor(anchorId) {
    const anchorObj = this.anchors.get(anchorId);
    if (anchorObj) {
      this.group.remove(anchorObj);
      this.anchors.delete(anchorId);
    }
  }

  focusProduct(product) {
    if (this.focusedProduct === product.id) return;
    this.focusedProduct = product.id;

    const display = this.sneakerModels.get(product.id);
    if (display) {
      display.highlight();
    }
  }

  unfocusProduct() {
    if (!this.focusedProduct) return;
    const display = this.sneakerModels.get(this.focusedProduct);
    if (display) {
      display.unhighlight();
    }
    this.focusedProduct = null;
  }

  updateComparison(ids) {
    this.sneakerModels.forEach((display, id) => {
      if (ids.includes(id)) {
        display.markForComparison(true);
      } else {
        display.markForComparison(false);
      }
    });
  }

  onEnter() {}

  onExit() {
    this.unfocusProduct();
  }

  update(delta, time) {
    this.sneakerModels.forEach((display) => {
      display.update(delta, time);
    });
  }
}