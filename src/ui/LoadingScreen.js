export class LoadingScreen {
  constructor(element) {
    this.element = element;
    this.progressBar = element.querySelector('.progress-bar');
    this.loadingText = element.querySelector('#loading-text');
    this.visible = true;
  }

  show(text = 'Carregando...') {
    this.element.classList.remove('hidden');
    this.element.style.display = 'flex';
    this.updateText(text);
    this.updateProgress(0);
  }

  updateText(text) {
    if (this.loadingText) {
      this.loadingText.textContent = text;
    }
  }

  updateProgress(percent) {
    if (this.progressBar) {
      this.progressBar.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    }
  }

  hide() {
    this.visible = false;
    this.element.classList.add('hidden');
    this.element.style.display = 'none';
  }
}