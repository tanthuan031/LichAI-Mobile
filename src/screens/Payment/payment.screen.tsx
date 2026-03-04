import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Clipboard,
  Alert,
} from 'react-native';
import { ScreenContainer, Card, Button, Icon } from '@components';
import {
  useTheme,
  useTranslation,
  useLoading,
  useToast,
  useObject,
} from '@hooks';
import { subscriptionService } from '@services';
import type { SubscriptionPackage, AdminBankAccount } from '@types';
import { Copy, CheckCircle } from 'lucide-react-native';
import { createStyles } from './styles';
// import QRCode from 'react-native-qrcode-svg'; // TODO: Install package if needed

interface PaymentScreenProps {
  navigation: any;
  route: {
    params: {
      orderId: string;
      package: SubscriptionPackage;
    };
  };
}

export default function PaymentScreen({
  navigation,
  route,
}: PaymentScreenProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { showLoading, hideLoading } = useLoading();
  const { showSuccess, showError } = useToast();

  const { orderId, package: pkg } = route.params;
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const { data: bankAccount, loading: loadingBankAccount } =
    useObject<AdminBankAccount>({
      fetchData: () => subscriptionService.getAdminBankAccount(),
    });

  const handleCopy = useCallback(
    (text: string, field: string) => {
      Clipboard.setString(text);
      setCopiedField(field);
      showSuccess(t('subscription.copy_success'));
      setTimeout(() => setCopiedField(null), 2000);
    },
    [showSuccess, t],
  );

  const handleConfirmTransfer = useCallback(async () => {
    if (!orderId || orderId === 'undefined') {
      showError(
        t('subscription.invalid_order') ||
          'Invalid order. Please go back and try again.',
      );
      return;
    }
    Alert.alert(
      t('subscription.confirm_transfer'),
      t('subscription.confirm_transfer_message'),
      [
        {
          text: t('common.cancel'),
          style: 'cancel',
        },
        {
          text: t('subscription.confirm'),
          onPress: async () => {
            try {
              showLoading(t('common.loading'));
              await subscriptionService.confirmPayment(orderId, {});
              showSuccess(t('subscription.order_confirmed'));
              navigation.goBack();
              // Refresh payment history if on that screen
            } catch (error: any) {
              showError(error.message || 'Failed to confirm payment');
            } finally {
              hideLoading();
            }
          },
        },
      ],
    );
  }, [
    orderId,
    showLoading,
    hideLoading,
    showSuccess,
    showError,
    t,
    navigation,
  ]);

  const formatPrice = useCallback((price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  }, []);

  // Tạo nội dung chuyển khoản với mã đơn hàng để đối soát
  const transferContent = useMemo(() => {
    return `Thanh toan don hang ${orderId}`;
  }, [orderId]);

  // Tạo nội dung QR code: số tiền + số tài khoản + nội dung
  const qrContent = useMemo(() => {
    if (!bankAccount) return '';
    return `${pkg.price}|${bankAccount.account_number}|${transferContent}`;
  }, [bankAccount, pkg, transferContent]);

  return (
    <ScreenContainer scrollable={true} edges={['top']}>
      <Text style={styles.title}>{t('subscription.payment_title')}</Text>

      {/* Order Info */}
      <Card variant="glass" style={styles.section}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('subscription.order_id')}</Text>
          <Text style={styles.infoValue}>{orderId}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('subscription.package_name')}</Text>
          <Text style={styles.infoValue}>{pkg.name}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('subscription.amount')}</Text>
          <Text style={[styles.infoValue, styles.amountValue]}>
            {formatPrice(pkg.price)}
          </Text>
        </View>
      </Card>

      {/* Bank Info */}
      {bankAccount && (
        <Card variant="glass" style={styles.section}>
          <Text style={styles.sectionTitle}>{t('subscription.bank_info')}</Text>

          <View style={styles.bankInfoRow}>
            <Text style={styles.bankLabel}>{t('subscription.bank_name')}</Text>
            <View style={styles.bankValueContainer}>
              <Text style={styles.bankValue}>{bankAccount.bank_name}</Text>
              <TouchableOpacity
                onPress={() => handleCopy(bankAccount.bank_name, 'bank_name')}
                style={styles.copyButton}
              >
                <Icon
                  name={copiedField === 'bank_name' ? CheckCircle : Copy}
                  size={18}
                  color={
                    copiedField === 'bank_name'
                      ? theme.colors.success
                      : theme.colors.primary
                  }
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.bankInfoRow}>
            <Text style={styles.bankLabel}>
              {t('subscription.account_number')}
            </Text>
            <View style={styles.bankValueContainer}>
              <Text style={styles.bankValue}>{bankAccount.account_number}</Text>
              <TouchableOpacity
                onPress={() =>
                  handleCopy(bankAccount.account_number, 'account_number')
                }
                style={styles.copyButton}
              >
                <Icon
                  name={copiedField === 'account_number' ? CheckCircle : Copy}
                  size={18}
                  color={
                    copiedField === 'account_number'
                      ? theme.colors.success
                      : theme.colors.primary
                  }
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.bankInfoRow}>
            <Text style={styles.bankLabel}>
              {t('subscription.account_holder')}
            </Text>
            <View style={styles.bankValueContainer}>
              <Text style={styles.bankValue}>{bankAccount.account_holder}</Text>
              <TouchableOpacity
                onPress={() =>
                  handleCopy(bankAccount.account_holder, 'account_holder')
                }
                style={styles.copyButton}
              >
                <Icon
                  name={copiedField === 'account_holder' ? CheckCircle : Copy}
                  size={18}
                  color={
                    copiedField === 'account_holder'
                      ? theme.colors.success
                      : theme.colors.primary
                  }
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.bankInfoRow}>
            <Text style={styles.bankLabel}>
              {t('subscription.transfer_content')}
            </Text>
            <View style={styles.bankValueContainer}>
              <Text style={styles.bankValue}>{transferContent}</Text>
              <TouchableOpacity
                onPress={() => handleCopy(transferContent, 'transfer_content')}
                style={styles.copyButton}
              >
                <Icon
                  name={copiedField === 'transfer_content' ? CheckCircle : Copy}
                  size={18}
                  color={
                    copiedField === 'transfer_content'
                      ? theme.colors.success
                      : theme.colors.primary
                  }
                />
              </TouchableOpacity>
            </View>
          </View>
        </Card>
      )}

      {/* QR Code - TODO: Install react-native-qrcode-svg if needed */}
      {/* {bankAccount && qrContent && (
          <Card variant="glass" style={styles.section}>
            <Text style={styles.sectionTitle}>{t('subscription.qr_code')}</Text>
            <View style={styles.qrContainer}>
              <QRCode
                value={qrContent}
                size={200}
                color={theme.colors.textPrimary}
                backgroundColor={theme.colors.background}
              />
            </View>
          </Card>
        )} */}

      {/* Confirm Button */}
      <View style={styles.actionContainer}>
        <Button
          title={t('subscription.confirm_transfer')}
          onPress={handleConfirmTransfer}
          fullWidth
        />
      </View>
    </ScreenContainer>
  );
}
