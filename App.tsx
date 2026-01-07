
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { 
  Menu as MenuIcon, 
  ShoppingCart, 
  User, 
  History, 
  ClipboardList, 
  Settings, 
  ChevronRight,
  Plus,
  Minus,
  X,
  Umbrella,
  MessageCircle,
  QrCode,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  LogOut,
  MapPin
} from 'lucide-react';

import { 
  Produto, 
  Comanda, 
  Cliente, 
  ItemComanda, 
  ComandaStatus, 
  ItemStatus 
} from './types';
import { 
  APP_NAME, 
  CATEGORIES, 
  TAXA_SERVICO_PCT, 
  PIX_CHAVE 
} from './constants';
import ApiService from './services/api';

// --- Shared Components ---

const Header: React.FC<{ title: string; showCart?: boolean; cartCount?: number; onCartClick?: () => void }> = ({ 
  title, showCart, cartCount, onCartClick 
}) => (
  <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 h-16 flex items-center justify-between">
    <h1 className="text-xl font-outfit font-extrabold text-sky-600 tracking-tight">{title}</h1>
    {showCart && (
      <button 
        onClick={onCartClick}
        className="relative p-2 text-slate-600 hover:text-sky-600 transition-colors"
      >
        <ShoppingCart size={24} />
        {cartCount && cartCount > 0 ? (
          <span className="absolute top-1 right-1 bg-rose-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full ring-2 ring-white">
            {cartCount}
          </span>
        ) : null}
      </button>
    )}
  </header>
);

const BottomNav: React.FC<{ activeTab: string; setActiveTab: (tab: string) => void }> = ({ activeTab, setActiveTab }) => {
  const navigate = useNavigate();
  
  const tabs = [
    { id: 'menu', icon: MenuIcon, label: 'Cardápio', path: '/' },
    { id: 'comanda', icon: ClipboardList, label: 'Minha Conta', path: '/comanda' },
    { id: 'historico', icon: History, label: 'Histórico', path: '/historico' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-2 pb-safe-offset-2 flex justify-around items-center h-16 z-40">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => {
            setActiveTab(tab.id);
            navigate(tab.path);
          }}
          className={`flex flex-col items-center justify-center w-full transition-colors ${
            activeTab === tab.id ? 'text-sky-600' : 'text-slate-400'
          }`}
        >
          <tab.icon size={20} className={activeTab === tab.id ? 'fill-sky-50' : ''} />
          <span className="text-[10px] mt-1 font-medium">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
};

// --- Screen Components ---

const LoginScreen: React.FC<{ onLogin: (cliente: Cliente) => void }> = ({ onLogin }) => {
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome || !telefone) return;
    setLoading(true);
    const res = await ApiService.login(telefone, nome);
    if (res.ok) {
      const client = res.data;
      localStorage.setItem('cliente_praia', JSON.stringify(client));
      onLogin(client);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-sky-50 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl shadow-sky-200/50 p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-sky-100 rounded-2xl text-sky-600 mb-2">
            <Umbrella size={32} />
          </div>
          <h2 className="text-2xl font-outfit font-extrabold text-slate-800">Bem-vindo à Praia!</h2>
          <p className="text-slate-500 text-sm">Informe seus dados para pedir sem sair do guarda-sol.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Nome Completo</label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all outline-none"
              placeholder="Ex: João Silva"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">WhatsApp (DDD + Número)</label>
            <input
              type="tel"
              required
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all outline-none"
              placeholder="5511999998888"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-sky-600 text-white font-bold rounded-xl shadow-lg shadow-sky-600/30 hover:bg-sky-700 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
};

