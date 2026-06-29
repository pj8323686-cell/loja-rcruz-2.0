const produtosBase = [
  {
    id: 1,
    nome: "Kit de Gravação Tomate MTG-2222",
    categoria: "acessorios",
    preco: 149.90,
    precoAntigo: "",
    status: "ativo",
    destaque: true,
    ordem: 1,
    etiquetas: ["Criador", "Live"],
    imagemCapa: "imagens/produto-1.jpg.png",
    imagens: ["imagens/produto-1.jpg.png", "imagens/produto-1-2.jpg.png", "imagens/produto-1-3.jpg.png", "imagens/produto-1-4.jpg.png"],
    descricao: `Kit de Gravação 4 em 1 Tomate MTG-2222\n\nIdeal para lives, vídeos, TikTok, Instagram, YouTube, chamadas e reuniões online.\n\n✓ Microfone condensador\n✓ Iluminação LED integrada\n✓ Tripé de mesa\n✓ Suporte ajustável para celular\n✓ Cabo P2/P3\n✓ Entrada 3.5mm`
  },
  {
    id: 2,
    nome: "Projetor Alpha Gold Pro PGT-HT500",
    categoria: "projetores",
    preco: 399.90,
    precoAntigo: 499.90,
    status: "promocao",
    destaque: true,
    ordem: 2,
    etiquetas: ["4K", "Oferta"],
    imagemCapa: "imagens/projetor-1.png",
    imagens: ["imagens/projetor-1.png", "imagens/projetor-2.png", "imagens/projetor-3.png", "imagens/projetor-4.png", "imagens/projetor-5.png"],
    descricao: `Projetor Alpha Gold Pro PGT-HT500\n\nProjetor moderno com suporte 4K, Wi-Fi, espelhamento de tela e foco elétrico.\n\n✓ Suporte a 4K\n✓ 1080P Full HD\n✓ Wi-Fi\n✓ Espelhamento de tela\n✓ Foco elétrico\n✓ Rotação 360°\n✓ Som estéreo integrado\n✓ HDMI e USB`
  },
  {
    id: 3,
    nome: "Mouse Gamer Anubis MU006",
    categoria: "gamer",
    preco: 49.90,
    precoAntigo: "",
    status: "ativo",
    destaque: false,
    ordem: 3,
    etiquetas: ["RGB", "Gamer"],
    imagemCapa: "imagens/mouse-1.png",
    imagens: ["imagens/mouse-1.png", "imagens/mouse-2.png", "imagens/mouse-3.png", "imagens/mouse-4.png", "imagens/mouse-5.png"],
    descricao: `Mouse Gamer Anubis MU006\n\nMouse óptico gamer com fio, design moderno e iluminação RGB.\n\n✓ Design ergonômico\n✓ Iluminação RGB\n✓ Cabo USB reforçado\n✓ Botões laterais\n✓ Alta precisão para jogos`
  },
  {
    id: 4,
    nome: "Projetor Astronauta Musical",
    categoria: "decoracao",
    preco: 99.90,
    precoAntigo: 129.90,
    status: "ativo",
    destaque: true,
    ordem: 4,
    etiquetas: ["Presente", "Novo"],
    imagemCapa: "imagens/astronauta-1.png",
    imagens: ["imagens/astronauta-1.png", "imagens/astronauta-2.png", "imagens/astronauta-3.png", "imagens/astronauta-4.png", "imagens/astronauta-5.png", "imagens/astronauta-6.png", "imagens/astronauta-7.png", "imagens/astronauta-8.png"],
    descricao: `Projetor Astronauta Musical\n\nProjetor de luz em formato de astronauta, ideal para quarto, decoração, relaxamento e presente.\n\n✓ Controle remoto\n✓ Bluetooth\n✓ Música\n✓ White Noise\n✓ Nebulosa multicolorida\n✓ Rotação 360°\n✓ Temporizador\n✓ 16 modos de iluminação`
  }
];

const configPadrao = {
  nomeLoja: "Rcruz Eletrônicos",
  whatsapp: "5512981880220",
  instagram: "https://www.instagram.com/rcruz.modas",
  endereco: "Perequê-Mirim, Ubatuba - SP",
  tituloHome: "Sua loja de eletrônicos em Ubatuba",
  subtituloHome: "Produtos selecionados, atendimento rápido e compra direto pelo WhatsApp.",
  corPrimaria: "#00d9ff",
  corBotao: "#0077ff",
  corFundo: "#08111f",
  corCard: "#020617",
  fonte: "Arial, sans-serif",
  layoutProdutos: "grade",
  colunas: 3,
  alturaImagem: 250,
  banner: "imagens/banner.jpg.jpeg"
};

function lerJSON(chave, padrao) {
  try { return JSON.parse(localStorage.getItem(chave)) || padrao; } catch { return padrao; }
}

function salvarJSON(chave, valor) {
  localStorage.setItem(chave, JSON.stringify(valor));
}

function configLoja() {
  return { ...configPadrao, ...lerJSON("rcruzConfigLoja", {}) };
}

function produtosExtras() {
  return lerJSON("rcruzProdutosExtras", []);
}

function normalizarProduto(produto) {
  return {
    id: Date.now(),
    categoria: "acessorios",
    preco: 0,
    precoAntigo: "",
    status: "ativo",
    destaque: false,
    ordem: 9999,
    etiquetas: [],
    imagemCapa: "",
    imagens: [],
    descricao: "",
    video: "",
    publicarEm: "",
    pausarEm: "",
    ...produto
  };
}

function montarProdutos() {
  const extras = produtosExtras().map(normalizarProduto);
  const overrides = extras.filter(p => p.originalId);
  const novos = extras.filter(p => !p.originalId);
  const fixos = produtosBase.map(base => normalizarProduto({ ...base, ...(overrides.find(p => String(p.originalId) === String(base.id)) || {}) }));
  return [...fixos, ...novos].sort((a,b) => (Number(a.ordem)||9999) - (Number(b.ordem)||9999));
}

let produtos = montarProdutos();
