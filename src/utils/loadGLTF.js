import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export class GLTFResourceLoader {
  constructor() {
    this.loader = new GLTFLoader();
    this.cache = new Map();
    this.loadingPromises = new Map();

    // Configurar Draco decoder se disponível via CDN
    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    this.loader.setDRACOLoader(this.dracoLoader);
  }

  async load(url) {
    // Retornar do cache se já carregado
    if (this.cache.has(url)) {
      return this.cache.get(url);
    }

    // Retornar promise existente se já estiver carregando
    if (this.loadingPromises.has(url)) {
      return this.loadingPromises.get(url);
    }

    const promise = this._loadInternal(url);
    this.loadingPromises.set(url, promise);

    try {
      const result = await promise;
      this.cache.set(url, result);
      return result;
    } finally {
      this.loadingPromises.delete(url);
    }
  }

  async _loadInternal(url) {
    return new Promise((resolve, reject) => {
      this.loader.load(
        url,
        (gltf) => resolve(gltf),
        undefined,
        (error) => reject(error)
      );
    });
  }

  has(url) {
    return this.cache.has(url);
  }

  clear() {
    this.cache.clear();
    this.loadingPromises.clear();
  }
}

export const gltfLoader = new GLTFResourceLoader();