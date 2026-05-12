import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Configuração PIX (use suas credenciais do Mercado Pago ou outra gateway)
const MERCADOPAGO_ACCESS_TOKEN = process.env.MERCADOPAGO_ACCESS_TOKEN;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subscriptionId, amount, description, customerId } = body;

    if (!subscriptionId || !amount || !customerId) {
      return NextResponse.json(
        { error: 'Dados incompletos' },
        { status: 400 }
      );
    }

    // Buscar dados do cliente
    const { data: cliente } = await supabase
      .from('clientes')
      .select('name, email, cpf')
      .eq('user_id', customerId)
      .single();

    // Gerar QR Code PIX (exemplo com Mercado Pago)
    const response = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${MERCADOPAGO_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        transaction_amount: Number(amount),
        description: description,
        payment_method_id: 'pix',
        payer: {
          email: cliente?.email || `${customerId}@temp.com`,
          first_name: cliente?.name?.split(' ')[0] || 'Cliente',
          last_name: cliente?.name?.split(' ').slice(1).join(' ') || '',
          identification: {
            type: 'CPF',
            number: cliente?.cpf || '00000000000',
          },
        },
        notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/pix/webhook`,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Erro ao gerar PIX');
    }

    // Salvar transação no banco
    const { data: transaction } = await supabase
      .from('subscription_payments')
      .insert({
        subscription_id: subscriptionId,
        amount: amount,
        transaction_id: data.id,
        status: 'pending',
        qr_code: data.point_of_interaction?.transaction_data?.qr_code,
        qr_code_base64: data.point_of_interaction?.transaction_data?.qr_code_base64,
        ticket_url: data.point_of_interaction?.transaction_data?.ticket_url,
      })
      .select()
      .single();

    return NextResponse.json({
      qrcode: data.point_of_interaction?.transaction_data?.qr_code_base64,
      copy_paste: data.point_of_interaction?.transaction_data?.qr_code,
      transaction_id: data.id,
      transaction: transaction,
    });
  } catch (error: any) {
    console.error('PIX generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Erro interno' },
      { status: 500 }
    );
  }
}