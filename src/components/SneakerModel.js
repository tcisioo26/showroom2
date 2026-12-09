import * as THREE from 'three';

export class SneakerModel {
  constructor(product) {
    this.product = product;
    this.mesh = null;
    this.highlighted = false;
    this.compared = false;
    this.originalPosition = null;
    this.originalRotation = null;
    this.originalScale = null;
    this.bobOffset = Math.random() * Math.PI * 2;

    this.mesh = this._createProceduralSneaker(product);
  }

  _createProceduralSneaker(product) {
    const group = new THREE.Group();

    const brandColors = {
      Nike: 0xff0000,
      Adidas: 0xffffff,
      Asics: 0x1a1a1a,
      Mizuno: 0x0033a0,
      'New Balance': 0x000000,
      Olympikus: 0xff6b00,
      Puma: 0xff4500,
    };

    const baseColor = brandColors[product.marca] || 0xffffff;

    const soleGeo = new THREE.BoxGeometry(0.7, 0.1, 0.28);
    const soleMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const sole = new THREE.Mesh(soleGeo, soleMat);
    sole.position.y = 0.05;
    sole.castShadow = true;
    sole.receiveShadow = true;
    group.add(sole);

    const midsoleGeo = new THREE.BoxGeometry(0.62, 0.06, 0.24);
    const midsoleMat = new THREE.MeshStandardMaterial({
      color: baseColor,
      roughness: 0.4,
      metalness: 0.1,
    });
    const midsole = new THREE.Mesh(midsoleGeo, midsoleMat);
    midsole.position.y = 0.11;
    midsole.castShadow = true;
    midsole.receiveShadow = true;
    group.add(midsole);

    const upperGeo = new THREE.BoxGeometry(0.52, 0.22, 0.2);
    const upperMat = new THREE.MeshStandardMaterial({
      color: baseColor,
      roughness: 0.7,
      metalness: 0.05,
    });
    const upper = new THREE.Mesh(upperGeo, upperMat);
    upper.position.y = 0.25;
    upper.castShadow = true;
    upper.receiveShadow = true;
    group.add(upper);

    const toeBoxGeo = new THREE.BoxGeometry(0.5, 0.12, 0.12);
    const toeBoxMat = new THREE.MeshStandardMaterial({
      color: baseColor,
      roughness: 0.8,
      metalness: 0.0,
    });
    const toeBox = new THREE.Mesh(toeBoxGeo, toeBoxMat);
    toeBox.position.set(0, 0.28, -0.08);
    toeBox.castShadow = true;
    toeBox.receiveShadow = true;
    group.add(toeBox);

    const heelCounterGeo = new THREE.BoxGeometry(0.5, 0.15, 0.1);
    const heelCounterMat = new THREE.MeshStandardMaterial({
      color: baseColor,
      roughness: 0.6,
      metalness: 0.1,
    });
    const heelCounter = new THREE.Mesh(heelCounterGeo, heelCounterMat);
    heelCounter.position.set(0, 0.26, 0.09);
    heelCounter.castShadow = true;
    heelCounter.receiveShadow = true;
    group.add(heelCounter);

    const logoGeo = new THREE.BoxGeometry(0.08, 0.04, 0.01);
    const logoMat = new THREE.MeshBasicMaterial({ color: 0xff6b00 });
    const logo = new THREE.Mesh(logoGeo, logoMat);
    logo.position.set(0.15, 0.26, 0.105);
    group.add(logo);

    const laceGeo = new THREE.BoxGeometry(0.48, 0.02, 0.01);
    const laceMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const laces = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const lace = new THREE.Mesh(laceGeo, laceMat);
      lace.position.set(0, 0.34, -0.09 + i * 0.025);
      laces.add(lace);
    }
    group.add(laces);

    group.userData = {
      type: 'sneaker',
      productId: product.id,
      sole: sole,
      midsole: midsole,
      upper: upper,
      toeBox: toeBox,
      heelCounter: heelCounter,
      logo: logo,
      laces: laces,
    };

    return group;
  }

  highlight() {
    this.highlighted = true;
    this.mesh.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.emissive.setHex(0xff6b00);
        child.material.emissiveIntensity = 0.3;
      }
    });
  }

  unhighlight() {
    this.highlighted = false;
    this.mesh.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.emissive.setHex(0x000000);
        child.material.emissiveIntensity = 0;
      }
    });
  }

  markForComparison(enabled) {
    this.compared = enabled;
    this.mesh.traverse((child) => {
      if (child.isMesh && child.material) {
        if (enabled) {
          child.material.emissive.setHex(0x00ff88);
          child.material.emissiveIntensity = 0.2;
        } else if (!this.highlighted) {
          child.material.emissive.setHex(0x000000);
          child.material.emissiveIntensity = 0;
        }
      }
    });
  }

  update(delta, time) {
    if (this.mesh) {
      this.mesh.rotation.y += delta * 0.3;

      const bob = Math.sin(time * 2 + this.bobOffset) * 0.02;
      this.mesh.position.y = 0.5 + bob;
    }
  }
}