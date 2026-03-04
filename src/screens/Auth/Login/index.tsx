import { Button, FormInput, Icon, ScreenContainer } from '@components';
import {
  useFormValidation,
  useLoading,
  useTheme,
  useToast,
  useTranslation,
} from '@hooks';
import { authService } from '@services';
import { useAppStore } from '@stores/appStore';
import type { LoginRequest } from '@types';
import { Lock, User } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { validationSchema } from './validation';
import { createStyles } from './styles';

interface LoginScreenProps {
  navigation: any;
}

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { showLoading, hideLoading } = useLoading();
  const { showError } = useToast();
  const setUser = useAppStore((state: any) => state.setUser);

  const { t } = useTranslation();

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useFormValidation<LoginRequest>({
    defaultValues: {
      phone: '',
      password: '',
    },
    mode: 'onBlur',
    resolver: validationSchema,
  });

  const onSubmit = async (data: LoginRequest) => {
    showLoading(t('auth.logging_in'));
    try {
      const response = await authService.login(data);
      const responseData = response.data as any;

      let user, token;

      if (responseData?.data) {
        user = responseData.data.user;
        token = responseData.data.token;
      } else if (responseData?.user && responseData?.token) {
        user = responseData.user;
        token = responseData.token;
      }

      if (!user || !token) {
        showError(t('auth.login_failed'));
        return;
      }

      setUser({
        _id: user?._id,
        phone: user?.phone,
        full_name: user?.full_name || '',
        email: user?.email || '',
        avatar: user?.avatar || '',
        role: user?.role,
        token,
        rating_score: user?.rating_score,
        bank_account: user?.bank_account,
        isActive: user?.isActive,
        createdAt: user?.createdAt,
        updatedAt: user?.updatedAt,
      });
      navigation.goBack();
    } catch (error: any) {
      showError(error.message || t('auth.login_failed'));
    } finally {
      hideLoading();
    }
  };

  return (
    <ScreenContainer
      scrollable={true}
      edges={['top', 'bottom']}
      contentStyle={styles.content}
      keyboardAware={true}
      containerStyle={styles.container}
    >
      <View style={styles.header}>
        <View style={styles.logoTextContainer}>
          <Text style={styles.logoTextPrimary}>Lịch</Text>
          <Text style={styles.logoTextSecondary}>AI</Text>
        </View>
        <Text style={styles.title}>{t('auth.login_title')}</Text>
        <Text style={styles.subtitle}>{t('auth.login_subtitle')}</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.form}>
          <FormInput<LoginRequest>
            name="phone"
            control={control}
            errors={errors}
            label={t('input.phone')}
            placeholder={t('input.enter_phone')}
            keyboardType="phone-pad"
            autoCapitalize="none"
            leftIcon={
              <Icon name={User} size={20} color={theme.colors.textTertiary} />
            }
          />

          <FormInput<LoginRequest>
            name="password"
            control={control}
            errors={errors}
            label={t('input.password')}
            placeholder={t('input.enter_password')}
            secureTextEntry
            showPasswordToggle
            leftIcon={
              <Icon name={Lock} size={20} color={theme.colors.textTertiary} />
            }
          />

          <TouchableOpacity
            style={styles.forgotPassword}
            onPress={() => {
              /* Add navigation to forgot password */
            }}
          >
            <Text style={styles.forgotPasswordText}>
              {t('auth.forgot_password')}
            </Text>
          </TouchableOpacity>

          <Button
            title={t('auth.login')}
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting}
            style={styles.button}
            fullWidth
          />
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>{t('auth.no_account')}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.footerLink}>{t('auth.register')}</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}
