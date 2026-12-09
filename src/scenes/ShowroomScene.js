import * as THREE from 'three';
import { SneakerModel } from '../components/SneakerModel.js';

export class ShowroomScene {
  constructor(scene, camera, renderer, productManager) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.productManager = productManager;
    this.xrMode = false;

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.sneakerModels = new Map();
    this.focusedProduct = null;

    this._setupLighting();
    this._setupEnvironment();
    this._setupProductDisplays();
    this._setupNavigationAreas();
  }

  _setupLighting() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    this.group.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
    mainLight.position.set(5, 10, 5);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 1024;
    mainLight.shadow.mapSize.height = 1024;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 50;
    mainLight.shadow.camera.left = -15;
    mainLight.shadow.camera.right = 15;
    mainLight.shadow.camera.top = 15;
    mainLight.shadow.camera.bottom = -15;
    this.group.add(mainLight);

    const fillLight = new THREE.PointLight(0xffffff, 0.5);
    fillLight.position.set(-5, 3, -5);
    this.group.add(fillLight);

    const accentLight = new THREE.SpotLight(0xff6b00, 2);
    accentLight.position.set(0, 8, 0);
    accentLight.angle = Math.PI / 6;
    accentLight.penumbra = 0.5;
    accentLight.castShadow = true;
    this.group.add(accentLight);
  }

  _setupEnvironment() {
    const floorSize = 40;

    const floorGeo = new THREE.PlaneGeometry(floorSize, floorSize);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.3,
      metalness: 0.1,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.group.add(floor);

    const grid = new THREE.GridHelper(floorSize, 40, 0x333333, 0x1a1a1a);
    grid.position.y = 0.01;
    this.group.add(grid);

    const platformGeo = new THREE.CylinderGeometry(1.2, 1.2, 0.3, 32);
    const platformMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.2,
      metalness: 0.8,
    });

    const positions = [
      { x: -8, z: -5, category: 'destaques' },
      { x: -4, z: -5, category: 'destaques' },
      { x: 0, z: -5, category: 'destaques' },
      { x: 4, z: -5, category: 'destaques' },
      { x: 8, z: -5, category: 'destaques' },
      { x: -10, z: 0, category: 'treino' },
      { x: -5, z: 0, category: 'treino' },
      { x: 5, z: 0, category: 'longa' },
      { x: 10, z: 0, category: 'longa' },
      { x: -8, z: 8, category: 'competicao' },
      { x: 0, z: 8, category: 'carbono' },
      { x: 8, z: 8, category: 'carbono' },
    ];

    positions.forEach((pos, i) => {
      const platform = new THREE.Mesh(platformGeo, platformMat);
      platform.position.set(pos.x, 0.15, pos.z);
      platform.castShadow = true;
      platform.receiveShadow = true;
      this.group.add(platform);

      const glowGeo = new THREE.RingGeometry(1.2, 1.5, 32);
      const glowMat = new THREE.MeshBasicMaterial({
        color: 0xff6b00,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      });
      const glow = new THREE.Mesh(glowGeo, glowMat);
      glow.rotation.x = -Math.PI / 2;
      glow.position.y = 0.31;
      platform.add(glow);
      platform.userData.glow = glow;
      platform.userData.category = pos.category;
      platform.userData.index = i;
    });
  }
  _setupProductDisplays() {
    const products = this.productManager.getAllProducts();

    products.forEach((product, index) => {
      const display = new SneakerModel(product);
      this.sneakerModels.set(product.id, display);
      this.group.add(display.mesh);

      const angle = (index / products.length) * Math.PI * 2;
      const radius = 12;
      display.mesh.position.set(
        Math.cos(angle) * radius,
        0.5,
        Math.sin(angle) * radius
      );

      display.mesh.userData.productId = product.id;
      display.mesh.userData.interactive = true;
    });
  }

  _setupNavigationAreas() {
    const areas = [
      { id: 'entrada', pos: [0, 0, -12], text: 'ENTRADA' },
      { id: 'destaques', pos: [0, 0, -8], text: 'DESTAQUES' },
      { id: 'treino', pos: [-10, 0, 0], text: 'TREINO' },
      { id: 'longa', pos: [10, 0, 0], text: 'LONGA DISTÂNCIA' },
      { id: 'competicao', pos: [-8, 0, 8], text: 'COMPETIÇÃO' },
      { id: 'carbono', pos: [0, 0, 8], text: 'PLACA DE CARBONO' },
    ];

    areas.forEach(area => {
      const signGeo = new THREE.BoxGeometry(2, 1, 0.1);
      const signMat = new THREE.MeshStandardMaterial({
        color: 0xff6b00,
        emissive: 0xff6b00,
        emissiveIntensity: 0.5,
      });
      const sign = new THREE.Mesh(signGeo, signMat);
      sign.position.set(area.pos[0], 2.5, area.pos[1]);
      sign.lookAt(0, 2.5, 0);
      sign.castShadow = true;
      sign.userData.areaId = area.id;
      sign.userData.interactive = true;
      this.group.add(sign);

      const textCanvas = document.createElement('canvas');
      textCanvas.width = 256;
      textCanvas.height = 64;
      const ctx = textCanvas.getContext('2d');
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, 256, 64);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 32px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(area.text, 128, 32);

      const textTexture = new THREE.CanvasTexture(textCanvas);
      const textMat = new THREE.MeshBasicMaterial({
        map: textTexture,
        transparent: true,
      });
      const textMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.8, 0.5),
        textMat
      );
      textMesh.position.set(area.pos[0], 2.6, area.pos[1] + 0.06);
      textMesh.lookAt(0, 2.6, 0);
      this.group.add(textMesh);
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

  focusProduct(product) {
    if (this.focusedProduct === product.id) return;
    this.focusedProduct = product.id;

    const display = this.sneakerModels.get(product.id);
    if (display) {
      display.highlight();
      const targetPos = new THREE.Vector3(0, 1.5, 2.5);
      display.mesh.position.copy(targetPos);
      display.mesh.rotation.y = 0;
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

  onEnter() {
    if (!this.xrMode) {
      this.camera.position.set(0, 1.6, 3);
      this.camera.lookAt(0, 1.6, 0);
    }
  }

  onExit() {
    this.unfocusProduct();
  }

  update(delta, time) {
    this.sneakerModels.forEach((display) => {
      display.update(delta, time);
    });

    if (!this.focusedProduct) {
      this.camera.position.x = Math.sin(time * 0.2) * 2;
      this.camera.lookAt(0, 1.6, 0);
    }
  }
}