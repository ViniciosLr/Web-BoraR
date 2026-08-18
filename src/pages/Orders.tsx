import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Search,
  RefreshCw,
  Eye,
  MapPin,
  Clock,
  Truck,
  Bell,
  X,
  Check,
  ChefHat,
  MessageCircle,
  Send,
  AlertTriangle,
  Package,
  Zap,
  User,
  Bike,
  XCircle,
  CheckCircle2,
  Timer,
  ArrowRight,
  Flame,
  ShoppingBag,
  Printer,
  CalendarDays,
  History,
  Lock,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCommerce } from '../hooks/useCommerce';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

/* ─── Styles injetados ── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700;14..32,800&family=DM+Sans:wght@300;400;500;600&display=swap');

  :root {
    --ord-bg: #f5f5f7;
    --ord-surface: #ececf0;
    --ord-card: #ffffff;
    --ord-border: rgba(0,0,0,0.08);
    --ord-accent: #e8521a;
    --ord-accent2: #f07030;
    --ord-blue: #2563eb;
    --ord-green: #16a34a;
    --ord-red: #dc2626;
    --ord-yellow: #d97706;
    --ord-purple: #7c3aed;
    --ord-text: #111118;
    --ord-muted: #6b7280;
    --ord-font-head: 'Inter', sans-serif;
    --ord-font-body: 'DM Sans', sans-serif;
  }

  .ord-root { font-family: var(--ord-font-body); color: var(--ord-text); font-size: 16px; }
  .ord-card, .info-label, .info-value, .text-muted, .ord-card p, .ord-card span { color: #111118 !important; }
  .ord-card { font-size: 14px; }
  h1.font-head { font-size: 32px; }
  .filter-tab { font-size: 14px; }
  .ord-search { font-size: 15px; }

  .ord-card {
    background: var(--ord-card); border: 1px solid var(--ord-border);
    border-radius: 16px; box-shadow: 0 1px 4px rgba(0,0,0,0.06);
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
  }
  .ord-card:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(0,0,0,0.1); border-color: rgba(232,82,26,0.3); }
  .ord-card.highlight {
    border-color: var(--ord-accent) !important;
    box-shadow: 0 0 0 2px rgba(232,82,26,0.25), 0 8px 28px rgba(232,82,26,0.12) !important;
    animation: pulseCard 1s ease-in-out 3;
  }
  @keyframes pulseCard {
    0%,100% { box-shadow: 0 0 0 2px rgba(232,82,26,0.25), 0 8px 28px rgba(232,82,26,0.12); }
    50% { box-shadow: 0 0 0 4px rgba(232,82,26,0.4), 0 12px 36px rgba(232,82,26,0.2); }
  }

  .badge {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 700;
    letter-spacing: 0.3px; text-transform: uppercase;
  }
  .badge-dot { width: 6px; height: 6px; border-radius: 50%; }
  .badge.criado { background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; }
  .badge.criado .badge-dot { background: #d97706; animation: blink 1s step-end infinite; }
  .badge.aceito { background: #dbeafe; color: #1e40af; border: 1px solid #93c5fd; }
  .badge.aceito .badge-dot { background: #2563eb; }
  .badge.pronto { background: #dcfce7; color: #14532d; border: 1px solid #86efac; }
  .badge.pronto .badge-dot { background: #16a34a; animation: blink 1.5s step-end infinite; }
  .badge.aguardando_motoboy { background: #f3e8ff; color: #581c87; border: 1px solid #c4b5fd; }
  .badge.aguardando_motoboy .badge-dot { background: #7c3aed; }
  .badge.motoboy_a_caminho { background: #e0e7ff; color: #312e81; border: 1px solid #a5b4fc; }
  .badge.em_andamento { background: #ffedd5; color: #7c2d12; border: 1px solid #fdba74; }
  .badge.finalizado { background: #f3f4f6; color: #374151; border: 1px solid #d1d5db; }
  .badge.cancelado { background: #fee2e2; color: #7f1d1d; border: 1px solid #fca5a5; }
  @keyframes blink { 50% { opacity: 0.3; } }

  .filter-tab {
    padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 500;
    cursor: pointer; transition: all 0.2s; border: 1px solid var(--ord-border);
    background: white; color: var(--ord-muted);
  }
  .filter-tab:hover { color: var(--ord-text); border-color: rgba(0,0,0,0.2); background: #f9f9fb; }
  .filter-tab.active { background: var(--ord-accent); color: white; border-color: var(--ord-accent); box-shadow: 0 4px 12px rgba(232,82,26,0.3); }
  .filter-tab.tab-history { border-style: dashed; }
  .filter-tab.tab-history.active { background: #374151; border-color: #374151; border-style: solid; }

  .ord-search {
    background: white; border: 1px solid var(--ord-border);
    border-radius: 12px; padding: 10px 16px; color: var(--ord-text);
    font-family: var(--ord-font-body); font-size: 15px; width: 100%; outline: none;
    transition: border-color 0.2s; box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  }
  .ord-search:focus { border-color: var(--ord-accent); box-shadow: 0 0 0 3px rgba(232,82,26,0.1); }
  .ord-search::placeholder { color: #a1a1aa; }

  .btn-accept {
    background: linear-gradient(135deg, #2563eb, #1d4ed8); color: white; border: none; border-radius: 10px;
    padding: 8px 14px; font-size: 13px; font-weight: 600; cursor: pointer;
    display: flex; align-items: center; gap: 6px; transition: all 0.2s; flex: 1; justify-content: center;
  }
  .btn-accept:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(37,99,235,0.35); }
  .btn-accept:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

  .btn-ready {
    background: linear-gradient(135deg, #16a34a, #15803d); color: white; border: none; border-radius: 10px;
    padding: 8px 14px; font-size: 13px; font-weight: 600; cursor: pointer;
    display: flex; align-items: center; gap: 6px; transition: all 0.2s; flex: 1; justify-content: center;
  }
  .btn-ready:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(22,163,74,0.35); }
  .btn-ready:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

  /* ── Botão manual: Saiu para Entrega ── */
  .btn-dispatch {
    background: linear-gradient(135deg, #d97706, #b45309); color: white; border: none; border-radius: 10px;
    padding: 8px 14px; font-size: 13px; font-weight: 600; cursor: pointer;
    display: flex; align-items: center; gap: 6px; transition: all 0.2s; flex: 1; justify-content: center;
  }
  .btn-dispatch:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(217,119,6,0.35); }
  .btn-dispatch:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

  /* ── Botão manual: Finalizar Pedido ── */
  .btn-finalize {
    background: linear-gradient(135deg, #7c3aed, #6d28d9); color: white; border: none; border-radius: 10px;
    padding: 8px 14px; font-size: 13px; font-weight: 600; cursor: pointer;
    display: flex; align-items: center; gap: 6px; transition: all 0.2s; flex: 1; justify-content: center;
  }
  .btn-finalize:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(124,58,237,0.35); }
  .btn-finalize:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

  .btn-chat {
    background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; border-radius: 10px;
    padding: 8px 14px; font-size: 13px; font-weight: 600; cursor: pointer;
    display: flex; align-items: center; gap: 6px; transition: all 0.2s; flex: 1; justify-content: center;
  }
  .btn-chat:hover { background: #dbeafe; transform: translateY(-1px); }

  .btn-print {
    background: #f5f3ff; color: #5b21b6; border: 1px solid #ddd6fe; border-radius: 10px;
    padding: 8px 14px; font-size: 13px; font-weight: 600; cursor: pointer;
    display: flex; align-items: center; gap: 6px; transition: all 0.2s; justify-content: center;
  }
  .btn-print:hover { background: #ede9fe; transform: translateY(-1px); }

  .btn-cancel {
    background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; border-radius: 10px;
    padding: 8px 14px; font-size: 13px; font-weight: 600; cursor: pointer;
    display: flex; align-items: center; gap: 6px; transition: all 0.2s; justify-content: center;
  }
  .btn-cancel:hover { background: #fee2e2; transform: translateY(-1px); }

  .btn-details {
    background: #f9f9fb; color: var(--ord-muted); border: 1px solid var(--ord-border); border-radius: 10px;
    padding: 8px 14px; font-size: 13px; font-weight: 500; cursor: pointer;
    display: flex; align-items: center; gap: 6px; transition: all 0.2s; justify-content: center;
  }
  .btn-details:hover { color: var(--ord-text); border-color: rgba(0,0,0,0.2); background: #f0f0f3; }

  .modal-backdrop {
    position: fixed; inset: 0; background: rgba(0,0,0,0.4); backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center; z-index: 100;
    padding: 16px; animation: fadeIn 0.2s ease;
  }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  .modal-box {
    background: white; border: 1px solid var(--ord-border); border-radius: 20px;
    width: 100%; max-width: 480px; max-height: 90vh; overflow: hidden;
    display: flex; flex-direction: column; box-shadow: 0 24px 60px rgba(0,0,0,0.2);
    animation: slideUp 0.25s cubic-bezier(0.34,1.56,0.64,1);
  }
  @keyframes slideUp { from { opacity: 0; transform: translateY(30px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
  .modal-box.closing { animation: slideDown 0.2s ease forwards; }
  @keyframes slideDown { from { opacity: 1; transform: translateY(0) scale(1); } to { opacity: 0; transform: translateY(20px) scale(0.97); } }

  /* ── Chat ── */
  .chat-messages {
    flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 10px;
    background: #f8f8fb; scrollbar-width: thin; scrollbar-color: #d1d5db transparent;
  }
  .chat-bubble {
    max-width: 78%; padding: 10px 14px; border-radius: 14px; font-size: 13.5px; line-height: 1.5;
  }
  .chat-bubble.mine { background: var(--ord-accent); color: white; align-self: flex-end; border-bottom-right-radius: 4px; }
  .chat-bubble.theirs { background: white; color: var(--ord-text); align-self: flex-start; border-bottom-left-radius: 4px; border: 1px solid var(--ord-border); box-shadow: 0 1px 3px rgba(0,0,0,0.06); }
  .chat-bubble .chat-meta { font-size: 10px; opacity: 0.6; margin-top: 4px; }
  .chat-input-wrap { padding: 12px 16px; border-top: 1px solid var(--ord-border); display: flex; gap: 10px; align-items: center; background: white; }
  .chat-input {
    flex: 1; background: #f5f5f7; border: 1px solid var(--ord-border); border-radius: 10px;
    padding: 10px 14px; color: var(--ord-text); font-family: var(--ord-font-body);
    font-size: 13px; outline: none; resize: none; transition: border-color 0.2s;
  }
  .chat-input:focus { border-color: var(--ord-accent); background: white; }
  .btn-send {
    background: var(--ord-accent); color: white; border: none; border-radius: 10px;
    width: 40px; height: 40px; cursor: pointer; display: flex; align-items: center; justify-content: center;
    transition: all 0.2s; flex-shrink: 0;
  }
  .btn-send:hover { background: var(--ord-accent2); transform: scale(1.05); }
  .btn-send:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

  /* ── Chat read-only banner ── */
  .chat-readonly-banner {
    background: #fef9e3; border-top: 1px solid #fde68a; padding: 10px 16px;
    display: flex; align-items: center; gap: 8px; font-size: 12px; color: #92400e;
  }

  .chat-tab {
    flex: 1; padding: 10px; text-align: center; font-size: 13px; font-weight: 600;
    cursor: pointer; transition: all 0.2s; border-bottom: 2px solid transparent; color: var(--ord-muted); background: white;
  }
  .chat-tab.active { color: var(--ord-accent); border-bottom-color: var(--ord-accent); }
  .chat-tab.disabled-tab { opacity: 0.4; cursor: not-allowed; }

  .toast {
    background: white; border: 1px solid var(--ord-border); border-left: 4px solid var(--ord-green);
    border-radius: 14px; padding: 14px 16px; min-width: 280px; max-width: 340px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.14);
    animation: toastIn 0.4s cubic-bezier(0.34,1.56,0.64,1);
    display: flex; align-items: flex-start; gap: 12px;
  }
  @keyframes toastIn { from { opacity: 0; transform: translateX(100%) scale(0.9); } to { opacity: 1; transform: translateX(0) scale(1); } }
  .toast.exit { animation: toastOut 0.3s ease forwards; }
  @keyframes toastOut { to { opacity: 0; transform: translateX(100%); } }
  .toast-icon { width: 36px; height: 36px; border-radius: 10px; background: #dcfce7; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

  .stat-card { background: white; border: 1px solid var(--ord-border); border-radius: 14px; padding: 14px 18px; display: flex; align-items: center; gap: 14px; box-shadow: 0 1px 4px rgba(0,0,0,0.05); }
  .stat-icon { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

  .empty-state { text-align: center; padding: 60px 20px; display: flex; flex-direction: column; align-items: center; gap: 12px; }

  .confirm-dialog {
    background: white; border: 1px solid #fecaca; border-radius: 18px; padding: 28px;
    max-width: 380px; width: 100%; animation: slideUp 0.25s cubic-bezier(0.34,1.56,0.64,1);
    text-align: center; box-shadow: 0 24px 60px rgba(0,0,0,0.15);
  }

  .realtime-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--ord-green); animation: pulse 2s infinite; }
  @keyframes pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(22,163,74,0.4); } 50% { box-shadow: 0 0 0 6px rgba(22,163,74,0); } }

  .chat-messages::-webkit-scrollbar { width: 4px; }
  .chat-messages::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 4px; }
  .divider { height: 1px; background: var(--ord-border); margin: 12px 0; }
  .text-accent { color: var(--ord-accent); }
  .text-muted { color: var(--ord-muted); }
  .font-head { font-family: var(--ord-font-head); }

  /* ── Date filter bar ── */
  .date-mode-bar {
    display: flex; align-items: center; gap: 8px; padding: 8px 12px;
    background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px;
    font-size: 12px; color: #166534; font-weight: 500;
  }
  .date-mode-bar.history { background: #f9fafb; border-color: #e5e7eb; color: #374151; }

  @media print {
    body * { visibility: hidden !important; }
    #print-receipt, #print-receipt * { visibility: visible !important; }
    #print-receipt {
      position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important;
      background: white !important; padding: 20px !important; z-index: 99999 !important;
      font-family: 'DM Sans', sans-serif !important; font-size: 14px !important;
    }
  }
`;

/* ─── Helpers ── */
const STATUS_LABEL: Record<string, string> = {
  criado: 'Pendente', aceito: 'Preparando', pronto: 'Pronto',
  aguardando_motoboy: 'Aguard. Motoboy', motoboy_a_caminho: 'Motoboy chegando',
  em_andamento: 'Em andamento', finalizado: 'Entregue', cancelado: 'Cancelado',
};

const FILTER_TABS = [
  { key: 'all', label: 'Hoje' },
  { key: 'criado', label: '🔥 Novos' },
  { key: 'aceito', label: '👨‍🍳 Cozinha' },
  { key: 'pronto', label: '✅ Prontos' },
  { key: 'em_andamento', label: '🛵 Entrega' },
  { key: 'finalizado', label: 'Entregues' },
  { key: 'cancelado', label: 'Cancelados' },
  { key: 'historico', label: '📋 Todos os dias' },
];

const STATUS_ICON: Record<string, React.ReactNode> = {
  criado: <Flame size={12} />, aceito: <ChefHat size={12} />, pronto: <CheckCircle2 size={12} />,
  aguardando_motoboy: <Timer size={12} />, motoboy_a_caminho: <Bike size={12} />,
  em_andamento: <Truck size={12} />, finalizado: <Check size={12} />, cancelado: <XCircle size={12} />,
};

/* ─── Helper: verifica se o comércio está em modo manual (sem automação) ── */
function isManualMode(commerce: any): boolean {
  // Suporta tanto campo direto quanto dentro de delivery_config
  if (commerce?.delivery_automation_enabled === false) return true;
  if (commerce?.delivery_config?.delivery_automation_enabled === false) return true;
  if (commerce?.service_config?.delivery?.auto_request_motoboy === false &&
      commerce?.delivery_config?.auto_request_motoboy === false) return true;
  return false;
}

/* ─── Formatar método de pagamento ── */
function formatPaymentMethod(method: string): string {
  if (!method) return 'Não informado';

  const methodMap: Record<string, string> = {
    'credit_card': 'Cartão de Crédito',
    'credit_card_machine': 'Cartão de Crédito (Maquininha)',
    'credit_card_online': 'Cartão de Crédito (Online)',
    'credito': 'Cartão de Crédito',
    'cartao_credito': 'Cartão de Crédito',
    'cartão_credito': 'Cartão de Crédito',
    'debit_card': 'Cartão de Débito',
    'debit_card_machine': 'Cartão de Débito (Maquininha)',
    'debit_card_online': 'Cartão de Débito (Online)',
    'debito': 'Cartão de Débito',
    'cartao_debito': 'Cartão de Débito',
    'cartão_débito': 'Cartão de Débito',
    'derbit_card_machine': 'Cartão de Débito (Maquininha)',
    'pix': 'PIX',
    'pix_online': 'PIX',
    'pix_machine': 'PIX (Maquininha)',
    'money': 'Dinheiro',
    'cash': 'Dinheiro',
    'dinheiro': 'Dinheiro',
    'online': 'Pagamento Online',
    'mercado_pago': 'Mercado Pago',
    'payment_online': 'Pagamento Online',
    'pagamento_online': 'Pagamento Online',
    'transfer': 'Transferência Bancária',
    'transferencia': 'Transferência Bancária',
    'boleto': 'Boleto Bancário',
  };

  const normalized = method.toLowerCase().trim();
  if (methodMap[normalized]) return methodMap[normalized];

  if (normalized.includes('credit') || normalized.includes('credito') || normalized.includes('crédito')) {
    if (normalized.includes('debit') || normalized.includes('debito') || normalized.includes('débito')) return 'Cartão (Crédito/Débito)';
    if (normalized.includes('machine') || normalized.includes('maquininha')) return 'Cartão de Crédito (Maquininha)';
    return 'Cartão de Crédito';
  }
  if (normalized.includes('debit') || normalized.includes('debito') || normalized.includes('débito')) {
    if (normalized.includes('machine') || normalized.includes('maquininha')) return 'Cartão de Débito (Maquininha)';
    return 'Cartão de Débito';
  }
  if (normalized.includes('pix')) return 'PIX';
  if (normalized.includes('online') || normalized.includes('payment') || normalized.includes('pagamento')) return 'Pagamento Online';
  if (normalized.includes('money') || normalized.includes('cash') || normalized.includes('dinheiro')) return 'Dinheiro';

  return method.charAt(0).toUpperCase() + method.slice(1).toLowerCase();
}

/* ─── Lógica de chat: determina fase e permissões ── */
type ChatPhase = 'commerce_client' | 'motoboy_client';

function getChatPhase(order: any): ChatPhase {
  if (order.picked_up_at || order.status === 'em_andamento') return 'motoboy_client';
  return 'commerce_client';
}

function commerceCanSend(order: any, tab: 'cliente' | 'motoboy'): boolean {
  const phase = getChatPhase(order);
  if (phase === 'commerce_client') return tab === 'cliente';
  return false;
}

/* ─── Impressão ── */
async function printReceipt(order: any, commerceName: string) {
  let customerName = order.customer_name;
  if (!customerName && order.customer_id) {
    try {
      const { data, error } = await supabase.from('clientes').select('name').eq('id', order.customer_id).single();
      if (!error && data) customerName = data.name;
      else customerName = order.customer_id;
    } catch { customerName = order.customer_id || 'Cliente não identificado'; }
  } else if (!customerName) {
    customerName = order.customer_id || 'Cliente não identificado';
  }

  const address = order.delivery_address || 'Endereço não informado';
  const paymentMethod = formatPaymentMethod(order.payment_method) || 'Não informado';
  const isPaid = order.payment_status === 'paid' || order.paid === true ? 'Sim' : 'Pendente';
  const items = order.product_items || [];
  const total = (order.total_amount || order.price || 0).toFixed(2);
  const orderId = order.id.slice(-6);
  const fiscalCode = `NF-${orderId}-${Math.floor(Math.random() * 10000)}`;

  const receiptHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Notinha #${orderId}</title>
  <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'DM Sans','Segoe UI',sans-serif;background:white;padding:20px;font-size:14px;line-height:1.5;color:#111118}
  .receipt{max-width:320px;margin:0 auto;border:1px solid #e2e2e8;border-radius:16px;padding:20px;background:white}
  .header{text-align:center;border-bottom:1px dashed #ccc;padding-bottom:12px;margin-bottom:16px}
  .header h2{font-size:20px;color:#e8521a;margin-bottom:4px}.header p{font-size:12px;color:#52525b}
  .info-row{display:flex;justify-content:space-between;margin-bottom:8px;font-size:13px}
  .info-label{font-weight:600}.info-value{font-weight:500;text-align:right;max-width:60%}
  .items-title{font-weight:700;margin:16px 0 8px;border-top:1px solid #eee;padding-top:12px}
  .item{display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px}
  .total{display:flex;justify-content:space-between;margin-top:16px;padding-top:12px;border-top:2px solid #e8521a;font-weight:800;font-size:16px}
  .fiscal-code{margin-top:12px;padding-top:8px;border-top:1px dashed #ccc;text-align:center;font-size:11px;color:#52525b}
  .security-code{margin-top:16px;background:#fef9e3;border:1px solid #ffe6b3;border-radius:12px;padding:10px;text-align:center;font-size:13px;font-weight:600;color:#b45309}
  .footer{text-align:center;margin-top:24px;font-size:11px;color:#a1a1aa;border-top:1px solid #eee;padding-top:12px}
  </style></head><body><div class="receipt">
  <div class="header"><h2>${commerceName || 'Estabelecimento'}</h2><p>Pedido #${orderId}</p></div>
  <div class="info-row"><span class="info-label">Cliente:</span><span class="info-value">${customerName}</span></div>
  <div class="info-row"><span class="info-label">Endereço:</span><span class="info-value">${address}</span></div>
  <div class="info-row"><span class="info-label">Pagamento:</span><span class="info-value">${paymentMethod}</span></div>
  <div class="info-row"><span class="info-label">Pago:</span><span class="info-value">${isPaid}</span></div>
  <div class="items-title">Itens do pedido</div>
  ${items.map((item: any) => `<div class="item"><span>${item.quantity}× ${item.name}</span><span>R$ ${((item.price||0)*(item.quantity||1)).toFixed(2)}</span></div>`).join('')}
  <div class="total"><span>TOTAL</span><span>R$ ${total}</span></div>
  <div class="fiscal-code">Código fiscal: ${fiscalCode}</div>
  <div class="security-code">🔒 Código de retirada: <strong>#${orderId}</strong><br/><small>O motoboy solicitará este código para entregar o pedido!</small></div>
  <div class="footer">by BoraRangar • Obrigado pela preferência!</div>
  </div></body></html>`;

  const printWindow = window.open('', '_blank', 'width=400,height=600');
  if (printWindow) { printWindow.document.write(receiptHtml); printWindow.document.close(); printWindow.focus(); printWindow.print(); }
  else alert('Por favor, permita pop-ups para imprimir a notinha.');
}

/* ─── Utilitário: início e fim do dia atual ── */
function todayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start: start.toISOString(), end: end.toISOString() };
}

