/**
 * INSTRUÇÕES DE INTEGRAÇÃO:
 * 
 * 1. Copie o arquivo create-pix.js para a pasta /api do seu projeto
 * 2. Configure as variáveis de ambiente no arquivo .env:
 *    - FREEPAY_PUBLIC_KEY=sua_chave_publica
 *    - FREEPAY_SECRET_KEY=sua_chave_secreta
 *    - FREEPAY_POSTBACK_URL=https://seu-dominio.com/api/postback (opcional)
 * 
 * 3. Substitua a função handleCheckout no seu código React/JavaScript com a função abaixo
 */

// ============================================================
// FUNÇÃO PARA CHAMAR A API DE PIX
// ============================================================

async function gerarPixCheckout(valorEmReais, nomeCliente, cpfCliente) {
  try {
    // Validar dados básicos
    if (!valorEmReais || valorEmReais <= 0) {
      console.error('Valor inválido');
      alert('Por favor, insira um valor válido');
      return null;
    }

    if (!nomeCliente || nomeCliente.trim() === '') {
      console.error('Nome do cliente inválido');
      alert('Por favor, insira seu nome');
      return null;
    }

    if (!cpfCliente || cpfCliente.trim() === '') {
      console.error('CPF inválido');
      alert('Por favor, insira seu CPF');
      return null;
    }

    // Mostrar loading
    console.log('Gerando Pix para:', { valorEmReais, nomeCliente, cpfCliente });

    // Chamar a API
    const response = await fetch('/api/create-pix', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: valorEmReais, // Valor em reais (ex: 27.00)
        customer: {
          name: nomeCliente,
          document: cpfCliente // CPF ou CNPJ (apenas números)
        },
        items: [
          {
            name: "Gelatina Mounjaro - Plano 1 Mês",
            quantity: 1,
            unit_price: valorEmReais
          }
        ],
        description: "Gelatina Mounjaro com Protocolo Completo"
      }),
    });

    const data = await response.json();

    if (response.ok && data.data) {
      console.log('✅ Pix gerado com sucesso!');
      console.log('Dados do Pix:', data.data);
      
      // Retornar os dados para uso no frontend
      return {
        sucesso: true,
        transactionId: data.data.transactionId || data.data.id,
        pixCode: data.data.pixCode || data.data.pix?.qr_code,
        valor: valorEmReais,
        cliente: nomeCliente,
        status: 'pendente'
      };
    } else {
      console.error('❌ Erro ao gerar Pix:', data);
      alert('Erro ao processar pagamento. Tente novamente.');
      return null;
    }
  } catch (error) {
    console.error('❌ Erro na requisição:', error);
    alert('Erro ao conectar com o servidor. Tente novamente.');
    return null;
  }
}

// ============================================================
// EXEMPLO DE USO NO BOTÃO DE CHECKOUT
// ============================================================

// Se você está usando React, adicione isso ao seu componente:
/*
const handleCheckoutClick = async () => {
  const resultado = await gerarPixCheckout(
    27.00,                    // Valor em reais
    "João Silva",             // Nome do cliente
    "12345678901"             // CPF (apenas números)
  );

  if (resultado) {
    // Sucesso! Agora você pode:
    // 1. Exibir o QR Code
    // 2. Mostrar o código "Copia e Cola"
    // 3. Redirecionar para página de confirmação
    // 4. Salvar os dados da transação no seu banco de dados
    
    console.log('Transação criada:', resultado.transactionId);
    console.log('Código Pix:', resultado.pixCode);
    
    // Exemplo: redirecionar para página de confirmação
    // window.location.href = `/confirmacao?transacao=${resultado.transactionId}`;
  }
};
*/

// ============================================================
// INTEGRAÇÃO NO CÓDIGO MINIFICADO (index--YUisHCK.js)
// ============================================================

/*
IMPORTANTE: Como seu arquivo index--YUisHCK.js está minificado, você precisará:

1. Adicionar a função gerarPixCheckout() acima do seu código minificado
2. Encontrar o evento de clique do botão "Quero minha gelatina" ou "Comprar"
3. Substituir a lógica de checkout pela chamada à função gerarPixCheckout()

Exemplo de como fazer isso:

// Antes de carregar o código minificado, adicione:
<script>
  window.gerarPixCheckout = async function(valor, nome, cpf) {
    // ... código da função acima ...
  };
</script>

// Depois carregue seu arquivo minificado:
<script src="./index--YUisHCK.js"></script>

// No seu arquivo minificado, quando o botão for clicado, chame:
window.gerarPixCheckout(27.00, nomeDoCliente, cpfDoCliente);
*/

// ============================================================
// ESTRUTURA DE RESPOSTA DA API
// ============================================================

/*
Resposta de sucesso (200):
{
  "data": {
    "id": "transaction-id-123",
    "transactionId": "transaction-id-123",
    "status": "pending",
    "amount": 2700,  // em centavos
    "calculatedAmount": 2700,
    "pix": {
      "qr_code": "00020126360014br.gov.bcb.brcode01051.0.0...",
      "payload": "00020126360014br.gov.bcb.brcode01051.0.0...",
      "code": "00020126360014br.gov.bcb.brcode01051.0.0..."
    },
    "pixCode": "00020126360014br.gov.bcb.brcode01051.0.0..."
  }
}

Resposta de erro (400/500):
{
  "error": "invalid_amount | freepay_keys_missing | internal_error",
  "detail": "Mensagem de erro detalhada"
}
*/

// ============================================================
// PRÓXIMOS PASSOS
// ============================================================

/*
1. ✅ Copiar create-pix.js para /api
2. ✅ Configurar variáveis de ambiente (.env)
3. ⏳ Integrar a função gerarPixCheckout() no seu código
4. ⏳ Testar o fluxo de pagamento
5. ⏳ Configurar a URL de postback para receber notificações de pagamento
6. ⏳ Implementar tratamento de confirmação de pagamento
*/

export { gerarPixCheckout };
