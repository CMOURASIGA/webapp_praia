
export const APP_NAME = "Pedidos na Praia";
export const BARRACA_ID = "BARRACA_01"; // Default for single tenant
export const PIX_CHAVE = "financeiro@barracaexemplo.com.br";
export const TAXA_SERVICO_PCT = 0.10;

export const CATEGORIES = [
  "Bebidas",
  "Petiscos",
  "Pratos",
  "Sobremesas",
  "Diversos"
];

export const MOCK_PRODUCTS = [
  {
    produto_id: "p1",
    categoria: "Bebidas",
    nome: "Cerveja Heineken Long Neck",
    descricao: "Gelada no ponto certo",
    preco: 12.0,
    disponivel: "SIM",
    ordem: 1,
    tempo_preparo_min: 5,
    imagem_url: "https://picsum.photos/400/300?random=1"
  },
  {
    produto_id: "p2",
    categoria: "Bebidas",
    nome: "Suco de Laranja Natural",
    descricao: "Copo 400ml, fresquinho",
    preco: 10.0,
    disponivel: "SIM",
    ordem: 2,
    tempo_preparo_min: 10,
    imagem_url: "https://picsum.photos/400/300?random=2"
  },
  {
    produto_id: "p3",
    categoria: "Petiscos",
    nome: "Isca de Peixe (Cação)",
    descricao: "500g de peixe empanado com molho tártaro",
    preco: 65.0,
    disponivel: "SIM",
    ordem: 3,
    tempo_preparo_min: 25,
    imagem_url: "https://picsum.photos/400/300?random=3"
  },
  {
    produto_id: "p4",
    categoria: "Petiscos",
    nome: "Batata Frita Especial",
    descricao: "Com bacon e cheddar",
    preco: 35.0,
    disponivel: "SIM",
    ordem: 4,
    tempo_preparo_min: 15,
    imagem_url: "https://picsum.photos/400/300?random=4"
  }
];
