import { useState } from 'react';
import { Order } from '../types';
import { useCommerce } from './useCommerce';

export function useOrderPrint() {
  const [printing, setPrinting] = useState(false);
  const { commerce } = useCommerce();

  const printOrder = async (order: Order, copies: number = 1) => {
    if (!commerce) {
      alert('Informações do comércio não encontradas');
      return;
    }

    setPrinting(true);

    try {
      // Criar elemento temporário para impressão
      const printElement = document.createElement('div');
      printElement.id = 'print-receipt';
      printElement.innerHTML = generatePrintHTML(order, commerce, copies);
      
      // Adicionar ao DOM temporariamente
      document.body.appendChild(printElement);

      // Aguardar um momento para o DOM ser atualizado
      await new Promise(resolve => setTimeout(resolve, 100));

      // Imprimir
      window.print();

      // Remover elemento temporário após a impressão
      await new Promise(resolve => setTimeout(resolve, 500));
      document.body.removeChild(printElement);
    } catch (error) {
      console.error('Erro ao imprimir:', error);
      alert('Erro ao imprimir o pedido');
    } finally {
      setPrinting(false);
    }
  };

  const generatePrintHTML = (order: Order, commerce: any, copies: number) => {
    const formatDate = (dateString: string) => {
      return new Date(dateString).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    };

    const formatCurrency = (value: number) => {
      return value.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
      });
    };

    const getStatusLabel = (status: string): string => {
      const statusLabels: Record<string, string> = {
        criado: 'Recebido',
        aceito: 'Em Preparo',
        pronto: 'Pronto',
        aguardando_motoboy: 'Aguardando Motoboy',
        motoboy_a_caminho: 'Motoboy a Caminho',
        em_andamento: 'Saiu para Entrega',
        finalizado: 'Finalizado',
        cancelado: 'Cancelado',
      };
      return statusLabels[status] || status;
    };

    // Verificar status da automação de motoboy
    const isDeliveryAutomationEnabled = checkDeliveryAutomation(commerce);

    const automationStatusLabel = isDeliveryAutomationEnabled 
      ? '🛵 Automação: ATIVADA' 
      : '🛵 Automação: MANUAL';

    const receiptContent = `
      <div class="receipt">
        <!-- Cabeçalho -->
        <div class="header">
          <h2 class="commerce-name">${commerce.name}</h2>
          <p class="commerce-phone">${commerce.phone}</p>
          <p class="commerce-address">${commerce.address}</p>
          <div class="separator">================================</div>
        </div>

        <!-- Informações do Pedido -->
        <div class="order-info">
          <p><strong>PEDIDO #${order.id.slice(0, 8).toUpperCase()}</strong></p>
          <p>Data: ${formatDate(order.created_at)}</p>
          <p>Status: ${getStatusLabel(order.status)}</p>
          ${order.accepted_at ? `<p>Aceito: ${formatDate(order.accepted_at)}</p>` : ''}
          ${order.ready_at ? `<p>Pronto: ${formatDate(order.ready_at)}</p>` : ''}
          ${order.completed_at ? `<p>Finalizado: ${formatDate(order.completed_at)}</p>` : ''}
          <div class="separator">--------------------------------</div>
        </div>

        <!-- Status da Automação -->
        <div class="automation-info">
          <p>${automationStatusLabel}</p>
          <div class="separator">--------------------------------</div>
        </div>

        <!-- Cliente -->
        <div class="customer-info">
          <p><strong>CLIENTE:</strong></p>
          <p>${order.customer?.name || order.customer_name || 'Cliente não identificado'}</p>
          <p>${order.customer?.phone || ''}</p>
          <div class="separator">--------------------------------</div>
        </div>

        <!-- Endereço de Entrega -->
        <div class="delivery-info">
          <p><strong>ENDEREÇO DE ENTREGA:</strong></p>
          <p>${order.delivery_address}</p>
          ${order.delivery_bairro ? `<p>Bairro: ${order.delivery_bairro}</p>` : ''}
          ${order.distance_km ? `<p>Distância: ${order.distance_km} km</p>` : ''}
          <div class="separator">--------------------------------</div>
        </div>

        <!-- Itens do Pedido -->
        <div class="items">
          <p><strong>ITENS:</strong></p>
          ${order.product_items && order.product_items.length > 0 
            ? order.product_items.map((item: any) => `
              <div class="item">
                <div class="item-line">
                  <span class="item-name">${item.quantity}x ${item.name}</span>
                </div>
                ${item.observations ? `<div class="item-obs">Obs: ${item.observations}</div>` : ''}
                <div class="item-details">
                  <span>Preço unit.: ${formatCurrency(item.price)}</span>
                  <span class="item-total">Total: ${formatCurrency(item.total || item.price * item.quantity)}</span>
                </div>
              </div>
            `).join('')
            : '<p>Nenhum item especificado</p>'
          }
          <div class="separator">--------------------------------</div>
        </div>

        <!-- Observações -->
        ${order.notes ? `
          <div class="notes">
            <p><strong>OBSERVAÇÕES:</strong></p>
            <p>${order.notes}</p>
            <div class="separator">--------------------------------</div>
          </div>
        ` : ''}

        <!-- Total -->
        <div class="total">
          <div class="total-line">
            <span>Subtotal:</span>
            <span>${formatCurrency(order.price)}</span>
          </div>
          ${order.discount_applied > 0 ? `
            <div class="total-line discount">
              <span>Desconto:</span>
              <span>-${formatCurrency(order.discount_applied)}</span>
            </div>
          ` : ''}
          ${order.platform_fee > 0 ? `
            <div class="total-line">
              <span>Taxa de entrega:</span>
              <span>${formatCurrency(order.platform_fee)}</span>
            </div>
          ` : ''}
          <div class="total-line final-total">
            <span><strong>TOTAL:</strong></span>
            <span><strong>${formatCurrency(order.total_amount || order.price)}</strong></span>
          </div>
          <div class="separator">================================</div>
        </div>

        <!-- Método de Pagamento -->
        ${order.payment_method ? `
          <div class="payment">
            <p><strong>PAGAMENTO:</strong> ${formatPaymentMethod(order.payment_method)}</p>
            ${order.payment_status ? `<p>Status do pagamento: ${order.payment_status === 'paid' ? 'PAGO' : 'PENDENTE'}</p>` : ''}
            <div class="separator">--------------------------------</div>
          </div>
        ` : ''}

        <!-- Código de Segurança -->
        <div class="security-code">
          <p>🔒 CÓDIGO DE RETIRADA:</p>
          <p class="code">#${order.id.slice(-6)}</p>
          <p class="security-note">O motoboy solicitará este código</p>
        </div>

        <!-- Rodapé -->
        <div class="footer">
          <p>Obrigado pela preferência!</p>
          <p>Volte sempre!</p>
          <p class="footer-company">by BoraRangar</p>
        </div>
      </div>
    `;

    // Gerar múltiplas cópias
    const allCopies = Array(copies).fill(receiptContent).join('<div class="page-break"></div>');

    return `
      <div class="print-container">
        ${allCopies}
        <style>
          @media print {
            body * {
              visibility: hidden;
            }
            
            .print-container,
            .print-container * {
              visibility: visible;
            }
            
            .print-container {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
            
            .receipt {
              width: 80mm;
              font-family: 'Courier New', monospace;
              font-size: 12px;
              line-height: 1.2;
              color: black;
              background: white;
              margin: 0;
              padding: 10px;
            }

            .header {
              text-align: center;
              margin-bottom: 10px;
            }

            .commerce-name {
              font-size: 16px;
              font-weight: bold;
              margin: 0 0 5px 0;
              text-transform: uppercase;
            }

            .commerce-phone,
            .commerce-address {
              margin: 2px 0;
              font-size: 11px;
            }

            .separator {
              margin: 5px 0;
              font-size: 10px;
            }

            .order-info,
            .customer-info,
            .delivery-info,
            .automation-info,
            .items,
            .notes,
            .total,
            .payment,
            .security-code,
            .footer {
              margin-bottom: 8px;
            }

            .automation-info {
              text-align: center;
              font-weight: bold;
              padding: 3px;
              border: 1px dashed #000;
            }

            .order-info p,
            .customer-info p,
            .delivery-info p,
            .notes p,
            .payment p {
              margin: 2px 0;
            }

            .item {
              margin: 3px 0;
            }

            .item-line {
              display: flex;
              justify-content: space-between;
            }

            .item-details {
              display: flex;
              justify-content: space-between;
              font-size: 11px;
              margin-left: 10px;
            }

            .item-obs {
              font-size: 10px;
              margin-left: 15px;
              font-style: italic;
            }

            .total-line {
              display: flex;
              justify-content: space-between;
              margin: 2px 0;
            }

            .discount {
              color: #e8521a;
            }

            .final-total {
              font-size: 14px;
              margin-top: 5px;
            }

            .security-code {
              text-align: center;
              border: 1px dashed #000;
              padding: 5px;
              margin: 10px 0;
            }

            .code {
              font-size: 18px;
              font-weight: bold;
              margin: 5px 0;
            }

            .security-note {
              font-size: 9px;
            }

            .footer {
              text-align: center;
              margin-top: 10px;
              font-size: 11px;
            }

            .footer-company {
              font-size: 9px;
              color: #666;
            }

            .page-break {
              page-break-after: always;
            }
          }

          @media screen {
            .print-container {
              display: none;
            }
          }
        </style>
      </div>
    `;
  };

  const checkDeliveryAutomation = (commerce: any): boolean => {
    if (!commerce) return true;
    
    if (commerce.delivery_automation_enabled !== undefined) {
      return commerce.delivery_automation_enabled === true;
    }
    
    if (commerce.delivery_config) {
      const config = typeof commerce.delivery_config === 'string' 
        ? JSON.parse(commerce.delivery_config) 
        : commerce.delivery_config;
      
      if (config.motoboy_selection === 'automatic' || config.auto_request_motoboy === true) {
        return true;
      }
    }
    
    return false;
  };

  const formatPaymentMethod = (method: string): string => {
    if (!method) return 'Não informado';
    
    const methodMap: Record<string, string> = {
      'credit_card': 'Cartão de Crédito',
      'credit_card_machine': 'Cartão de Crédito (Maquininha)',
      'debit_card': 'Cartão de Débito',
      'debit_card_machine': 'Cartão de Débito (Maquininha)',
      'pix': 'PIX',
      'money': 'Dinheiro',
      'cash': 'Dinheiro',
      'online': 'Pagamento Online',
      'mercado_pago': 'Mercado Pago',
    };
    
    return methodMap[method.toLowerCase()] || method;
  };

  return {
    printOrder,
    printing
  };
}