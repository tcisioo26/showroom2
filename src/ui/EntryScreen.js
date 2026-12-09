export class EntryScreen {
  constructor(element, xrManager, productManager) {
    this.element = element;
    this.xrManager = xrManager;
    this.productManager = productManager;

    this.btnVR = document.getElementById('btn-enter-vr');
    this.btnMR = document.getElementById('btn-enter-mr');
    this.btnDesktop = document.getElementById('btn-enter-desktop');
    this.arBadge = document.getElementById('xr-ar-badge');
    this.vrBadge = document.getElementById('xr-vr-badge');

    this._setupBadges();
    this._setupButtons();
  }

  _setupBadges() {
    if (this.xrManager.arSupported) {
      this.arBadge.textContent = '● MR Disponível';
      this.arBadge.style.color = '#00ff88';
    } else {
      this.arBadge.textContent = '○ MR Indisponível';
      this.arBadge.style.color = '#666';
      this.btnMR.disabled = true;
      this.btnMR.style.opacity = '0.5';
    }

    if (this.xrManager.vrSupported) {
      this.vrBadge.textContent = '● VR Disponível';
      this.vrBadge.style.color = '#00ff88';
    } else {
      this.vrBadge.textContent = '○ VR Indisponível';
      this.vrBadge.style.color = '#666';
      this.btnVR.disabled = true;
      this.btnVR.style.opacity = '0.5';
    }

    if (!this.xrManager.vrSupported && !this.xrManager.arSupported) {
      this.btnDesktop.style.opacity = '1';
    }
  }

  _setupButtons() {
    this.btnVR.addEventListener('click', async () => {
      const success = await this.xrManager.startVR();
      if (!success) {
        alert('Não foi possível iniciar a sessão VR. Tente o modo desktop.');
      }
    });

    this.btnMR.addEventListener('click', async () => {
      const success = await this.xrManager.startAR();
      if (!success) {
        alert('Não foi possível iniciar a Realidade Mista. Tente o modo VR ou desktop.');
      }
    });

    this.btnDesktop.addEventListener('click', () => {
      this.element.classList.add('hidden');
      document.getElementById('main-ui').classList.remove('hidden');
      document.getElementById('main-ui').style.display = 'block';
    });
  }

  show() {
    this.element.classList.remove('hidden');
  }

  hide() {
    this.element.classList.add('hidden');
  }
}