/**
 * SERVIDOR EXPRESS COM INTEGRAÇÃO PIX
 * 
 * Este é um exemplo de como configurar um servidor Express
 * com a API de Pix integrada.
 * 
 * Instalação:
 * npm install express cors dotenv body-parser
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const createPixHandler = require('./api/create-pix');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================
// MIDDLEWARE
// ============================================================

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));

// Servir arquivos estáticos
app.use(express.static('public'));

// ============================================================
// ROTAS
// ============================================================

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Rota de criação de Pix
app.post('/api/create-pix', async (req, res) => {
  try {
    await createPixHandler(req, res);
  } catch (error) {
    console.error('Erro ao processar requisição:', error);
    res.status(500).json({ error: 'internal_error', detail: error.message });
  }
});

// Rota de confirmação de pagamento (webhook)
app.post('/api/postback', (req, res) => {
  try {
    console.log('Postback recebido:', req.body);
    
    // Aqui você deve:
    // 1. Validar a assinatura do postback
    // 2. Atualizar o status da transação no seu banco de dados
    // 3. Enviar confirmação de recebimento
    
    const { transactionId, status, amount } = req.body;
    
    if (status === 'paid' || status === 'confirmed') {
      console.log(`✅ Pagamento confirmado: ${transactionId} - R$ ${amount / 100}`);
      // Atualizar seu banco de dados aqui
    } else if (status === 'failed' || status === 'cancelled') {
      console.log(`❌ Pagamento falhou: ${transactionId}`);
      // Registrar falha no banco de dados
    }
    
    res.json({ success: true, message: 'Postback processado' });
  } catch (error) {
    console.error('Erro ao processar postback:', error);
    res.status(500).json({ error: 'postback_error' });
  }
});

// Rota para consultar status de transação
app.get('/api/transaction/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // Aqui você deve consultar o status da transação no seu banco de dados
    // ou na API da Freepay
    
    res.json({
      transactionId: id,
      status: 'pending', // ou 'paid', 'failed', etc
      amount: 2700,
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Erro ao consultar transação:', error);
    res.status(500).json({ error: 'query_error' });
  }
});

// ============================================================
// TRATAMENTO DE ERROS
// ============================================================

app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({
    error: 'internal_server_error',
    message: err.message
  });
});

// ============================================================
// INICIAR SERVIDOR
// ============================================================

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║  🚀 Servidor rodando em http://localhost:${PORT}           ║
║                                                            ║
║  📍 API de Pix disponível em:                              ║
║     POST /api/create-pix                                  ║
║                                                            ║
║  📍 Webhook de confirmação em:                             ║
║     POST /api/postback                                    ║
║                                                            ║
║  📍 Consultar transação em:                                ║
║     GET /api/transaction/:id                              ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
  `);
  
  // Validar variáveis de ambiente
  if (!process.env.FREEPAY_PUBLIC_KEY || !process.env.FREEPAY_SECRET_KEY) {
    console.warn('⚠️  AVISO: Variáveis de ambiente FREEPAY não configuradas!');
    console.warn('   Configure FREEPAY_PUBLIC_KEY e FREEPAY_SECRET_KEY no arquivo .env');
  }
});

module.exports = app;
