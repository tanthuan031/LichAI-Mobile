import { Button, Card, Icon, ScreenContainer } from '@components';
import { useObject, useTheme, useToast, useTranslation } from '@hooks';
import walletService, { Wallet } from '@services/wallet';
import { subscriptionService } from '@services';
import { useAppStore } from '@stores/appStore';
import { PRIVACY_POLICY_URL, TERMS_OF_SERVICE_URL } from '@env';
import {
  ChevronRight,
  Wallet as WalletIcon,
  Sun,
  Moon,
  Smartphone,
  Plus,
  Crown,
  Sparkles,
} from 'lucide-react-native';
import type { SubscriptionPackage } from '@types';
import { fCurrency, fDateFormat } from '@config/format';
import React, { useCallback, useMemo } from 'react';
import {
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Image,
} from 'react-native';

import { createStyles } from './styles';
import { API_CONFIG } from '@config/api';
import {
  imageHCM,
  imageHN,
  imageDN,
  imageHP,
  imageBG1,
  imageBG2,
  BACKGROUND_PRESET_KEYS,
} from '@assets';

const PRIMARY_COLORS = [
  '#3B82F6', // Blue
  '#8B5CF6', // Purple
  '#EF4444', // Red
  '#12B5A4', // Teal
  '#654321', // Brown,
  '#D946EF', //Pink
];

const BACKGROUND_PRESETS = [
  imageHCM,
  imageHN,
  imageDN,
  imageHP,
  imageBG1,
  imageBG2,
];

interface IProps {
  navigation: any;
}

