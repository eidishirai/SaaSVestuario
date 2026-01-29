import { supabase } from '../src/lib/supabase-admin'; // Precisará de um client admin ou usar fetch direto na API REST do Supabase se não tivermos lib compartilhada

// Mock simples para o Webhook por enquanto
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { type, data } = req.body;
  const topic = req.query.topic || type;
  const id = req.query.id || data?.id;

  console.log(`Received Webhook: Topic=${topic}, ID=${id}`);

  // Aqui implementaremos a lógica de validação do pagamento:
  // 1. Consultar status do pagamento no Mercado Pago usando o ID
  // 2. Se status === 'approved', pegar o external_reference (tenant_id)
  // 3. Atualizar tabela tenants com subscription_status = 'active'

  // Por enquanto, apenas retornamos 200 OK para o Mercado Pago não reenviar
  return res.status(200).json({ received: true });
}
