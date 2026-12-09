import * as THREE from 'three';
import { WebXRManager } from './systems/WebXRManager.js';
import { ProductManager } from './systems/ProductManager.js';
import { ShowroomScene } from './scenes/ShowroomScene.js';
import { MRScene } from './scenes/MRScene.js';
import { EntryScreen } from './ui/EntryScreen.js';
import { LoadingScreen } from './ui/LoadingScreen.js';

const canvasContainer = document.getElementById('canvas-container');
const loadingScreenEl = document.getElementById('loading-screen');
const entryScreenEl = document.getElementById('entry-screen');
const mainUIEl = document.getElementById('main-ui');
const xrNotSupportedEl = document.getElementById('xr-not-supported');

let app = {
  renderer: null,
  scene: null,
  camera: null,
  clock: null,
  xrManager: null,
  productManager: null,
  showroomScene: null,
  mrScene: null,
  entryScreen: null,
  loadingScreen: null,
  activeScene: null,
  isXR: false,
  isInitialized: false,
};

function onXRSessionStart(session, isVR, isAR) {
  app.isXR = true;
  entryScreenEl.classList.add('hidden');
  mainUIEl.classList.remove('hidden');
  mainUIEl.style.display = 'block';

  if (isVR) {
    app.activeScene = app.showroomScene;
    app.showroomScene.setXRMode(true);
  } else if (isAR) {
    app.activeScene = app.mrScene;
    app.mrScene.setXRMode(true);
  }

  if (app.activeScene) {
    app.activeScene.onEnter();
  }
}

function onXRSessionEnd() {
  app.isXR = false;
  mainUIEl.classList.add('hidden');
  mainUIEl.style.display = 'none';

  if (app.activeScene) {
    app.activeScene.onExit();
    app.activeScene = null;
  }

  showEntryScreen();
}

function showEntryScreen() {
  entryScreenEl.classList.remove('hidden');
  mainUIEl.classList.add('hidden');
  mainUIEl.style.display = 'none';
}

function startDesktopMode() {
  entryScreenEl.classList.remove('hidden');
  mainUIEl.classList.remove('hidden');
  mainUIEl.style.display = 'block';
  app.activeScene = app.showroomScene;
  app.showroomScene.setXRMode(false);
  app.showroomScene.onEnter();
}

function onProductSelected(product) {
  if (app.activeScene) {
    app.activeScene.focusProduct(product);
  }
}

function onProductDeselected(product) {
  if (app.activeScene) {
    app.activeScene.unfocusProduct();
  }
}

function onComparisonChanged(ids) {
  if (app.activeScene && app.activeScene.updateComparison) {
    app.activeScene.updateComparison(ids);
  }
}

function onWindowResize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  app.camera.aspect = width / height;
  app.camera.updateProjectionMatrix();
  app.renderer.setSize(width, height);
}

function animate() {
  requestAnimationFrame(animate);
  const delta = app.clock.getDelta();
  const time = app.clock.getElapsedTime();

  if (app.isXR) {
    app.renderer.render(app.scene, app.camera);
  } else if (app.activeScene) {
    app.activeScene.update(delta, time);
    app.renderer.render(app.scene, app.camera);
  }
}

async function init() {
  try {
    app.loadingScreen = new LoadingScreen(loadingScreenEl);
    app.loadingScreen.show('Inicializando Three.js...');

    app.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    app.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    app.renderer.setSize(window.innerWidth, window.innerHeight);
    app.renderer.shadowMap.enabled = true;
    app.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    app.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    app.renderer.toneMappingExposure = 1.0;
    canvasContainer.appendChild(app.renderer.domElement);

    app.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    app.camera.position.set(0, 1.6, 3);

    app.scene = new THREE.Scene();
    app.scene.background = new THREE.Color(0x0a0a0a);
    app.scene.fog = new THREE.FogExp2(0x0a0a0a, 0.05);

    app.clock = new THREE.Clock();

    app.xrManager = new WebXRManager(app.renderer, onXRSessionStart, onXRSessionEnd);
    app.productManager = new ProductManager();
    app.productManager.onProductSelected = onProductSelected;
    app.productManager.onProductDeselected = onProductDeselected;
    app.productManager.onComparisonChanged = onComparisonChanged;

    app.loadingScreen.updateText('Carregando catálogo de produtos...');
    await app.productManager.loadCatalog('/src/data/sneakers.json');

    app.showroomScene = new ShowroomScene(app.scene, app.camera, app.renderer, app.productManager);
    app.mrScene = new MRScene(app.scene, app.camera, app.renderer, app.productManager);

    app.entryScreen = new EntryScreen(entryScreenEl, app.xrManager, app.productManager);

    window.addEventListener('resize', onWindowResize);
    document.getElementById('continue-desktop').addEventListener('click', () => {
      xrNotSupportedEl.classList.add('hidden');
      startDesktopMode();
    });

    app.loadingScreen.updateText('Verificando recursos de realidade imersiva...');
    await new Promise(resolve => setTimeout(resolve, 500));

    app.loadingScreen.hide();
    app.isInitialized = true;

    if (!app.xrManager.isSupported) {
      xrNotSupportedEl.classList.remove('hidden');
      startDesktopMode();
    } else {
      showEntryScreen();
    }

    animate();

  } catch (error) {
    console.error('Erro na inicialização:', error);
    app.loadingScreen.hide();
    xrNotSupportedEl.classList.remove('hidden');
    startDesktopMode();
  }
}

init();