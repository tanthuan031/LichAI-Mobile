import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { ScreenContainer, Card } from '@components';
import { useTheme, useTranslation, useListPagination, useObject } from '@hooks';
import { subscriptionService } from '@services';
import type { PaymentOrder, SubscriptionPackage } from '@types';
import { createStyles } from './styles';
import { fDateFormat } from '@config/format';

interface PaymentHistoryScreenProps {
  navigation: any;
}

export default function PaymentHistoryScreen({
  navigation,
}: PaymentHistoryScreenProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const {
    data: orders,
    refreshing,
    refresh,
    loadMore,
  } = useListPagination<PaymentOrder>({
    fetchData: params =>
      subscriptionService.getPaymentHistory({
        page: params.page,
        limit: params.limit,
      }),
    itemsKey: 'orders',
    limit: 10,
    autoLoad: true,
  });

  const { data: packagesData } = useObject<SubscriptionPackage[]>({
    fetchData: () => subscriptionService.getPackages(),
    dataKey: 'packages',
  });

  const packages = useMemo(() => packagesData || [], [packagesData]);
  const getStatusLabel = useCallback(
    (status: string) => {
      switch (status) {
        case 'pending':
          return t('subscription.status_pending');
        case 'processing':
          return t('subscription.status_processing');
        case 'approved':
          return t('subscription.status_approved');
        case 'rejected':
          return t('subscription.status_rejected');
        default:
          return status;
      }
    },
    [t],
  );

  const getStatusColor = useCallback(
    (status: string) => {
      switch (status) {
        case 'pending':
          return theme.colors.warning;
        case 'processing':
          return theme.colors.info;
        case 'approved':
          return theme.colors.success;
        case 'rejected':
          return theme.colors.error;
        default:
          return theme.colors.textSecondary;
      }
    },
    [theme],
  );

  const getTierLabel = useCallback(
    (tier: string) => {
      switch (tier) {
        case 'free':
          return t('subscription.package_free');
        case 'gold':
          return t('subscription.package_gold');
        case 'platinum':
          return t('subscription.package_platinum');
        default:
          return tier;
      }
    },
    [t],
  );

  const formatPrice = useCallback((price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  }, []);

  const handleOrderPress = useCallback(
    (order: PaymentOrder) => {
      if (order.status === 'pending') {
        // Tìm package tương ứng với package_tier
        const packageInfo = packages.find(
          pkg => pkg.tier === order.package_tier,
        );
        if (packageInfo) {
          navigation.navigate('Payment', {
            orderId: order._id,
            package: packageInfo,
          });
        }
      }
    },
    [packages, navigation],
  );

  const renderOrder = useCallback(
    ({ item }: { item: PaymentOrder }) => {
      const isPending = item.status === 'pending';

      return (
        <TouchableOpacity
          activeOpacity={isPending ? 0.7 : 1}
          onPress={() => isPending && handleOrderPress(item)}
          disabled={!isPending}
        >
          <Card variant="glass" style={styles.orderCard}>
            <View style={styles.orderHeader}>
              <Text style={styles.orderTier}>
                {getTierLabel(item.package_tier)}
              </Text>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(item.status) + '20' },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: getStatusColor(item.status) },
                  ]}
                >
                  {getStatusLabel(item.status)}
                </Text>
              </View>
            </View>

            <View style={styles.orderInfo}>
              <Text style={styles.orderAmount}>{formatPrice(item.amount)}</Text>
              <Text style={styles.orderDate}>
                {fDateFormat(item.createdAt, 'dd/MM/yyyy HH:mm')}
              </Text>
            </View>

            {item.admin_note && (
              <View style={styles.noteContainer}>
                <Text style={styles.noteLabel}>
                  {t('subscription.admin_note')}
                </Text>
                <Text style={styles.noteText}>{item.admin_note}</Text>
              </View>
            )}

            {item.processed_at && (
              <Text style={styles.processedDate}>
                {t('subscription.processed_at')}:{' '}
                {fDateFormat(item.processed_at, 'dd/MM/yyyy HH:mm')}
              </Text>
            )}
          </Card>
        </TouchableOpacity>
      );
    },
    [
      styles,
      getTierLabel,
      getStatusLabel,
      getStatusColor,
      formatPrice,
      t,
      handleOrderPress,
    ],
  );

  return (
    <ScreenContainer scrollable={false} edges={['top']} hasBottomTab>
      {orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t('subscription.no_orders')}</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrder}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          showsVerticalScrollIndicator={false}
        />
      )}
    </ScreenContainer>
  );
}