export default function SettingsScreen({ navigation }: IProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDarkMode = useAppStore(state => state.isDarkMode);
  const clearUser = useAppStore(state => state.clearUser);
  const toggleTheme = useAppStore(state => state.toggleTheme);
  const language = useAppStore(state => state.language);
  const setLanguage = useAppStore(state => state.setLanguage);

  const primaryColor = useAppStore(state => state.primaryColor);
  const setPrimaryColor = useAppStore(state => state.setPrimaryColor);
  const backgroundImage = useAppStore(state => state.backgroundImage);
  const setBackgroundImage = useAppStore(state => state.setBackgroundImage);
  const user = useAppStore(state => state.user);
  const currentTier = user?.subscription_tier || 'free';

  const styles = useMemo(() => createStyles(theme), [theme]);
  const { showSuccess } = useToast();

  const { data: packagesData } = useObject<SubscriptionPackage[]>({
    fetchData: () => subscriptionService.getPackages(),
    dataKey: 'packages',
  });

  const premiumPackage = useMemo(() => {
    // Ưu tiên platinum, nếu không có thì lấy gold
    if (!packagesData) return null;
    return (
      packagesData.find(pkg => pkg.tier === 'platinum') ||
      packagesData.find(pkg => pkg.tier === 'gold') ||
      null
    );
  }, [packagesData]);

  const shouldShowBanner = currentTier === 'free' && premiumPackage;

  const handleLogout = useCallback(() => {
    clearUser();
    showSuccess(t('auth.logout_success'));
  }, [clearUser, t, showSuccess]);

  return (
    <ScreenContainer scrollable={true} edges={['top']}>
      <View style={styles.content}>
        <Text style={styles.title}>{t('settings.title')}</Text>

        {/* Upgrade Banner */}
        {shouldShowBanner && (
          <TouchableOpacity
            style={styles.upgradeBanner}
            onPress={() => navigation.navigate('Subscription')}
            activeOpacity={0.9}
          >
            <View style={styles.upgradeBannerContent}>
              <View style={styles.upgradeBannerLeft}>
                <View style={styles.upgradeBannerIconContainer}>
                  <Icon
                    name={Sparkles}
                    size={24}
                    color={theme.colors.primary}
                  />
                </View>
                <View style={styles.upgradeBannerTextContainer}>
                  <Text style={styles.upgradeBannerTitle}>
                    {t('settings.upgrade_banner_title')}
                  </Text>
                  <Text style={styles.upgradeBannerDescription}>
                    {t('settings.upgrade_banner_description')}
                  </Text>
                </View>
              </View>
              <View style={styles.upgradeBannerRight}>
                <View style={styles.upgradeBannerPriceContainer}>
                  <Text style={styles.upgradeBannerPrice}>
                    {fCurrency(premiumPackage.price)}
                  </Text>
                  <Text style={styles.upgradeBannerPriceUnit}>
                    /{premiumPackage.duration_days} {t('common.days')}
                  </Text>
                </View>
                <Icon
                  name={ChevronRight}
                  size={20}
                  color={theme.colors.primary}
                />
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Tài khoản: Đăng nhập/Đăng ký (guest) hoặc Đăng xuất (user) */}
        {!user && (
          <Card variant="glass" style={styles.section}>
            <Text style={styles.accountHint}>{t('settings.account_hint')}</Text>
            <View style={styles.authButtonsRow}>
              <Button
                title={t('auth.login')}
                onPress={() => navigation.navigate('Login')}
                size="small"
                variant="outline"
                style={styles.authButton}
              />
              <Button
                title={t('auth.register')}
                onPress={() => navigation.navigate('Register')}
                size="small"
                style={styles.authButton}
              />
            </View>
          </Card>
        )}

        {/* GIAO DIỆN */}

        <Card variant="glass" style={styles.section}>
          <View style={styles.settingRow}>
            <View style={theme.flex.flexRow}>
              <Icon name={Moon} size={20} color={theme.colors.textSecondary} />
              <Text style={[styles.settingTitle, { marginLeft: 12 }]}>
                {t('settings.dark_mode')}
              </Text>
            </View>
          </View>

          <View style={styles.appearanceRow}>
            <TouchableOpacity
              style={[
                styles.appearanceItem,
                !isDarkMode && styles.appearanceItemActive,
              ]}
              onPress={() => isDarkMode && toggleTheme()}
            >
              <Icon
                name={Sun}
                size={18}
                color={
                  !isDarkMode ? theme.colors.white : theme.colors.textSecondary
                }
              />
              <Text
                style={[
                  styles.appearanceText,
                  !isDarkMode && styles.appearanceTextActive,
                ]}
              >
                {t('settings.light')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.appearanceItem,
                isDarkMode && styles.appearanceItemActive,
              ]}
              onPress={() => !isDarkMode && toggleTheme()}
            >
              <Icon
                name={Moon}
                size={18}
                color={
                  isDarkMode ? theme.colors.white : theme.colors.textSecondary
                }
              />
              <Text
                style={[
                  styles.appearanceText,
                  isDarkMode && styles.appearanceTextActive,
                ]}
              >
                {t('settings.dark')}
              </Text>
            </TouchableOpacity>

            {/* <TouchableOpacity style={styles.appearanceItem} disabled>
              <Icon
                name={Smartphone}
                size={18}
                color={theme.colors.textSecondary}
              />
              <Text style={styles.appearanceText}>Auto</Text>
            </TouchableOpacity> */}
          </View>

          {/* Main Color */}
          <View style={[styles.settingRow]}>
            <View style={theme.flex.flexRow}>
              <Icon
                name={WalletIcon}
                size={20}
                color={theme.colors.textSecondary}
              />
              <Text style={[styles.settingTitle, { marginLeft: 12 }]}>
                Màu chủ đạo
              </Text>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.colorPickerScroll}
          >
            {[...PRIMARY_COLORS].map(color => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorItem,
                  primaryColor === color && styles.colorItemActive,
                ]}
                onPress={() => setPrimaryColor(color)}
              >
                <View
                  style={[styles.colorItemInner, { backgroundColor: color }]}
                />
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={[styles.colorItem, styles.colorItemAdd]}>
              <Icon name={Plus} size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </ScrollView>

          {/* Background Image */}
          <View style={[styles.settingRow]}>
            <View style={theme.flex.flexRow}>
              <Icon name={Sun} size={20} color={theme.colors.textSecondary} />
              <Text style={[styles.settingTitle, { marginLeft: 12 }]}>
                Hình nền
              </Text>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.bgPickerScroll}
          >
            <TouchableOpacity
              style={[
                styles.bgItem,
                backgroundImage === null && styles.bgItemActive,
              ]}
              onPress={() => setBackgroundImage(null)}
            >
              <View
                style={[styles.bgItemAdd, { width: '100%', height: '100%' }]}
              >
                <Text
                  style={{ color: theme.colors.textSecondary, fontSize: 10 }}
                >
                  None
                </Text>
              </View>
            </TouchableOpacity>

            {BACKGROUND_PRESETS.map((img, index) => {
              const key = BACKGROUND_PRESET_KEYS[index];
              const isActive =
                backgroundImage === key ||
                backgroundImage === img; /* legacy: number from require() */
              return (
                <TouchableOpacity
                  key={key}
                  style={[styles.bgItem, isActive && styles.bgItemActive]}
                  onPress={() => setBackgroundImage(key)}
                >
                  <Image source={img} style={styles.bgImage} />
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity style={[styles.bgItem, styles.bgItemAdd]}>
              <Plus size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </ScrollView>
        </Card>

        {/* Quản lý gói */}

        {/* {user && (
          <Card variant="glass" style={styles.section}>
            <TouchableOpacity
              style={styles.settingRow}
              onPress={() => navigation.navigate('EditProfile')}
            >
              <Text style={styles.settingTitle}>
                {t('settings.edit_profile')}
              </Text>
              <Icon
                name={ChevronRight}
                size={20}
                color={theme.colors.textSecondary}
              />
            </TouchableOpacity>
          </Card>
        )} */}

        <Card variant="glass" style={styles.section}>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => navigation.navigate('Subscription')}
          >
            <Text style={styles.settingTitle}>
              {t('settings.subscription')}
            </Text>
            {user && user.subscription_tier && (
              <View style={{ marginTop: 4 }}>
                <Text style={styles.subscriptionInfo}>
                  {t('subscription.package_' + user.subscription_tier)}
                </Text>
                {user.subscription_expires_at && (
                  <Text style={styles.subscriptionExpiry}>
                    {t('subscription.expires_at')}:{' '}
                    {fDateFormat(user.subscription_expires_at, 'dd/MM/yyyy')}
                  </Text>
                )}
              </View>
            )}
            <Icon
              name={ChevronRight}
              size={20}
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>
        </Card>
        {/* Khác */}
        <Card variant="glass" style={styles.section}>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => Linking.openURL(TERMS_OF_SERVICE_URL)}
          >
            <Text style={styles.settingTitle}>{t('settings.guide')}</Text>
            <Icon
              name={ChevronRight}
              size={20}
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}
          >
            <Text style={styles.settingTitle}>
              {t('settings.contact_support')}
            </Text>
            <Icon
              name={ChevronRight}
              size={20}
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>
        </Card>

        {user && (
          <Card variant="glass" style={styles.section}>
            <View style={styles.logoutRow}>
              <Button
                onPress={handleLogout}
                title={t('auth.logout')}
                size="small"
                variant="outline"
                style={{ borderColor: theme.colors.error }}
                textStyle={{ color: theme.colors.error }}
              />
            </View>
          </Card>
        )}
      </View>
    </ScreenContainer>
  );
}
