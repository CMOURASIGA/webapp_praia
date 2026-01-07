
/**
 * BACKEND GOOGLE APPS SCRIPT para Webapp Pedidos na Praia
 * Como instalar:
 * 1. Crie uma Planilha Google (ou use o template)
 * 2. Extensões > Apps Script
 * 3. Delete o código atual e cole este.
 * 4. Configure as abas conforme o prompt.
 * 5. Publique como Web App (Anyone can access).
 */

const SECRET = "SEGREDO_FORTE"; // Mude para o mesmo do env var na Vercel
const SPREADSHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();

function doPost(e) {
  const result = { ok: false, data: null, error: "" };
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.secret !== SECRET) throw new Error("Não autorizado");

    const { action, payload } = body;
    const db = SpreadsheetApp.openById(SPREADSHEET_ID);

    switch (action) {
      case 'get_produtos':
        result.data = getRows(db, 'Produtos').filter(r => r.disponivel === 'SIM').sort((a,b) => a.ordem - b.ordem);
        result.ok = true;
        break;
      
      case 'upsert_cliente':
        result.data = upsertCliente(db, payload);
        result.ok = true;
        break;

      case 'open_or_get_comanda':
        result.data = openOrGetComanda(db, payload);
        result.ok = true;
        break;

      // Adicione outras ações conforme detalhado no prompt (add_item, request_close, etc.)
      
      default:
        throw new Error("Ação não suportada: " + action);
    }

  } catch (err) {
    result.error = err.message;
  }

  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// Helpers
function getRows(db, sheetName) {
  const sheet = db.getSheetByName(sheetName);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const rows = data.slice(1);
  return rows.map(r => {
    let obj = {};
    headers.forEach((h, i) => obj[h] = r[i]);
    return obj;
  });
}

function upsertCliente(db, { telefone, nome }) {
  const sheet = db.getSheetByName('Clientes');
  const data = sheet.getDataRange().getValues();
  const index = data.findIndex(r => r[0] == telefone);
  const now = new Date().toISOString();

  if (index === -1) {
    const accessCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    sheet.appendRow([telefone, nome, accessCode, now, now, 'ATIVO', '']);
    return { telefone, nome, codigo_acesso: accessCode };
  } else {
    sheet.getRange(index + 1, 5).setValue(now);
    return { telefone, nome, codigo_acesso: data[index][2] };
  }
}

function openOrGetComanda(db, { barraca_id, cliente_id_telefone, guarda_sol_id, referencia }) {
  const sheet = db.getSheetByName('Comandas');
  const itemsSheet = db.getSheetByName('ItensComanda');
  const data = sheet.getDataRange().getValues();
  const today = new Date().toLocaleDateString();
  
  // Busca comanda ativa do dia para este cliente
  const existingIndex = data.findIndex(r => 
    r[2] == cliente_id_telefone && 
    new Date(r[6]).toLocaleDateString() == today && 
    r[5] !== 'PAGO' && r[5] !== 'CANCELADO'
  );

  if (existingIndex !== -1) {
    const row = data[existingIndex];
    const comandaId = row[0];
    const itens = getRows(db, 'ItensComanda').filter(i => i.comanda_id == comandaId);
    return {
       comanda_id: comandaId,
       guarda_sol_id: row[3],
       status: row[5],
       itens: itens
    };
  }

  // Cria nova
  const id = "CMD" + new Date().getTime();
  const now = new Date().toISOString();
  const token = Math.random().toString(36).substring(7);
  sheet.appendRow([id, barraca_id, cliente_id_telefone, guarda_sol_id, referencia, 'NOVO', now, '', '', 0, 0, 0, '', '', token]);
  
  return { comanda_id: id, status: 'NOVO', items: [] };
}
