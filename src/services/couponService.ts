// /home/project/src/services/couponService.ts
import { supabase } from '../lib/supabase';

export interface Coupon {
  id: string;
  code: string;
  description: string | null;
  type: 'global' | 'store';
  commerce_id: string | null;
  discount_type: 'percentage' | 'fixed' | 'free_delivery';
  discount_value: number;
  min_order_value: number | null;
  max_discount_value: number | null;
  max_uses: number | null;
  max_uses_per_user: number | null;
  current_uses: number;
  is_active: boolean;
  starts_at: string;
  expires_at: string | null;
  created_by: string;
  created_by_role: 'admin' | 'commerce';
  created_at: string;
  updated_at: string;
  visibility: 'global' | 'restricted'; // ✅ Adicionado aqui
}

export interface CouponFormData {
  code: string;
  description?: string;
  discount_type: 'percentage' | 'fixed' | 'free_delivery';
  discount_value: number;
  min_order_value?: number;
  max_discount_value?: number;
  max_uses?: number;
  max_uses_per_user?: number;
  is_active: boolean;
  starts_at: Date;
  expires_at?: Date;
  commerce_id?: string;
  visibility?: 'global' | 'restricted'; // ✅ Adicionado aqui
}

export const couponService = {
  supabase,

  async listarCuponsComercio(commerceId: string): Promise<Coupon[]> {
    try {
      const { data, error } = await supabase
        .from('discount_coupons')
        .select('*')
        .eq('commerce_id', commerceId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar cupons do comércio:', error);
      return [];
    }
  },

  async listarTodosCupons(): Promise<Coupon[]> {
    try {
      const { data, error } = await supabase
        .from('discount_coupons')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar todos os cupons:', error);
      return [];
    }
  },

  async criarCupom(
    data: CouponFormData,
    createdBy: string,
    role: 'admin' | 'commerce'
  ): Promise<Coupon> {
    const insertData: any = {
      code: data.code.toUpperCase(),
      description: data.description || null,
      type: role === 'admin' ? 'global' : 'store',
      discount_type: data.discount_type,
      discount_value: data.discount_value,
      min_order_value: data.min_order_value || null,
      max_discount_value: data.max_discount_value || null,
      max_uses: data.max_uses || null,
      max_uses_per_user: data.max_uses_per_user || 1,
      is_active: data.is_active,
      starts_at: data.starts_at.toISOString(),
      expires_at: data.expires_at ? data.expires_at.toISOString() : null,
      created_by: createdBy,
      created_by_role: role,
      current_uses: 0,
      visibility: data.visibility || 'global' // ✅ Adicionado aqui para o INSERT
    };

    if (role === 'commerce' && data.commerce_id) {
      insertData.commerce_id = data.commerce_id;
    }

    console.log('Dados enviados para o Supabase:', insertData);

    const { data: coupon, error } = await supabase
      .from('discount_coupons')
      .insert([insertData])
      .select()
      .single();

    if (error) {
      console.error('Erro detalhado do Supabase:', error);
      throw error;
    }
    return coupon;
  },

  async atualizarCupom(id: string, data: Partial<CouponFormData>): Promise<Coupon> {
    const updateData: any = {
      description: data.description || null,
      discount_type: data.discount_type,
      discount_value: data.discount_value,
      min_order_value: data.min_order_value || null,
      max_discount_value: data.max_discount_value || null,
      max_uses: data.max_uses || null,
      max_uses_per_user: data.max_uses_per_user || 1,
      is_active: data.is_active,
      starts_at: data.starts_at ? data.starts_at.toISOString() : undefined,
      expires_at: data.expires_at ? data.expires_at.toISOString() : null,
      updated_at: new Date().toISOString(),
      visibility: data.visibility || 'global' // ✅ Adicionado aqui para o UPDATE
    };

    const { data: coupon, error } = await supabase
      .from('discount_coupons')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return coupon;
  },

  async toggleCouponStatus(id: string, isActive: boolean): Promise<void> {
    const { error } = await supabase
      .from('discount_coupons')
      .update({ 
        is_active: isActive,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) throw error;
  },

  async deletarCupom(id: string): Promise<void> {
    const { error } = await supabase
      .from('discount_coupons')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async validarCupom(code: string, commerceId?: string): Promise<{ valid: boolean; coupon?: Coupon; message?: string }> {
    try {
      const { data: coupon, error } = await supabase
        .from('discount_coupons')
        .select('*')
        .eq('code', code.toUpperCase())
        .single();

      if (error || !coupon) {
        return { valid: false, message: 'Cupom não encontrado' };
      }

      if (!coupon.is_active) {
        return { valid: false, message: 'Cupom inativo' };
      }

      const now = new Date();
      const startsAt = new Date(coupon.starts_at);
      if (now < startsAt) {
        return { valid: false, message: 'Cupom ainda não está disponível' };
      }

      if (coupon.expires_at) {
        const expiresAt = new Date(coupon.expires_at);
        if (now > expiresAt) {
          return { valid: false, message: 'Cupom expirado' };
        }
      }

      if (coupon.type === 'store' && coupon.commerce_id && commerceId && coupon.commerce_id !== commerceId) {
        return { valid: false, message: 'Cupom não é válido para este comércio' };
      }

      if (coupon.max_uses && coupon.current_uses >= coupon.max_uses) {
        return { valid: false, message: 'Cupom atingiu o limite de usos' };
      }

      return { valid: true, coupon };
    } catch (error) {
      console.error('Erro ao validar cupom:', error);
      return { valid: false, message: 'Erro ao validar cupom' };
    }
  },

  async aplicarCupom(orderTotal: number, coupon: Coupon): Promise<{ discount: number; finalTotal: number }> {
    let discount = 0;

    switch (coupon.discount_type) {
      case 'percentage':
        discount = (orderTotal * coupon.discount_value) / 100;
        if (coupon.max_discount_value && discount > coupon.max_discount_value) {
          discount = coupon.max_discount_value;
        }
        break;
      case 'fixed':
        discount = coupon.discount_value;
        break;
      case 'free_delivery':
        discount = 0;
        break;
    }

    if (coupon.min_order_value && orderTotal < coupon.min_order_value) {
      throw new Error(`Valor mínimo do pedido é R$ ${coupon.min_order_value}`);
    }

    if (discount > orderTotal) {
      discount = orderTotal;
    }

    const finalTotal = orderTotal - discount;

    return { discount, finalTotal };
  },

  async registrarUsoCupom(couponId: string, customerId: string, orderId: string, discountApplied: number, orderTotalBefore: number, orderTotalAfter: number): Promise<void> {
    const { error: updateError } = await supabase
      .from('discount_coupons')
      .update({ 
        current_uses: supabase.rpc('increment', { row_id: couponId, x: 1 })
      })
      .eq('id', couponId);

    if (updateError) {
      console.error('Erro ao atualizar usos do cupom:', updateError);
    }

    const { error: insertError } = await supabase
      .from('coupon_usages')
      .insert([{
        coupon_id: couponId,
        customer_id: customerId,
        order_id: orderId,
        discount_applied: discountApplied,
        order_total_before: orderTotalBefore,
        order_total_after: orderTotalAfter,
        used_at: new Date().toISOString()
      }]);

    if (insertError) {
      console.error('Erro ao registrar uso do cupom:', insertError);
    }
  }
};

export default couponService;