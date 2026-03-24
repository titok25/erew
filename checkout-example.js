// Exemplo de como chamar a API de Pix no seu frontend

async function gerarPix(valor, nomeCliente, cpfCliente) {
  try {
    const response = await fetch('/api/create-pix', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: valor, // Valor em reais (ex: 27.00) ou centavos (ex: 2700)
        customer: {
          name: nomeCliente,
          document: cpfCliente // CPF ou CNPJ (apenas números)
        },
        items: [
          {
            name: "Gelatina Mounjaro - Plano 1 Mês",
            quantity: 1,
            unit_price: valor
          }
        ]
      }),
    });

    const data = await response.json();

    if (response.ok) {
      console.log('Pix gerado com sucesso:', data.data.pixCode);
      // Aqui você pode exibir o QR Code para o usuário
      // O campo data.data.pixCode contém o código "Copia e Cola"
      return data.data;
    } else {
      console.error('Erro ao gerar Pix:', data.error);
      alert('Erro ao processar pagamento. Tente novamente.');
    }
  } catch (error) {
    console.error('Erro na requisição:', error);
  }
}

// Exemplo de uso:
// gerarPix(27.00, "João Silva", "12345678901");
