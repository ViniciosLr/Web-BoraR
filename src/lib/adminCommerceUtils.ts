// src/lib/adminCommerceUtils.ts
import { supabase } from './supabase';

export interface StatusUpdate {
  commerceId: string;
  status: 'approved' | 'rejected' | 'banned';
  reason?: string;
  adminUserId: string;
}

export async function updateCommerceStatus({ commerceId, status, reason, adminUserId }: StatusUpdate) {
  try {
    // Verificar se o usuário é admin
    const { data: adminProfile, error: adminError } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', adminUserId)
      .single();

    if (adminError || adminProfile?.role !== 'admin') {
      throw new Error('Apenas administradores podem alterar status');
    }

    // Atualizar status do comércio
    const { data, error } = await supabase
      .from('commerces')
      .update({
        approval_status: status,
        status_reason: reason,
        status_updated_by: adminUserId,
        status_updated_at: new Date().toISOString(),
        approved_at: status === 'approved' ? new Date().toISOString() : null
      })
      .eq('id', commerceId)
      .select()
      .single();

    if (error) throw error;

    // Buscar email do comércio para enviar notificação
    const { data: commerceUser } = await supabase
      .from('commerces')
      .select('user_id, name')
      .eq('id', commerceId)
      .single();

    if (commerceUser) {
      const { data: userData } = await supabase.auth.admin.getUserById(commerceUser.user_id);
      
      if (userData?.user?.email) {
        // Aqui você pode enviar email de notificação
        // Usando Resend, nodemailer, ou serviço similar
        await sendStatusNotificationEmail({
          email: userData.user.email,
          commerceName: data.name,
          status,
          reason
        });
      }
    }

    return { success: true, data };
  } catch (error) {
    console.error('Erro ao atualizar status:', error);
    return { success: false, error };
  }
}

async function sendStatusNotificationEmail({ email, commerceName, status, reason }: any) {
  // Implementar envio de email
  // Você pode usar Resend, Supabase Edge Functions, ou outro serviço
  console.log(`Enviando email para ${email} sobre status ${status}`);
}