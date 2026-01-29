export const createSubscriptionPreference = async (tenantId: string, email: string) => {
  // Em produção/vercel, a chamada vai para /api/checkout sem precisar de token no frontend
  // O endpoint verifica se está rodando localmente ou na Vercel e trata a auth
  
  try {
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tenantId,
        email,
        title: 'Assinatura Antigravity PRO',
        price: 79.90
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('API Error:', errorData);
      throw new Error(errorData.message || 'Falha ao criar pagamento');
    }

    const data = await response.json();
    return data; // contains init_point
  } catch (err) {
    console.error(err);
    throw err;
  }
};
