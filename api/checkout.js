import { MercadoPagoConfig, Preference } from 'mercadopago';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { tenantId, email, title, price } = req.body;

  if (!process.env.MP_ACCESS_TOKEN) {
    return res.status(500).json({ message: 'Server configuration error: Missing MP Token' });
  }

  const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN });

  try {
    const preference = new Preference(client);
    
    // URL dinâmica baseada no host da requisição (funciona em localhost e vercel)
    const protocol = req.headers['x-forwarded-proto'] || 'http';
    const host = req.headers.host;
    const origin = `${protocol}://${host}`;

    const result = await preference.create({
      body: {
        items: [
          {
            id: 'subscription_monthly',
            title: title || 'Assinatura SaaS',
            description: `Assinatura Mensal - ${email}`,
            quantity: 1,
            currency_id: 'BRL',
            unit_price: Number(price) || 79.90
          }
        ],
        payer: {
          email: email
        },
        external_reference: tenantId,
        back_urls: {
          success: `${origin}/dashboard?payment_status=approved`,
          failure: `${origin}/dashboard?payment_status=failure`,
          pending: `${origin}/dashboard?payment_status=pending`
        },
        auto_return: 'approved',
        notification_url: `${origin}/api/webhook` // Webhook URL
      }
    });

    return res.status(200).json({ init_point: result.init_point, id: result.id });
  } catch (error) {
    console.error('Mercado Pago Error:', error);
    return res.status(500).json({ message: 'Error creating preference', error: error.message });
  }
}
