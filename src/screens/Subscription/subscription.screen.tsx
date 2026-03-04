import React, { useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { ScreenContainer, Card, Button, Icon } from '@components';
import {
  useTheme,
  useTranslation,
  useLoading,
  useToast,
  useObject,
} from '@hooks';
import { useAppStore } from '@stores/appStore';
import { subscriptionService } from '@services';
import type { SubscriptionPackage } from '@types';
import { Crown, Check } from 'lucide-react-native';
import { createStyles } from './styles';
import { fCurrency, fDateFormat } from '@config/format';

interface SubscriptionScreenProps {
  navigation: any;
}

export default function SubscriptionScreen({
  navigation,
}: SubscriptionScreenProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const user = useAppStore(state => state.user);
  const { showLoading, hideLoading } = useLoading();
  const { showSuccess, showError } = useToast();

  const [selectedPackage, setSelectedPackage] =
    React.useState<SubscriptionPackage | null>(null);

  const currentTier = user?.subscription_tier || 'free';

  const { data: packagesData, loading } = useObject<SubscriptionPackage[]>({
    fetchData: () => subscriptionService.getPackages(),
    dataKey: 'packages',
  });

  const packages = packagesData || [];

  const handleSelectPackage = useCallback(
    (pkg: SubscriptionPackage) => {
      if (!user) {
        Alert.alert(
          t('subscription.login_required'),
          t('subscription.login_required_message'),
          [
            {
              text: t('common.cancel'),
              style: 'cancel',
            },
            {
              text: t('auth.login'),
              onPress: () => {
                navigation.navigate('Login', {
                  returnTo: 'Subscription',
                });
              },
            },
            {
              text: t('auth.register'),
              onPress: () => {
                navigation.navigate('Register', {
                  returnTo: 'Subscription',
                });
              },
            },
          ],
        );
        return;
      }

      setSelectedPackage(pkg);
    },
    [user, t, navigation],
  );

  const handlePurchase = useCallback(async () => {
    if (!selectedPackage || !user) return;

    Alert.alert(
      t('subscription.confirm_purchase'),
      t('subscription.confirm_purchase_message', {
        packageName: selectedPackage.name,
        price: fCurrency(selectedPackage.price),
        duration: selectedPackage.duration_days,
      }),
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
              const response = await subscriptionService.createPaymentOrder({
                package_tier: selectedPackage.tier,
                amount: selectedPackage.price,
              });

              const order = response.data?.payment_order;
              const orderId = order?.id ?? order?._id;
              if (order && orderId) {
                showSuccess(t('subscription.order_created'));
                navigation.navigate('Payment', {
                  orderId: String(orderId),
                  package: selectedPackage,
                });
              } else {
                showError(
                  t('subscription.order_created_failed') ||
                    'Failed to get order ID',
                );
              }
            } catch (error: any) {
              showError(error.message || 'Failed to create payment order');
            } finally {
              hideLoading();
            }
          },
        },
      ],
    );
  }, [
    selectedPackage,
    user,
    showLoading,
    hideLoading,
    showSuccess,
    showError,
    t,
    navigation,
  ]);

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

  // Tính số ngày còn lại
  const getDaysRemaining = useCallback((expiresAt: string) => {
    const expiryDate = new Date(expiresAt);
    const now = new Date();
    const diffTime = expiryDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }, []);

  const daysRemaining = useMemo(() => {
    if (!user?.subscription_expires_at) return null;
    return getDaysRemaining(user.subscription_expires_at);
  }, [user?.subscription_expires_at, getDaysRemaining]);

  return (
    <ScreenContainer scrollable={true}>
      <Text style={styles.title}>{t('subscription.select_package')}</Text>

      {user && (
        <Card variant="glass" style={styles.currentPackageCard}>
          <Text style={styles.currentPackageLabel}>
            {t('subscription.current_package')}
          </Text>
          <Text style={styles.currentPackageValue}>
            {getTierLabel(currentTier)}
          </Text>
          {user.subscription_expires_at && (
            <View style={styles.expiryContainer}>
              <View style={styles.expiryInfo}>
                <Text style={styles.expiryLabel}>
                  {t('subscription.expires_at')}:
                </Text>
                <Text style={styles.expiryDate}>
                  {fDateFormat(
                    user.subscription_expires_at,
                    'dd/MM/yyyy HH:mm',
                  )}
                </Text>
              </View>
              {daysRemaining !== null && daysRemaining > 0 && (
                <View style={styles.daysRemainingContainer}>
                  <Text
                    style={[
                      styles.daysRemainingText,
                      daysRemaining <= 7 && styles.daysRemainingWarning,
                    ]}
                  >
                    {daysRemaining} {t('subscription.days_remaining')}
                  </Text>
                </View>
              )}
              {daysRemaining !== null && daysRemaining <= 0 && (
                <View style={styles.daysRemainingContainer}>
                  <Text style={styles.daysRemainingExpired}>
                    {t('subscription.expired')}
                  </Text>
                </View>
              )}
            </View>
          )}
        </Card>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>{t('common.loading')}</Text>
        </View>
      ) : (
        <View style={styles.packagesList}>
          {packages.map(pkg => {
            const isSelected = selectedPackage?._id === pkg._id;
            const isCurrent = currentTier === pkg.tier;

            const cardStyle = {
              ...styles.packageCard,
              ...(isSelected ? styles.packageCardSelected : {}),
              ...(isCurrent ? styles.packageCardCurrent : {}),
            };

            return (
              <Card key={pkg._id} variant="glass" style={cardStyle}>
                <TouchableOpacity
                  onPress={() => handleSelectPackage(pkg)}
                  activeOpacity={0.8}
                >
                  <View style={styles.packageHeader}>
                    <View style={styles.packageHeaderLeft}>
                      <Icon
                        name={Crown}
                        size={24}
                        color={
                          isSelected || isCurrent
                            ? theme.colors.primary
                            : theme.colors.textPrimary
                        }
                      />
                      <View style={styles.packageTitleContainer}>
                        {isCurrent && (
                          <Text style={styles.currentBadge}>
                            {t('subscription.selected')}
                          </Text>
                        )}
                        <Text style={styles.packageName}>{pkg.name}</Text>
                      </View>
                    </View>
                    {isSelected && !isCurrent && (
                      <Icon
                        name={Check}
                        size={20}
                        color={theme.colors.primary}
                      />
                    )}
                  </View>

                  <View style={styles.packagePrice}>
                    <Text style={styles.priceLabel}>
                      {t('subscription.price')}
                    </Text>
                    <Text style={styles.priceValue}>
                      {fCurrency(pkg.price)}
                    </Text>
                  </View>

                  <View style={styles.packageDuration}>
                    <Text style={styles.durationLabel}>
                      {t('subscription.duration')}
                    </Text>
                    <Text style={styles.durationValue}>
                      {pkg.duration_days} {t('subscription.days')}
                    </Text>
                  </View>

                  {pkg.description && (
                    <Text style={styles.packageDescription}>
                      {pkg.description}
                    </Text>
                  )}

                  {pkg.features && pkg.features.length > 0 && (
                    <View style={styles.featuresContainer}>
                      <Text style={styles.featuresLabel}>
                        {t('subscription.features')}
                      </Text>
                      {pkg.features.map((feature, idx) => (
                        <View key={idx} style={styles.featureItem}>
                          <Text style={styles.featureBullet}>•</Text>
                          <Text style={styles.featureText}>{feature}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </TouchableOpacity>
              </Card>
            );
          })}
        </View>
      )}

      {selectedPackage && selectedPackage.tier !== currentTier && (
        <View style={styles.actionContainer}>
          <Button
            title={t('subscription.payment')}
            onPress={handlePurchase}
            fullWidth
          />
        </View>
      )}

      {user && (
        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => navigation.navigate('PaymentHistory')}
        >
          <Text style={styles.historyButtonText}>
            {t('subscription.payment_history')}
          </Text>
        </TouchableOpacity>
      )}
    </ScreenContainer>
  );
}