const MenuScreen: React.FC<{ 
  onAddToCart: (p: Produto) => void;
  cart: { [id: string]: number };
}> = ({ onAddToCart, cart }) => {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ApiService.getProdutos().then((res) => {
      if (res.ok) setProdutos(res.data);
      setLoading(false);
    });
  }, []);

  const filtered = produtos.filter(p => p.categoria === activeCategory);

  return (
    <div className="pb-32">
      {/* Category Slider */}
      <div className="sticky top-16 z-30 bg-white/80 backdrop-blur-md border-b border-slate-50 px-4 py-3 overflow-x-auto whitespace-nowrap scrollbar-hide flex gap-2">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              activeCategory === cat 
              ? 'bg-sky-600 text-white shadow-md shadow-sky-200' 
              : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="p-4 space-y-4">
        {loading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="animate-pulse bg-slate-100 h-24 rounded-2xl w-full" />
          ))
        ) : filtered.length > 0 ? (
          filtered.map(produto => (
            <div key={produto.produto_id} className="bg-white rounded-2xl p-3 shadow-sm border border-slate-50 flex gap-4">
              <img 
                src={produto.imagem_url} 
                alt={produto.nome}
                className="w-24 h-24 rounded-xl object-cover bg-slate-100 shrink-0"
              />
              <div className="flex-1 flex flex-col justify-between py-1">
                <div>
                  <h3 className="font-bold text-slate-800 leading-snug">{produto.nome}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1">{produto.descricao}</p>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="font-outfit font-bold text-sky-600">R$ {produto.preco.toFixed(2)}</span>
                  <button 
                    onClick={() => onAddToCart(produto)}
                    className="p-2 bg-sky-50 text-sky-600 rounded-lg hover:bg-sky-100 active:scale-90 transition-all"
                  >
                    <Plus size={18} strokeWidth={3} />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 text-slate-400 italic">Nenhum produto nesta categoria.</div>
        )}
      </div>
    </div>
  );
};

const CartModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  cart: { [id: string]: number };
  items: Produto[];
  onUpdateQty: (id: string, delta: number) => void;
  onConfirm: (guardaSol: string, referencia: string) => void;
  loading: boolean;
}> = ({ isOpen, onClose, cart, items, onUpdateQty, onConfirm, loading }) => {
  const [guardaSol, setGuardaSol] = useState('');
  const [referencia, setReferencia] = useState('');
  
  if (!isOpen) return null;

  const cartItems = Object.entries(cart).map(([id, qty]) => {
    const p = items.find(item => item.produto_id === id);
    return { ...p, qty };
  });

  const subtotal = cartItems.reduce((acc, item) => acc + (item.preco || 0) * item.qty, 0);

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="mt-auto bg-white rounded-t-[32px] p-6 max-h-[90vh] overflow-y-auto space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-outfit font-extrabold text-slate-800">Seu Pedido</h2>
          <button onClick={onClose} className="p-2 bg-slate-100 text-slate-400 rounded-full">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          {cartItems.map((item) => (
            <div key={item.produto_id} className="flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-800">{item.nome}</p>
                <p className="text-xs text-sky-600 font-medium">R$ {((item.preco || 0) * item.qty).toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-3 bg-slate-50 p-1 rounded-xl">
                <button 
                  onClick={() => onUpdateQty(item.produto_id!, -1)}
                  className="w-8 h-8 flex items-center justify-center bg-white text-slate-400 rounded-lg shadow-sm"
                >
                  <Minus size={16} strokeWidth={3} />
                </button>
                <span className="w-6 text-center font-bold text-slate-700">{item.qty}</span>
                <button 
                  onClick={() => onUpdateQty(item.produto_id!, 1)}
                  className="w-8 h-8 flex items-center justify-center bg-sky-600 text-white rounded-lg shadow-sm"
                >
                  <Plus size={16} strokeWidth={3} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t border-slate-100 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Guarda-Sol (ID)*</label>
              <input 
                type="text" 
                placeholder="Ex: 42"
                value={guardaSol}
                onChange={(e) => setGuardaSol(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Ponto de Ref.</label>
              <input 
                type="text" 
                placeholder="Ex: Perto do quiosque"
                value={referencia}
                onChange={(e) => setReferencia(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="bg-sky-50 rounded-2xl p-4 flex justify-between items-center">
            <span className="text-slate-600 font-medium">Total Estimado</span>
            <span className="text-xl font-outfit font-extrabold text-sky-600">R$ {subtotal.toFixed(2)}</span>
          </div>

          <button
            onClick={() => onConfirm(guardaSol, referencia)}
            disabled={loading || !guardaSol || cartItems.length === 0}
            className="w-full py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/30 active:scale-95 transition-all disabled:opacity-50"
          >
            {loading ? 'Processando...' : 'Confirmar Pedido'}
          </button>
        </div>
      </div>
    </div>
  );
};

const ComandaView: React.FC<{ comanda: Comanda | null }> = ({ comanda }) => {
  const navigate = useNavigate();

  if (!comanda) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-8 text-center space-y-4">
        <div className="p-6 bg-slate-100 rounded-full text-slate-300">
          <ClipboardList size={64} />
        </div>
        <h3 className="text-xl font-outfit font-bold text-slate-800">Sem conta aberta</h3>
        <p className="text-slate-500 max-w-[240px]">Escolha algo no cardápio para abrir sua comanda.</p>
        <button 
          onClick={() => navigate('/')}
          className="px-6 py-3 bg-sky-600 text-white font-bold rounded-xl shadow-lg shadow-sky-600/20"
        >
          Ver Cardápio
        </button>
      </div>
    );
  }

  const statusColors: any = {
    [ComandaStatus.NOVO]: 'bg-blue-100 text-blue-700',
    [ComandaStatus.EM_PREPARO]: 'bg-amber-100 text-amber-700',
    [ComandaStatus.A_CAMINHO]: 'bg-indigo-100 text-indigo-700',
    [ComandaStatus.ENTREGUE]: 'bg-emerald-100 text-emerald-700',
    [ComandaStatus.FECHAMENTO_SOLICITADO]: 'bg-rose-100 text-rose-700',
    [ComandaStatus.PAGO]: 'bg-slate-100 text-slate-500',
  };

  return (
    <div className="p-4 pb-32 space-y-4">
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-50 space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-outfit font-extrabold text-slate-800 text-lg">Comanda #{comanda.comanda_id}</h3>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-widest">{comanda.guarda_sol_id}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusColors[comanda.status]}`}>
            {comanda.status.replace('_', ' ')}
          </span>
        </div>

        <div className="space-y-3">
          {(comanda.itens || []).map((item, idx) => (
            <div key={idx} className="flex justify-between items-center text-sm">
              <span className="text-slate-600"><span className="font-bold text-slate-400 mr-2">{item.qtd}x</span> {item.produto_nome_snapshot}</span>
              <span className="font-semibold text-slate-700">R$ {item.total_item.toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-dashed border-slate-200 space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Subtotal</span>
            <span>R$ {comanda.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xs text-slate-400">
            <span>Taxa de Serviço (10%)</span>
            <span>R$ {comanda.taxa_servico.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-outfit font-extrabold text-slate-800 pt-1">
            <span>Total</span>
            <span className="text-sky-600">R$ {comanda.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {comanda.status !== ComandaStatus.PAGO && comanda.status !== ComandaStatus.FECHAMENTO_SOLICITADO && (
        <button 
          onClick={() => navigate('/pagamento')}
          className="w-full py-4 bg-rose-500 text-white font-bold rounded-2xl shadow-lg shadow-rose-500/30 flex items-center justify-center gap-2"
        >
          <CreditCard size={20} />
          Fechar Conta
        </button>
      )}

      {comanda.status === ComandaStatus.FECHAMENTO_SOLICITADO && (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex gap-3 text-rose-800">
          <AlertCircle className="shrink-0" />
          <p className="text-sm font-medium">Você solicitou o fechamento. Por favor, aguarde o garçom para confirmar o pagamento.</p>
        </div>
      )}
    </div>
  );
};

const PaymentScreen: React.FC<{ comanda: Comanda | null }> = ({ comanda }) => {
  const navigate = useNavigate();
  if (!comanda) return <Navigate to="/" />;

  const handleNotifyWhatsapp = () => {
    const text = encodeURIComponent(
      `🌊 *PEDIDO DE FECHAMENTO*\n` +
      `ID: ${comanda.comanda_id}\n` +
      `Guarda-sol: ${comanda.guarda_sol_id}\n` +
      `Total: R$ ${comanda.total.toFixed(2)}\n\n` +
      `Por favor, confirmar pagamento!`
    );
    window.open(`https://wa.me/5511999999999?text=${text}`, '_blank');
  };

  return (
    <div className="p-6 space-y-8 pb-32">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-outfit font-extrabold text-slate-800">Pagamento</h2>
        <p className="text-slate-500">Total a pagar: <span className="font-bold text-sky-600">R$ {comanda.total.toFixed(2)}</span></p>
      </div>

      <div className="bg-white rounded-[40px] p-8 shadow-xl shadow-slate-200/50 flex flex-col items-center space-y-6 border border-slate-50">
        <div className="bg-slate-50 p-6 rounded-3xl">
          <QrCode size={180} className="text-slate-800" />
        </div>
        
        <div className="w-full space-y-3">
          <div className="text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Chave PIX</span>
            <p className="font-bold text-slate-700 break-all">{PIX_CHAVE}</p>
          </div>
          <button 
            onClick={() => {
              navigator.clipboard.writeText(PIX_CHAVE);
              alert("Chave copiada!");
            }}
            className="w-full py-3 bg-sky-50 text-sky-600 font-bold rounded-xl text-sm"
          >
            Copiar Chave
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <button 
          onClick={handleNotifyWhatsapp}
          className="w-full py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2"
        >
          <MessageCircle size={20} />
          Avisar Garçom no WhatsApp
        </button>
        <button 
          onClick={() => navigate('/comanda')}
          className="w-full py-4 text-slate-400 font-bold"
        >
          Voltar para Conta
        </button>
      </div>
    </div>
  );
};

// --- Main App Component ---

const MainApp: React.FC = () => {
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [activeTab, setActiveTab] = useState('menu');
  const [cart, setCart] = useState<{ [id: string]: number }>({});
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [comandaAtiva, setComandaAtiva] = useState<Comanda | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('cliente_praia');
    if (saved) setCliente(JSON.parse(saved));
    
    ApiService.getProdutos().then(res => {
      if (res.ok) setProdutos(res.data);
    });
  }, []);

  const handleAddToCart = (p: Produto) => {
    setCart(prev => ({ ...prev, [p.produto_id]: (prev[p.produto_id] || 0) + 1 }));
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart(prev => {
      const next = { ...prev };
      next[id] = (next[id] || 0) + delta;
      if (next[id] <= 0) delete next[id];
      return next;
    });
  };

  const handleConfirmOrder = async (guardaSol: string, referencia: string) => {
    setLoading(true);
    // 1. Abrir comanda se não existir
    if (!comandaAtiva) {
      const res = await ApiService.openComanda({
        barraca_id: 'BARRACA_01',
        cliente_id_telefone: cliente?.cliente_id_telefone,
        guarda_sol_id: guardaSol,
        referencia
      });
      if (res.ok) {
        setComandaAtiva(res.data);
        // Em um app real, aqui adicionaríamos os itens à comanda aberta
        const updatedComanda = { ...res.data, itens: [] as ItemComanda[] };
        
        // Simular adição de itens
        Object.entries(cart).forEach(([pid, qty]) => {
          const p = produtos.find(prod => prod.produto_id === pid);
          if (p) {
            updatedComanda.itens.push({
              produto_nome_snapshot: p.nome,
              qtd: qty,
              total_item: p.preco * qty
            } as any);
          }
        });
        
        updatedComanda.subtotal = updatedComanda.itens.reduce((acc: number, i: any) => acc + i.total_item, 0);
        updatedComanda.taxa_servico = updatedComanda.subtotal * TAXA_SERVICO_PCT;
        updatedComanda.total = updatedComanda.subtotal + updatedComanda.taxa_servico;
        
        setComandaAtiva(updatedComanda);
      }
    } else {
      // Já existe comanda, apenas adicionar itens
      const updated = { ...comandaAtiva };
      Object.entries(cart).forEach(([pid, qty]) => {
        const p = produtos.find(prod => prod.produto_id === pid);
        if (p) {
          updated.itens = [...(updated.itens || []), {
            produto_nome_snapshot: p.nome,
            qtd: qty,
            total_item: p.preco * qty
          } as any];
        }
      });
      updated.subtotal = updated.itens!.reduce((acc, i) => acc + i.total_item, 0);
      updated.taxa_servico = updated.subtotal * TAXA_SERVICO_PCT;
      updated.total = updated.subtotal + updated.taxa_servico;
      setComandaAtiva(updated);
    }
    
    setCart({});
    setIsCartOpen(false);
    setLoading(false);
  };

  if (!cliente) {
    return <LoginScreen onLogin={setCliente} />;
  }

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50 relative">
      <Header 
        title={APP_NAME} 
        showCart={activeTab === 'menu'} 
        cartCount={cartCount} 
        onCartClick={() => setIsCartOpen(true)} 
      />

      <Routes>
        <Route path="/" element={<MenuScreen onAddToCart={handleAddToCart} cart={cart} />} />
        <Route path="/comanda" element={<ComandaView comanda={comandaAtiva} />} />
        <Route path="/pagamento" element={<PaymentScreen comanda={comandaAtiva} />} />
        <Route path="/historico" element={
          <div className="p-8 text-center text-slate-400 py-20 flex flex-col items-center gap-4">
             <div className="bg-slate-100 p-6 rounded-full text-slate-300">
                <History size={48} />
             </div>
             <p className="font-medium">Você ainda não possui pedidos anteriores registrados neste aparelho.</p>
          </div>
        } />
      </Routes>

      <CartModal 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        items={produtos}
        onUpdateQty={updateCartQty}
        onConfirm={handleConfirmOrder}
        loading={loading}
      />

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <MainApp />
    </Router>
  );
}
