import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator,
  Modal,
  Image,
  Alert,
  RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSubscription, Subscription } from '../../hooks/useSubscription';

interface PlanTabProps {
  onPaymentSuccess?: () => void;
}

export function PlanTab({ onPaymentSuccess }: PlanTabProps) {
  const {
    subscription,
    loading,
    error,
    isGeneratingPayment,
    generatePaymentQRCode,
    checkPaymentStatus,
    refetch,
  } = useSubscription();

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentQRCode, setPaymentQRCode] = useState<{ qrcode: string; copy_paste: string; transaction_id: string } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);

  // Verificar dias restantes
  const getDaysRemaining = (endDate: string): number => {
    const end = new Date(endDate);
    const today = new Date();
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Verificar se está perto do vencimento (1 dia)
  const isCloseToExpiration = (): boolean => {
    if (!subscription?.data_fim) return false;
    const daysRemaining = getDaysRemaining(subscription.data_fim);
    return daysRemaining <= 1 && subscription.status === 'ativa';
  };

  // Formatar data
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Formatar valor
  const formatPrice = (value: number) => {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  };

  // Realizar pagamento
  const handlePayment = async () => {
    if (!subscription) return;
    
    const qrData = await generatePaymentQRCode(subscription.id);
    if (qrData) {
      setPaymentQRCode(qrData);
      setShowPaymentModal(true);
      startPaymentCheck(qrData.transaction_id);
    } else {
      Alert.alert('Erro', 'Não foi possível gerar o QR Code para pagamento');
    }
  };

  // Verificar status do pagamento periodicamente
  const startPaymentCheck = (transactionId: string) => {
    let attempts = 0;
    const maxAttempts = 30; // 30 * 5s = 2.5 minutos
    
    const interval = setInterval(async () => {
      attempts++;
      const isPaid = await checkPaymentStatus(transactionId);
      
      if (isPaid) {
        clearInterval(interval);
        setCheckingPayment(false);
        setShowPaymentModal(false);
        setPaymentQRCode(null);
        Alert.alert('Sucesso!', 'Pagamento confirmado! Sua assinatura foi renovada.');
        onPaymentSuccess?.();
        refetch();
      } else if (attempts >= maxAttempts) {
        clearInterval(interval);
        setCheckingPayment(false);
        Alert.alert('Atenção', 'Aguardando confirmação do pagamento. Ele será processado em breve.');
      }
    }, 5000);
  };

  // Copiar código PIX
  const copyPixCode = () => {
    if (paymentQRCode?.copy_paste) {
      // Implementar copy to clipboard
      Alert.alert('Copiado!', 'Código PIX copiado para área de transferência');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B00" />
        <Text style={styles.loadingText}>Carregando informações...</Text>
      </View>
    );
  }

  if (!subscription) {
    return (
      <ScrollView 
        style={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.noPlanContainer}>
          <Ionicons name="sparkles-outline" size={80} color="#ccc" />
          <Text style={styles.noPlanTitle}>Nenhum plano ativo</Text>
          <Text style={styles.noPlanText}>
            Você ainda não possui um plano de assinatura.
            Acesse a loja para contratar um plano.
          </Text>
        </View>
      </ScrollView>
    );
  }

  const daysRemaining = subscription.data_fim ? getDaysRemaining(subscription.data_fim) : 0;
  const needPayment = isCloseToExpiration() || subscription.status === 'pendente';

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Status Card */}
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <Ionicons name="rocket" size={32} color="#FF6B00" />
          <Text style={styles.planName}>{subscription.plano?.nome || 'Plano Ativo'}</Text>
        </View>
        
        <View style={styles.statusBadge}>
          <Text style={[
            styles.statusText,
            subscription.status === 'ativa' && styles.statusActive,
            subscription.status === 'pendente' && styles.statusPending,
            subscription.status === 'expirada' && styles.statusExpired,
          ]}>
            {subscription.status === 'ativa' && '✓ ATIVO'}
            {subscription.status === 'pendente' && '⏳ AGUARDANDO PAGAMENTO'}
            {subscription.status === 'expirada' && '⚠ EXPIRADO'}
            {subscription.status === 'cancelada' && '✗ CANCELADO'}
          </Text>
        </View>
      </View>

      {/* Plan Details */}
      <View style={styles.detailsCard}>
        <Text style={styles.sectionTitle}>Detalhes do Plano</Text>
        
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={20} color="#666" />
          <Text style={styles.detailLabel}>Período:</Text>
          <Text style={styles.detailValue}>
            {subscription.tipo_cobranca === 'mensal' ? 'Mensal' : 'Anual'}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="cash-outline" size={20} color="#666" />
          <Text style={styles.detailLabel}>Valor:</Text>
          <Text style={styles.detailValue}>{formatPrice(subscription.valor)}</Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="today-outline" size={20} color="#666" />
          <Text style={styles.detailLabel}>Início:</Text>
          <Text style={styles.detailValue}>{formatDate(subscription.data_inicio)}</Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="flag-outline" size={20} color="#666" />
          <Text style={styles.detailLabel}>Vencimento:</Text>
          <Text style={[
            styles.detailValue,
            daysRemaining <= 3 && styles.warningText,
            daysRemaining <= 0 && styles.expiredText
          ]}>
            {formatDate(subscription.data_fim)}
            {daysRemaining > 0 && daysRemaining <= 7 && (
              <Text style={styles.daysRemaining}> ({daysRemaining} dias restantes)</Text>
            )}
            {daysRemaining <= 0 && (
              <Text style={styles.expiredLabel}> (Expirado)</Text>
            )}
          </Text>
        </View>
      </View>

      {/* Benefits */}
      {subscription.plano?.beneficios && subscription.plano.beneficios.length > 0 && (
        <View style={styles.benefitsCard}>
          <Text style={styles.sectionTitle}>Benefícios</Text>
          {subscription.plano.beneficios.map((beneficio, index) => (
            <View key={index} style={styles.benefitRow}>
              <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
              <Text style={styles.benefitText}>{beneficio}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Payment Button */}
      {needPayment && subscription.status !== 'cancelada' && (
        <View style={styles.paymentSection}>
          <View style={styles.warningBox}>
            <Ionicons name="alert-circle" size={24} color="#FF9800" />
            <Text style={styles.warningText}>
              {subscription.status === 'pendente' 
                ? 'Pagamento pendente. Realize o pagamento para ativar seu plano.'
                : 'Sua assinatura vence amanhã! Realize o pagamento para não perder os benefícios.'
              }
            </Text>
          </View>
          
          <TouchableOpacity 
            style={styles.paymentButton}
            onPress={handlePayment}
            disabled={isGeneratingPayment}
          >
            {isGeneratingPayment ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <>
                <Ionicons name="qr-code" size={24} color="#FFF" />
                <Text style={styles.paymentButtonText}>Realizar Pagamento</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Payment Modal */}
      <Modal
        visible={showPaymentModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPaymentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity 
              style={styles.modalClose}
              onPress={() => setShowPaymentModal(false)}
            >
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>

            <Text style={styles.modalTitle}>Pagamento via PIX</Text>
            <Text style={styles.modalSubtitle}>
              Escaneie o QR Code ou copie o código
            </Text>

            {paymentQRCode?.qrcode && (
              <View style={styles.qrcodeContainer}>
                <Image 
                  source={{ uri: `data:image/png;base64,${paymentQRCode.qrcode}` }}
                  style={styles.qrcode}
                  resizeMode="contain"
                />
              </View>
            )}

            <TouchableOpacity style={styles.copyButton} onPress={copyPixCode}>
              <Ionicons name="copy-outline" size={20} color="#FF6B00" />
              <Text style={styles.copyButtonText}>Copiar código PIX</Text>
            </TouchableOpacity>

            {checkingPayment && (
              <View style={styles.checkingContainer}>
                <ActivityIndicator size="small" color="#FF6B00" />
                <Text style={styles.checkingText}>
                  Aguardando confirmação do pagamento...
                </Text>
              </View>
            )}

            <Text style={styles.modalFooter}>
              Após o pagamento, sua assinatura será renovada automaticamente
            </Text>
          </View>
        </View>
      </Modal>

      {error && (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={20} color="#FF3B30" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  noPlanContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    paddingTop: 100,
  },
  noPlanTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
  },
  noPlanText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  statusCard: {
    backgroundColor: '#FFF',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  planName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusActive: {
    color: '#4CAF50',
  },
  statusPending: {
    color: '#FF9800',
  },
  statusExpired: {
    color: '#F44336',
  },
  detailsCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    width: 90,
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    flex: 1,
  },
  daysRemaining: {
    fontSize: 12,
    color: '#FF9800',
    fontWeight: 'normal',
  },
  warningText: {
    color: '#FF9800',
  },
  expiredText: {
    color: '#F44336',
  },
  expiredLabel: {
    fontSize: 12,
    color: '#F44336',
    fontWeight: 'normal',
  },
  benefitsCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  benefitText: {
    fontSize: 14,
    color: '#555',
    marginLeft: 8,
  },
  paymentSection: {
    marginHorizontal: 16,
    marginBottom: 30,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  paymentButton: {
    backgroundColor: '#FF6B00',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    gap: 8,
  },
  paymentButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    width: '85%',
    maxWidth: 400,
    alignItems: 'center',
  },
  modalClose: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
  },
  qrcodeContainer: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  qrcode: {
    width: 200,
    height: 200,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: '#FF6B00',
    borderRadius: 8,
    marginBottom: 16,
  },
  copyButtonText: {
    color: '#FF6B00',
    fontSize: 14,
    fontWeight: '500',
  },
  checkingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  checkingText: {
    fontSize: 12,
    color: '#666',
  },
  modalFooter: {
    fontSize: 12,
    color: '#888',
    textAlign: 'center',
    marginTop: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    padding: 12,
    margin: 16,
    borderRadius: 8,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: '#F44336',
  },
});