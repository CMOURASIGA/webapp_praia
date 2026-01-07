
import { Comanda, Produto, Config, Cliente, ItemComanda, ComandaStatus, ItemStatus } from '../types';
import { MOCK_PRODUCTS } from '../constants';

// Em produção, as chamadas seriam para /api/..., que por sua vez chamariam o Apps Script.
// Para este demo, usaremos um mock robusto que simula o comportamento do servidor.

const IS_MOCK = true;

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

class ApiService {
  private static async request(action: string, payload: any = {}) {
    if (IS_MOCK) {
      console.log(`[Mock API] Action: ${action}`, payload);
      await sleep(500);
      return this.handleMock(action, payload);
    }
    
    // Fallback for real Vercel environment
    try {
      const response = await fetch('/api/proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload })
      });
      return await response.json();
    } catch (e) {
      console.error(e);
      return { ok: false, error: 'Erro de conexão' };
    }
  }

  private static handleMock(action: string, payload: any) {
    switch (action) {
      case 'get_produtos':
        return { ok: true, data: MOCK_PRODUCTS };
      case 'get_config':
        return { ok: true, data: { whatsapp_numero: '5511999999999', pix_chave: 'financeiro@barraca.com' } };
      case 'upsert_cliente':
        return { ok: true, data: { ...payload, codigo_acesso: 'A1B2C3' } };
      case 'open_or_get_comanda':
        return { 
          ok: true, 
          data: {
            comanda_id: 'CMD' + Math.floor(Math.random() * 1000),
            status: ComandaStatus.NOVO,
            guarda_sol_id: payload.guarda_sol_id,
            referencia: payload.referencia,
            subtotal: 0,
            taxa_servico: 0,
            total: 0,
            itens: []
          } as Comanda 
        };
      case 'get_comanda':
        // Simular retorno de comanda com itens para teste
        return { ok: true, data: null };
      case 'add_item':
        return { ok: true };
      case 'list_comandas':
        return { ok: true, data: [] };
      default:
        return { ok: true };
    }
  }

  static getProdutos = () => this.request('get_produtos');
  static getConfig = () => this.request('get_config');
  static login = (telefone: string, nome: string) => this.request('upsert_cliente', { telefone, nome });
  static openComanda = (p: any) => this.request('open_or_get_comanda', p);
  static getComanda = (id: string) => this.request('get_comanda', { comanda_id: id });
  static addItem = (p: any) => this.request('add_item', p);
  static requestClose = (id: string) => this.request('request_close', { comanda_id: id });
  static markPaid = (p: any) => this.request('mark_paid', p);
  static updateStatus = (p: any) => this.request('update_status', p);
  static listComandas = (filters: any) => this.request('list_comandas', filters);
}

export default ApiService;
