export class ProductManager {
  constructor() {
    this.products = [];
    this.categories = [];
    this.selectedProduct = null;
    this.comparisonList = [];
    this.onProductSelected = null;
    this.onProductDeselected = null;
    this.onComparisonChanged = null;
  }

  async loadCatalog(url) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Falha ao carregar catálogo: ${response.status}`);
      const data = await response.json();
      this.products = data.sneakers || [];
      this.categories = data.categorias || [];
      console.log(`Catálogo carregado: ${this.products.length} produtos, ${this.categories.length} categorias`);
      return true;
    } catch (error) {
      console.error('Erro ao carregar catálogo:', error);
      return false;
    }
  }

  getProduct(id) {
    return this.products.find(p => p.id === id) || null;
  }

  getProductsByCategory(categoryId) {
    if (categoryId === 'destaques') {
      return this.products.slice(0, 6);
    }
    return this.products.filter(p => p.categoria === categoryId);
  }

  getAllProducts() {
    return this.products;
  }

  getCategories() {
    return this.categories;
  }

  selectProduct(id) {
    const product = this.getProduct(id);
    if (product) {
      this.selectedProduct = product;
      if (this.onProductSelected) {
        this.onProductSelected(product);
      }
      return product;
    }
    return null;
  }

  deselectProduct() {
    if (this.selectedProduct && this.onProductDeselected) {
      this.onProductDeselected(this.selectedProduct);
    }
    this.selectedProduct = null;
  }

  addToComparison(id) {
    const product = this.getProduct(id);
    if (!product || this.comparisonList.includes(id)) return false;

    if (this.comparisonList.length >= 3) {
      console.warn('Limite de 3 produtos na comparação atingido');
      return false;
    }

    this.comparisonList.push(id);
    if (this.onComparisonChanged) {
      this.onComparisonChanged([...this.comparisonList]);
    }
    return true;
  }

  removeFromComparison(id) {
    this.comparisonList = this.comparisonList.filter(cid => cid !== id);
    if (this.onComparisonChanged) {
      this.onComparisonChanged([...this.comparisonList]);
    }
  }

  getComparisonProducts() {
    return this.comparisonList.map(id => this.getProduct(id)).filter(Boolean);
  }

  clearComparison() {
    this.comparisonList = [];
    if (this.onComparisonChanged) {
      this.onComparisonChanged([]);
    }
  }

  isInComparison(id) {
    return this.comparisonList.includes(id);
  }

  getStoreLink(id) {
    const product = this.getProduct(id);
    return product ? product.linkCentauro : null;
  }
}