function isToday(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
}

/* ─── Main Component ── */
export function Orders() {
  const { commerce } = useCommerce();

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  // Modals
  const [detailOrder, setDetailOrder] = useState<any | null>(null);
  const [chatOrder, setChatOrder] = useState<any | null>(null);
  const [cancelOrder, setCancelOrder] = useState<any | null>(null);
  const [closingModal, setClosingModal] = useState(false);

  // Chat
  const [chatTab, setChatTab] = useState<'cliente' | 'motoboy'>('cliente');
  const [messages, setMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Actions
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  // Notifications
  const [toasts, setToasts] = useState<any[]>([]);
  const [highlightedIds, setHighlightedIds] = useState<Set<string>>(new Set());

  /* ── Modo manual: sem automação de motoboy ── */
  const manualMode = isManualMode(commerce);

  /* ── Toast helper ── */
  const addToast = useCallback((msg: any) => {
    const id = Date.now();
    setToasts(t => [...t, { ...msg, id }]);
    setTimeout(() => {
      setToasts(t => t.map(x => x.id === id ? { ...x, exit: true } : x));
      setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 300);
    }, 4000);
  }, []);

  const closeModal = (cb: () => void) => {
    setClosingModal(true);
    setTimeout(() => { cb(); setClosingModal(false); }, 200);
  };

  /* ── Fetch orders ── */
  const fetchOrders = useCallback(async () => {
    if (!commerce?.id) return;
    try {
      setLoading(true);
      let query = supabase.from('pedidos').select('*').eq('commerce_id', commerce.id).order('created_at', { ascending: false });

      if (filter !== 'historico') {
        const { start, end } = todayRange();
        query = query.gte('created_at', start).lte('created_at', end);
      }

      const { data, error } = await query;
      if (error) throw error;
      setOrders(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [commerce?.id, filter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  /* ── Supabase Realtime ── */
  useEffect(() => {
    if (!commerce?.id) return;

    const channel = supabase
      .channel(`orders-realtime-${commerce.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'pedidos',
          filter: `commerce_id=eq.${commerce.id}`,
        },
        async (payload: any) => {
          console.log('Evento em tempo real recebido:', payload.eventType, payload.new);

          if (payload.eventType === 'INSERT') {
            const newOrder = payload.new;
            const shouldShow = filter === 'historico' || isToday(newOrder.created_at);

            if (shouldShow) {
              setOrders(prev => [newOrder, ...prev]);
              setHighlightedIds(prev => new Set(prev).add(newOrder.id));
              setTimeout(() => {
                setHighlightedIds(prev => {
                  const newSet = new Set(prev);
                  newSet.delete(newOrder.id);
                  return newSet;
                });
              }, 5000);
            } else {
              fetchOrders();
            }

            addToast({
              icon: <ShoppingBag size={18} color="#22c55e" />,
              title: '🛎️ Novo Pedido!',
              message: `Pedido #${newOrder.id.slice(-6)} - ${newOrder.customer_name || 'Cliente'}`,
              color: 'var(--ord-green)',
            });

            try {
              const audio = new Audio('/notification.mp3');
              audio.play().catch(e => console.log('Som não suportado'));
            } catch (e) {}

          } else if (payload.eventType === 'UPDATE') {
            setOrders(prev => prev.map((o: any) => o.id === payload.new.id ? payload.new : o));

            if (chatOrder?.id === payload.new.id) setChatOrder(payload.new);
            if (detailOrder?.id === payload.new.id) setDetailOrder(payload.new);

            const oldOrder = orders.find(o => o.id === payload.new.id);
            if (oldOrder && oldOrder.status !== payload.new.status) {
              const statusMessages: Record<string, string> = {
                aceito: '✅ Pedido aceito e vai para a cozinha!',
                pronto: '🍽️ Pedido pronto! Aguardando motoboy.',
                em_andamento: '🛵 Pedido saiu para entrega!',
                finalizado: '✔️ Pedido entregue com sucesso!',
                cancelado: '❌ Pedido cancelado',
              };

              if (statusMessages[payload.new.status]) {
                addToast({
                  icon: payload.new.status === 'cancelado' ? <XCircle size={18} color="#ef4444" /> : <Check size={18} color="#16a34a" />,
                  title: 'Status atualizado',
                  message: `Pedido #${payload.new.id.slice(-6)}: ${statusMessages[payload.new.status]}`,
                  color: payload.new.status === 'cancelado' ? 'var(--ord-red)' : 'var(--ord-green)',
                });
              }
            }
          } else if (payload.eventType === 'DELETE') {
            setOrders(prev => prev.filter((o: any) => o.id !== payload.old.id));
            addToast({
              icon: <AlertTriangle size={18} color="#f59e0b" />,
              title: 'Pedido removido',
              message: `Pedido #${payload.old.id.slice(-6)} foi removido`,
              color: 'var(--ord-yellow)',
            });
          }
        }
      )
      .subscribe((status) => {
        console.log('Status do canal Realtime:', status);
      });

    return () => { supabase.removeChannel(channel); };
  }, [commerce?.id, filter, addToast, fetchOrders, orders, chatOrder, detailOrder]);

  /* ── Load chat messages ── */
  useEffect(() => {
    if (!chatOrder) return;
    setMessages([]);
    const fetchMsgs = async () => {
      const { data } = await supabase
        .from('order_chat_messages')
        .select('*')
        .eq('order_id', chatOrder.id)
        .order('created_at', { ascending: true });
      setMessages(data || []);
    };
    fetchMsgs();

    const ch = supabase
      .channel(`chat-${chatOrder.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'order_chat_messages', filter: `order_id=eq.${chatOrder.id}` }, (p: any) => {
        setMessages(prev => [...prev, p.new]);
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [chatOrder?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  /* ── Send chat message ── */
  const sendMessage = async () => {
    if (!chatInput.trim() || !chatOrder || sendingMsg) return;
    if (!chatOrder || !commerceCanSend(chatOrder, chatTab)) return;
    setSendingMsg(true);
    const text = chatInput.trim();
    setChatInput('');
    try {
      await supabase.from('order_chat_messages').insert({
        order_id: chatOrder.id,
        sender_id: commerce?.user_id,
        sender_type: 'commerce',
        message: text,
      });
    } catch (e) { console.error(e); }
    finally { setSendingMsg(false); }
  };

  /* ── Accept ── */
  const handleAccept = async (orderId: string) => {
    setUpdatingId(orderId);
    try {
      await supabase.from('pedidos').update({
        status: 'aceito',
        accepted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }).eq('id', orderId);
      addToast({
        icon: <Check size={18} color="#3b8bfa" />,
        title: 'Pedido Aceito',
        message: `Pedido encaminhado para a cozinha`,
        color: 'var(--ord-blue)',
      });
    } catch (e) { console.error(e); }
    finally { setUpdatingId(null); }
  };

  /* ── Mark ready ── */
  const handleReady = async (orderId: string) => {
    setUpdatingId(orderId);
    try {
      await supabase.from('pedidos').update({
        status: 'pronto',
        ready_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }).eq('id', orderId);
      addToast({
        icon: <ChefHat size={18} color="#22c55e" />,
        title: 'Pedido Pronto!',
        message: manualMode ? 'Clique em "Saiu para Entrega" quando despachar' : 'Aguardando motoboy para entrega',
        color: 'var(--ord-green)',
      });
    } catch (e) { console.error(e); }
    finally { setUpdatingId(null); }
  };

  /* ── [MANUAL] Despachar para entrega (pronto → em_andamento) ── */
  const handleStartDelivery = async (orderId: string) => {
    setUpdatingId(orderId);
    try {
      await supabase.from('pedidos').update({
        status: 'em_andamento',
        updated_at: new Date().toISOString(),
      }).eq('id', orderId);
      addToast({
        icon: <Truck size={18} color="#d97706" />,
        title: 'Pedido em Entrega!',
        message: `Pedido saiu para entrega`,
        color: 'var(--ord-yellow)',
      });
    } catch (e) { console.error(e); }
    finally { setUpdatingId(null); }
  };

  /* ── [MANUAL] Finalizar pedido (em_andamento → finalizado) ── */
  const handleFinalize = async (orderId: string) => {
    setUpdatingId(orderId);
    try {
      await supabase.from('pedidos').update({
        status: 'finalizado',
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }).eq('id', orderId);
      addToast({
        icon: <CheckCircle2 size={18} color="#16a34a" />,
        title: 'Pedido Finalizado!',
        message: `Pedido entregue com sucesso`,
        color: 'var(--ord-green)',
      });
    } catch (e) { console.error(e); }
    finally { setUpdatingId(null); }
  };

  /* ── Cancel ── */
  const handleCancel = async () => {
    if (!cancelOrder) return;
    setUpdatingId(cancelOrder.id);
    try {
      await supabase.from('pedidos').update({
        status: 'cancelado',
        cancelled_at: new Date().toISOString(),
        cancelled_by: 'commerce',
        cancel_reason: cancelReason || 'Cancelado pelo estabelecimento',
        updated_at: new Date().toISOString(),
      }).eq('id', cancelOrder.id);
      addToast({
        icon: <XCircle size={18} color="#ef4444" />,
        title: 'Pedido Cancelado',
        message: `Motivo: ${cancelReason || 'Cancelado pelo estabelecimento'}`,
        color: 'var(--ord-red)',
      });
      setCancelOrder(null);
      setCancelReason('');
    } catch (e) { console.error(e); }
    finally { setUpdatingId(null); }
  };

  /* ── Filtered orders ── */
  const isHistoricoMode = filter === 'historico';

  const filtered = orders.filter((o: any) => {
    const matchSearch = !search ||
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      (o.customer_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (o.customer_id || '').toLowerCase().includes(search.toLowerCase()) ||
      (o.delivery_address || '').toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || filter === 'historico' || o.status === filter;
    return matchSearch && matchFilter;
  });

  /* ── Stats ── */
  const todayOrders = isHistoricoMode ? orders.filter(o => isToday(o.created_at)) : orders;
  const stats = {
    total: todayOrders.length,
    pending: todayOrders.filter((o: any) => o.status === 'criado').length,
    preparing: todayOrders.filter((o: any) => o.status === 'aceito').length,
    ready: todayOrders.filter((o: any) => o.status === 'pronto').length,
  };

  /* ── Chat messages filtered by tab ── */
  const chatPhase = chatOrder ? getChatPhase(chatOrder) : 'commerce_client';
  const isReadOnly = chatPhase === 'motoboy_client';

  const filteredMessages = messages.filter((m: any) => {
    if (chatPhase === 'motoboy_client') {
      if (chatTab === 'cliente') return ['motoboy', 'cliente', 'commerce'].includes(m.sender_type);
      return ['motoboy', 'cliente'].includes(m.sender_type);
    }
    if (chatTab === 'cliente') return ['commerce', 'cliente'].includes(m.sender_type);
    return ['commerce', 'motoboy'].includes(m.sender_type);
  });

  const canChat = (o: any) => ['aceito', 'pronto', 'aguardando_motoboy', 'motoboy_a_caminho', 'em_andamento'].includes(o.status);
  const canCancel = (o: any) => ['criado', 'aceito', 'pronto'].includes(o.status);

  const handlePrint = (order: any) => { printReceipt(order, commerce?.name || 'Estabelecimento'); };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <>
      <style>{STYLES}</style>
      <div className="ord-root" style={{ padding: '0 0 40px' }}>

        {/* ── Header ── */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 className="font-head" style={{ fontSize: 32, fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>Pedidos</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <div className="realtime-dot" />
              <span className="text-muted" style={{ fontSize: 13 }}>Atualizando em tempo real</span>
              {manualMode && (
                <span style={{
                  fontSize: 11, background: '#fef3c7', color: '#92400e',
                  border: '1px solid #fcd34d', borderRadius: 20, padding: '2px 8px', fontWeight: 600,
                }}>
                  ✋ Modo manual
                </span>
              )}
            </div>
          </div>
          <button
            onClick={fetchOrders}
            style={{ background: 'var(--ord-card)', border: '1px solid var(--ord-border)', borderRadius: 10, padding: '8px 16px', color: 'var(--ord-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, transition: 'all 0.2s' }}
          >
            <RefreshCw size={15} /> Atualizar
          </button>
        </div>

        {/* ── Stats ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12, marginBottom: 24 }}>
          {[
            { label: 'Total Hoje', value: stats.total, color: '#111118', bg: 'rgba(0,0,0,0.05)', icon: <Package size={20} color="#555" /> },
            { label: 'Novos', value: stats.pending, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: <Zap size={20} color="#f59e0b" /> },
            { label: 'Cozinha', value: stats.preparing, color: '#3b8bfa', bg: 'rgba(59,139,250,0.1)', icon: <ChefHat size={20} color="#3b8bfa" /> },
            { label: 'Prontos', value: stats.ready, color: '#22c55e', bg: 'rgba(34,197,94,0.1)', icon: <CheckCircle2 size={20} color="#22c55e" /> },
          ].map(s => (
            <div className="stat-card" key={s.label}>
              <div className="stat-icon" style={{ background: s.bg }}>{s.icon}</div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 700, color: s.color, fontFamily: 'var(--ord-font-head)' }}>{s.value}</div>
                <div style={{ fontSize: 11, color: 'var(--ord-muted)', fontWeight: 500 }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Search + Filters ── */}
        <div style={{ marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--ord-muted)' }} />
            <input
              className="ord-search"
              style={{ paddingLeft: 42 }}
              placeholder="Buscar por ID, cliente ou endereço..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className={`date-mode-bar${isHistoricoMode ? ' history' : ''}`}>
            {isHistoricoMode
              ? <><History size={13} /> Mostrando todos os pedidos — histórico completo</>
              : <><CalendarDays size={13} /> Mostrando apenas pedidos de hoje — clique em "📋 Todos os dias" para ver o histórico</>
            }
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {FILTER_TABS.map(t => (
              <button
                key={t.key}
                className={`filter-tab${filter === t.key ? ' active' : ''}${t.key === 'historico' ? ' tab-history' : ''}`}
                onClick={() => setFilter(t.key)}
              >
                {t.label}
                {t.key !== 'all' && t.key !== 'historico' && orders.filter((o: any) => o.status === t.key).length > 0 && (
                  <span style={{
                    background: filter === t.key ? 'rgba(255,255,255,0.25)' : 'rgba(255,107,43,0.2)',
                    color: filter === t.key ? 'white' : 'var(--ord-accent)',
                    borderRadius: 20, padding: '0 6px', fontSize: 10, fontWeight: 700, marginLeft: 4,
                  }}>
                    {orders.filter((o: any) => o.status === t.key).length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ── Orders Grid ── */}
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div style={{ width: 64, height: 64, borderRadius: 16, background: 'var(--ord-card)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShoppingBag size={28} color="var(--ord-muted)" />
            </div>
            <p style={{ color: 'var(--ord-muted)', fontSize: 15 }}>
              {isHistoricoMode ? 'Nenhum pedido encontrado' : 'Nenhum pedido hoje ainda'}
            </p>
            {!isHistoricoMode && (
              <button
                className="filter-tab tab-history"
                onClick={() => setFilter('historico')}
                style={{ marginTop: 8 }}
              >
                <History size={13} style={{ display: 'inline', marginRight: 5 }} />
                Ver histórico completo
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {filtered.map((order: any) => (
              <OrderCard
                key={order.id}
                order={order}
                highlighted={highlightedIds.has(order.id)}
                updatingId={updatingId}
                manualMode={manualMode}
                onAccept={handleAccept}
                onReady={handleReady}
                onStartDelivery={handleStartDelivery}
                onFinalize={handleFinalize}
                onDetails={() => setDetailOrder(order)}
                onChat={() => { setChatOrder(order); setChatTab('cliente'); }}
                onCancel={() => setCancelOrder(order)}
                onPrint={() => handlePrint(order)}
                canChat={canChat(order)}
                canCancel={canCancel(order)}
                isHistorico={isHistoricoMode}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Toast notifications ── */}
      <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 200, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {toasts.map(t => (
          <div key={t.id} className={`toast${t.exit ? ' exit' : ''}`} style={{ borderLeftColor: t.color }}>
            <div className="toast-icon" style={{ background: `${t.color}20` }}>{t.icon}</div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 13, fontFamily: 'var(--ord-font-head)' }}>{t.title}</p>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--ord-muted)', marginTop: 2 }}>{t.message}</p>
            </div>
            <button onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ord-muted)', padding: 4 }}>
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* ── Detail Modal ── */}
      {detailOrder && (
        <div className="modal-backdrop" onClick={() => closeModal(() => setDetailOrder(null))}>
          <div className={`modal-box${closingModal ? ' closing' : ''}`} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--ord-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 className="font-head" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Detalhes do Pedido</h2>
                <p style={{ margin: 0, color: 'var(--ord-muted)', fontSize: 12, marginTop: 2 }}>#{detailOrder.id.slice(-10)}</p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-print" onClick={() => handlePrint(detailOrder)} style={{ background: '#f5f3ff', border: 'none', borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  <Printer size={16} />
                </button>
                <button onClick={() => closeModal(() => setDetailOrder(null))}
                  style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: 8, width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ord-muted)' }}>
                  <X size={16} />
                </button>
              </div>
            </div>
            <div style={{ padding: 20, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-muted" style={{ fontSize: 13 }}>Status</span>
                <span className={`badge ${detailOrder.status}`}><span className="badge-dot" />{STATUS_LABEL[detailOrder.status] || detailOrder.status}</span>
              </div>
              <div className="divider" style={{ margin: '0' }} />
              <InfoRow icon={<MapPin size={14} />} label="Endereço" value={detailOrder.delivery_address} />
              <InfoRow icon={<Truck size={14} />} label="Distância" value={detailOrder.distance_km ? `${detailOrder.distance_km} km` : '—'} />
              <InfoRow icon={<Clock size={14} />} label="Criado em" value={new Date(detailOrder.created_at).toLocaleString('pt-BR')} />
              {detailOrder.payment_method && <InfoRow icon={<Package size={14} />} label="Pagamento" value={formatPaymentMethod(detailOrder.payment_method)} />}
              {detailOrder.notes && (
                <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, padding: 12 }}>
                  <p style={{ margin: 0, fontSize: 12, color: '#f59e0b', fontWeight: 600, marginBottom: 4 }}>⚠️ Observações</p>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--ord-text)' }}>{detailOrder.notes}</p>
                </div>
              )}
              {detailOrder.product_items?.length > 0 && (
                <div>
                  <p style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 600, color: 'var(--ord-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Itens</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {detailOrder.product_items.map((item: any, i: number) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--ord-surface)', borderRadius: 10 }}>
                        <span style={{ fontSize: 13 }}>{item.quantity}× {item.name}</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ord-accent)' }}>R$ {((item.price || 0) * (item.quantity || 1)).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div style={{ background: 'rgba(255,107,43,0.08)', border: '1px solid rgba(255,107,43,0.2)', borderRadius: 12, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: 15, fontFamily: 'var(--ord-font-head)' }}>Total</span>
                <span style={{ fontWeight: 800, fontSize: 20, color: 'var(--ord-accent)', fontFamily: 'var(--ord-font-head)' }}>
                  R$ {(detailOrder.total_amount || detailOrder.price || 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Chat Modal ── */}
      {chatOrder && (
        <div className="modal-backdrop" onClick={() => closeModal(() => setChatOrder(null))}>
          <div className={`modal-box${closingModal ? ' closing' : ''}`} style={{ height: '75vh' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--ord-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div>
                  <h2 className="font-head" style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                    Chat — Pedido #{chatOrder.id.slice(-6)}
                  </h2>
                  <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {isReadOnly ? (
                      <span style={{ fontSize: 11, background: '#fef3c7', color: '#92400e', border: '1px solid #fcd34d', borderRadius: 20, padding: '2px 8px', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Lock size={10} /> Motoboy a caminho — somente leitura
                      </span>
                    ) : (
                      <span style={{ fontSize: 11, background: '#dcfce7', color: '#14532d', border: '1px solid #86efac', borderRadius: 20, padding: '2px 8px' }}>
                        ✏️ Chat com cliente ativo
                      </span>
                    )}
                  </div>
                </div>
                <button onClick={() => closeModal(() => setChatOrder(null))}
                  style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: 8, width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ord-muted)' }}>
                  <X size={16} />
                </button>
              </div>

              <div style={{ display: 'flex', borderBottom: '1px solid var(--ord-border)', margin: '0 -4px' }}>
                {(['cliente', 'motoboy'] as const).map(tab => {
                  const tabDisabled = tab === 'motoboy' && chatPhase === 'commerce_client';
                  return (
                    <button
                      key={tab}
                      className={`chat-tab${chatTab === tab ? ' active' : ''}${tabDisabled ? ' disabled-tab' : ''}`}
                      onClick={() => !tabDisabled && setChatTab(tab)}
                      title={tabDisabled ? 'Disponível após o motoboy retirar o pedido' : undefined}
                    >
                      {tab === 'cliente'
                        ? <><User size={13} style={{ display: 'inline', marginRight: 5 }} />Cliente</>
                        : <><Bike size={13} style={{ display: 'inline', marginRight: 5 }} />Motoboy {tabDisabled ? '🔒' : ''}</>}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="chat-messages">
              {filteredMessages.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--ord-muted)' }}>
                  <MessageCircle size={32} style={{ opacity: 0.3, marginBottom: 10 }} />
                  <p style={{ margin: 0, fontSize: 13 }}>Nenhuma mensagem ainda.<br />{!isReadOnly && 'Inicie a conversa!'}</p>
                </div>
              ) : (
                filteredMessages.map((msg: any) => {
                  const isMine = msg.sender_type === 'commerce';
                  return (
                    <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: isMine ? 'flex-end' : 'flex-start' }}>
                      {!isMine && (
                        <span style={{ fontSize: 10, color: 'var(--ord-muted)', marginBottom: 3, paddingLeft: 4 }}>
                          {msg.sender_type === 'cliente' ? 'Cliente' : msg.sender_type === 'motoboy' ? 'Motoboy' : 'Estabelecimento'}
                        </span>
                      )}
                      <div className={`chat-bubble ${isMine ? 'mine' : 'theirs'}`}>
                        {msg.message}
                        <div className="chat-meta">{new Date(msg.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {isReadOnly ? (
              <div className="chat-readonly-banner">
                <Lock size={14} />
                <span>O motoboy já retirou o pedido. Agora o cliente fala diretamente com o motoboy. Você pode acompanhar as mensagens acima.</span>
              </div>
            ) : (
              <div className="chat-input-wrap">
                <textarea
                  className="chat-input"
                  rows={1}
                  placeholder={`Mensagem para o cliente...`}
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                  style={{ height: 40 }}
                />
                <button className="btn-send" onClick={sendMessage} disabled={sendingMsg || !chatInput.trim()}>
                  <Send size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Cancel Confirm ── */}
      {cancelOrder && (
        <div className="modal-backdrop" onClick={() => setCancelOrder(null)}>
          <div className="confirm-dialog" onClick={e => e.stopPropagation()}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: 'rgba(239,68,68,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <AlertTriangle size={26} color="#ef4444" />
            </div>
            <h3 className="font-head" style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 700 }}>Cancelar Pedido?</h3>
            <p style={{ margin: '0 0 20px', fontSize: 13, color: 'var(--ord-muted)', lineHeight: 1.5 }}>
              O pedido #{cancelOrder.id.slice(-6)} será cancelado.<br />O cliente será notificado.
            </p>
            <textarea
              className="chat-input"
              placeholder="Motivo do cancelamento (opcional)..."
              value={cancelReason}
              onChange={e => setCancelReason(e.target.value)}
              rows={2}
              style={{ width: '100%', boxSizing: 'border-box', marginBottom: 16 }}
            />
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setCancelOrder(null)}
                style={{ flex: 1, padding: '10px', background: 'var(--ord-surface)', border: '1px solid var(--ord-border)', borderRadius: 10, color: 'var(--ord-text)', cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
                Voltar
              </button>
              <button onClick={handleCancel} disabled={updatingId === cancelOrder.id}
                style={{ flex: 1, padding: '10px', background: 'var(--ord-red)', border: 'none', borderRadius: 10, color: 'white', cursor: 'pointer', fontSize: 14, fontWeight: 600, opacity: updatingId === cancelOrder.id ? 0.6 : 1 }}>
                {updatingId === cancelOrder.id ? '...' : 'Cancelar Pedido'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ─── OrderCard ── */
function OrderCard({
  order, highlighted, updatingId, manualMode,
  onAccept, onReady, onStartDelivery, onFinalize,
  onDetails, onChat, onCancel, onPrint,
  canChat, canCancel, isHistorico,
}: any) {
  const timeAgo = (date: string) => {
    const diff = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
    if (diff < 1) return 'agora';
    if (diff < 60) return `${diff}min atrás`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h atrás`;
    return new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  };

  // Botões de ação principal: respeita o modo manual
  const showAccept = order.status === 'criado';
  const showReady = order.status === 'aceito';
  // Esses dois só aparecem em modo manual
  const showDispatch = manualMode && order.status === 'pronto';
  const showFinalize = manualMode && order.status === 'em_andamento';

  return (
    <div className={`ord-card${highlighted ? ' highlight' : ''}`} style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '14px 16px 12px', borderBottom: '1px solid var(--ord-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <div>
            <p style={{ margin: 0, fontSize: 11, color: 'var(--ord-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Código do pedido:</p>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 700, fontFamily: 'var(--ord-font-head)', letterSpacing: '-0.3px' }}>#{order.id.slice(-6)}</p>
          </div>
          <span className={`badge ${order.status}`}>
            {STATUS_ICON[order.status]}
            {STATUS_LABEL[order.status] || order.status}
          </span>
        </div>
        {isHistorico && !isToday(order.created_at) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#6b7280', background: '#f3f4f6', borderRadius: 6, padding: '3px 8px', marginBottom: 6, width: 'fit-content' }}>
            <CalendarDays size={11} />
            {new Date(order.created_at).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })}
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {order.delivery_address && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 12, color: 'var(--ord-text)' }}>
              <MapPin size={12} style={{ marginTop: 2, flexShrink: 0 }} />
              <span style={{ lineHeight: 1.4 }}>{order.delivery_address}</span>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--ord-text)' }}>
              <Clock size={12} />{timeAgo(order.created_at)}
            </div>
            {order.distance_km && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--ord-text)' }}>
                <Truck size={12} />{order.distance_km}km
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ padding: '10px 16px 12px', flex: 1 }}>
        {order.product_items?.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3, maxHeight: 96, overflowY: 'auto' }}>
            {order.product_items.map((item: any, i: number) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--ord-text)' }}>
                <span>{item.quantity}×</span>
                <span style={{ flex: 1, paddingLeft: 6 }}>{item.name}</span>
                <span style={{ fontWeight: 600 }}>R${((item.price || 0) * (item.quantity || 1)).toFixed(2)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ fontSize: 12, color: 'var(--ord-text)', margin: 0 }}>Sem itens detalhados</p>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--ord-border)' }}>
          <span style={{ fontSize: 12, fontWeight: 500 }}>Total</span>
          <span style={{ fontWeight: 800, fontSize: 17, color: 'var(--ord-accent)', fontFamily: 'var(--ord-font-head)' }}>
            R$ {(order.total_amount || order.price || 0).toFixed(2)}
          </span>
        </div>
      </div>

      <div style={{ padding: '10px 14px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {/* Linha 1: utilitários */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-details" onClick={onDetails}><Eye size={14} /> Detalhes</button>
          <button className="btn-print" onClick={onPrint}><Printer size={14} /> Imprimir</button>
          {canChat && (
            <button className="btn-chat" onClick={onChat}>
              <MessageCircle size={14} />
              {(order.picked_up_at || order.status === 'em_andamento') ? 'Ver chat' : 'Chat'}
            </button>
          )}
        </div>

        {/* Linha 2: ações de status */}
        <div style={{ display: 'flex', gap: 8 }}>
          {showAccept && (
            <button className="btn-accept" onClick={() => onAccept(order.id)} disabled={updatingId === order.id}>
              <Check size={14} />{updatingId === order.id ? '...' : 'Aceitar'}
            </button>
          )}

          {showReady && (
            <button className="btn-ready" onClick={() => onReady(order.id)} disabled={updatingId === order.id}>
              <ChefHat size={14} />{updatingId === order.id ? '...' : 'Marcar Pronto'}
            </button>
          )}

          {/* ── MANUAL: Saiu para Entrega (pronto → em_andamento) ── */}
          {showDispatch && (
            <button className="btn-dispatch" onClick={() => onStartDelivery(order.id)} disabled={updatingId === order.id}>
              <Truck size={14} />{updatingId === order.id ? '...' : 'Saiu para Entrega'}
            </button>
          )}

          {/* ── MANUAL: Finalizar Pedido (em_andamento → finalizado) ── */}
          {showFinalize && (
            <button className="btn-finalize" onClick={() => onFinalize(order.id)} disabled={updatingId === order.id}>
              <CheckCircle2 size={14} />{updatingId === order.id ? '...' : 'Finalizar Pedido'}
            </button>
          )}

          {canCancel && (
            <button
              className="btn-cancel"
              onClick={onCancel}
              style={{ flex: (order.status === 'pronto' && !manualMode) || order.status === 'em_andamento' ? 1 : 'none' as any }}
            >
              <XCircle size={14} /> Cancelar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── InfoRow ── */
function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#111118', fontSize: 13, minWidth: 100 }}>
        {icon}{label}
      </div>
      <span style={{ fontSize: 13, textAlign: 'right', color: '#111118', fontWeight: 500 }}>{value || '—'}</span>
    </div>
  );
}