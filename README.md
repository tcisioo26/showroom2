# Centauro Run Experience

Showroom imersivo de tênis de corrida em realidade mista para Meta Quest, construído com Three.js, WebXR e Vite. Hospedado integralmente no GitHub Pages como site estático.

## Visão Geral

Experiência virtual de varejo onde o visitante pode entrar em um showroom futurista, caminhar entre produtos, visualizar tênis em 3D, interagir com tecnologias e comparar modelos — com suporte a realidade virtual (VR), realidade mista (MR/passthrough) e modo desktop convencional.

## Tecnologias

- [Three.js](https://threejs.org/) — Renderização 3D WebGL
- [WebXR Device API](https://immersive-web.dev/) — VR/MR no navegador
- [Vite](https://vitejs.dev/) — Build e dev server
- JavaScript (ES Modules)
- HTML5 / CSS3
- GitHub Pages — Hospedagem estática

## Estrutura do Projeto

```
src/
  main.js              # Ponto de entrada da aplicação
  styles/main.css      # Estilos globais e UI
  data/sneakers.json   # Catálogo de produtos
  systems/
    WebXRManager.js    # Gerenciamento de sessões WebXR (VR/AR)
    HandTrackingManager.js  # Suporte a rastreamento de mãos
    ProductManager.js  # Gerenciamento de catálogo e seleção de produtos
  scenes/
    ShowroomScene.js   # Cena 3D do showroom (modo VR/Desktop)
    MRScene.js         # Cena de realidade mista (passthrough)
  components/
    SneakerModel.js    # Componente de modelo 3D de tênis
    ProductPanel.js    # Painel flutuante de informações do produto
    TechPanel.js       # Painel de demonstração de tecnologias
    ComparisonPanel.js # Painel de comparação de produtos
  interactions/
    RaycastManager.js  # Raycasting para seleção por apontamento
  ui/
    EntryScreen.js     # Tela de abertura cinemática
    LoadingScreen.js   # Tela de carregamento dos modelos
  utils/
    mathHelpers.js     # Utilitários matemáticos
    loadGLTF.js        # Carregador de modelos GLTF/GLB com lazy loading
public/
  models/              # Modelos 3D GLB/GLTF
  textures/            # Texturas (KTX2, PNG, JPG)
  images/              # Imagens 2D (fallbacks, ícones)
.github/
  workflows/
    deploy.yml         # GitHub Actions para publicação automática
```

## Executar Localmente

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Build para produção
npm run build

# Pré-visualizar build localmente
npm run preview
```

## Publicar no GitHub Pages

1. Faça push do código para o repositório no GitHub.
2. O GitHub Actions (`.github/workflows/deploy.yml`) fará o build e publicará automaticamente na branch `gh-pages`.
3. O site estará disponível em: `https://<usuario>.github.io/centauro-run-experience/`

### Configuração do Repositório

No GitHub, vá em **Settings → Pages** e selecione:
- **Source:** GitHub Actions
- O workflow será disparado automaticamente em cada push na branch `main`.

## Compatibilidade

| Plataforma | Modo Suportado |
|------------|----------------|
| Meta Quest 3S (Browser) | VR, MR (passthrough), Hand Tracking |
| Meta Quest 2/Pro (Browser) | VR, MR (passthrough) |
| Desktop (Chrome, Edge, Firefox) | WebXR VR, modo 3D convencional |
| Mobile (Android Chrome) | WebXR VR, modo 3D convencional |
| Navegador sem WebXR | Modo 3D convencional (fallback automático) |

## Limitações Conhecidas

- **WebXR immersive-ar (passthrough)** depende do suporte do navegador e dispositivo. No Meta Quest Browser, pode não estar disponível em todas as versões. O aplicativo detecta isso em tempo de execução e oferece modo VR ou desktop como alternativa.
- **Modelos 3D comerciais** dos tênis ainda não estão incluídos. Modelos provisórios procedurais são usados. Substitua por modelos GLB reais em `public/models/`.
- **Links comerciais** para a loja Centauro são incluídos apenas quando validados. Caso contrário, o botão "Ver na Centauro" fica oculto.

## Assets Comerciais Pendentes

Os seguintes itens precisam de assets comerciais ou validação:

1. **Modelos 3D GLB dos tênis** — Substituir os modelos provisórios em `public/models/` por modelos comerciais otimizados (com Draco/Meshopt compression quando possível).
2. **Links válidos da Centauro** — Atualizar `src/data/sneakers.json` com URLs reais dos produtos na loja online.
3. **Logo oficial** — Adicionar `public/favicon.svg` e assets de marca da Centauro.
4. **Validação no Meta Quest 3S** — Testar desempenho (target: 72 FPS+) e interação com controles Touch e hand tracking.

## Licença

Este projeto é um conceito de showroom virtual. Não utiliza logotipos oficiais da Centarro. Todas as especificações de produtos são baseadas em informações públicas disponíveis.