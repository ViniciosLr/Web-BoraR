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
      printElement.innerHTML = generatePrintHTML(order, commerce, copies);
      
      // Adicionar ao DOM temporariamente
      document.body.appendChild(printElement);

      // Aguardar um momento para o DOM ser atualizado
      await new Promise(resolve => setTimeout(resolve, 100));

      // Imprimir
      window.print();

      // Remover elemento temporário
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
          <div class="separator">--------------------------------</div>
        </div>

        <!-- Cliente -->
        <div class="customer-info">
          <p><strong>CLIENTE:</strong></p>
          <p>${order.customer?.name || 'Cliente não identificado'}</p>
          <p>${order.customer?.phone || ''}</p>
          <div class="separator">--------------------------------</div>
        </div>

        <!-- Endereço de Entrega -->
        <div class="delivery-info">
          <p><strong>ENDEREÇO DE ENTREGA:</strong></p>
          <p>${order.delivery_address}</p>
          <div class="separator">--------------------------------</div>
        </div>

        <!-- Itens do Pedido -->
        <div class="items">
          <p><strong>ITENS:</strong></p>
          ${order.product_items && order.product_items.length > 0 
            ? order.product_items.map((item: any) => `
              <div class="item">
                <div class="item-line">
                  <span class="item-name">${item.name}</span>
                </div>
                <div class="item-details">
                  <span>${item.quantity}x ${formatCurrency(item.price)}</span>
                  <span class="item-total">${formatCurrency(item.total)}</span>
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
            <p><strong>PAGAMENTO:</strong> ${order.payment_method}</p>
            <div class="separator">--------------------------------</div>
          </div>
        ` : ''}

        <!-- Rodapé -->
        <div class="footer">
          <p>Obrigado pela preferência!</p>
          <p>Volte sempre!</p>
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
            .items,
            .notes,
            .total,
            .payment,
            .footer {
              margin-bottom: 8px;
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

            .total-line {
              display: flex;
              justify-content: space-between;
              margin: 2px 0;
            }

            .final-total {
              font-size: 14px;
              margin-top: 5px;
            }

            .footer {
              text-align: center;
              margin-top: 10px;
              font-size: 11px;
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

  return {
    printOrder,
    printing
  };
}