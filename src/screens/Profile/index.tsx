import React, { useMemo, useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  TextInput,
  ScrollView,
} from 'react-native';
import { Button } from '@components';
import { useTheme, useTranslation, useObject, useToast } from '@hooks';
import { userService, authService } from '@services';
import { useAppStore } from '@stores/appStore';
import type { User } from '@types';
import ScreenContainer from '@components/ScreenContainer';
import { ChevronLeft, Save, LogOut } from 'lucide-react-native';
import { createStyles } from './styles';

interface ProfileScreenProps {
  navigation: any;
}

export default function ProfileScreen({ navigation }: ProfileScreenProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { showSuccess, showError } = useToast();
  const user = useAppStore((state: any) => state.user);
  const clearUser = useAppStore((state: any) => state.clearUser);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
  });

  const { data: userData } = useObject<User>({
    fetchData: () => userService.getMe(),
    dataKey: 'user',
    autoLoad: !!user,
  });

  React.useEffect(() => {
    if (userData) {
      setFormData({
        fullName: userData?.full_name || (userData as any)?.name || '',
        phone: userData?.phone || '',
        email: (userData as any)?.email || '',
      });
    }
  }, [userData]);

  const handleSaveProfile = useCallback(async () => {
    if (!formData.fullName.trim()) {
      showError('Vui lòng nhập tên đầy đủ');
      return;
    }
    if (!formData.phone.trim()) {
      showError('Vui lòng nhập số điện thoại');
      return;
    }

    setIsLoading(true);
    try {
      await userService.updateProfile({
        full_name: formData.fullName,
        phone: formData.phone,
        email: formData.email,
      });
      showSuccess('Cập nhật hồ sơ thành công');
    } catch (error: any) {
      showError(error.message || 'Cập nhật hồ sơ thất bại');
    } finally {
      setIsLoading(false);
    }
  }, [formData, showSuccess, showError]);

  const handleLogout = useCallback(() => {
    Alert.alert(t('auth.logout'), t('profile.logout_confirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('auth.logout'),
        style: 'destructive',
        onPress: async () => {
          try {
            await authService.logout();
          } catch (error) {
            // Ignore logout errors
          }
          clearUser();
          navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          });
        },
      },
    ]);
  }, [clearUser, navigation, t]);

  if (!user) {
    return (
      <ScreenContainer scrollable={false}>
        <View style={styles.container}>
          <Text>{t('auth.login')}</Text>
        </View>
      </ScreenContainer>
    );
  }

  const effectiveUser: User | null = userData || user || null;
  const displayName =
    effectiveUser?.full_name ||
    (effectiveUser as any)?.name ||
    effectiveUser?.phone ||
    '';
  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <ScreenContainer
      scrollable={true}
      edges={['top', 'bottom']}
      hasBottomTab={false}
      fixedBottom={
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.saveButton, isLoading && styles.saveButtonDisabled]}
            onPress={handleSaveProfile}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            <Save size={20} color={theme.colors.white} />
            <Text style={styles.saveButtonText}>
              {isLoading ? 'Đang lưu...' : 'Lưu thay đổi'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            <LogOut size={20} color={theme.colors.danger} />
            <Text style={styles.logoutButtonText}>Đăng xuất</Text>
          </TouchableOpacity>
        </View>
      }
    >
      {/* Avatar Section */}
      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          {effectiveUser?.avatar ? (
            <Text>Avatar</Text>
          ) : (
            <Text style={styles.avatarText}>{initials}</Text>
          )}
        </View>
        <Text style={styles.name}>{formData.fullName}</Text>
      </View>

      {/* Form Section */}
      <View style={styles.formSection}>
        {/* Full Name */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Tên đầy đủ</Text>
          <TextInput
            style={styles.input}
            placeholder="Nhập tên của bạn"
            placeholderTextColor={theme.colors.textTertiary}
            value={formData.fullName}
            onChangeText={text => setFormData({ ...formData, fullName: text })}
            editable={!isLoading}
          />
        </View>

        {/* Phone */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Số điện thoại</Text>
          <TextInput
            style={styles.input}
            placeholder="Nhập số điện thoại"
            placeholderTextColor={theme.colors.textTertiary}
            value={formData.phone}
            onChangeText={text => setFormData({ ...formData, phone: text })}
            keyboardType="phone-pad"
            editable={!isLoading}
          />
        </View>

        {/* Email */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Nhập email của bạn"
            placeholderTextColor={theme.colors.textTertiary}
            value={formData.email}
            onChangeText={text => setFormData({ ...formData, email: text })}
            keyboardType="email-address"
            editable={!isLoading}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}
