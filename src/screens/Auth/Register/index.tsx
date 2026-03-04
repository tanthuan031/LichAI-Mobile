import { Button, FormInput } from '@components';
import ScreenContainer from '@components/ScreenContainer';
import {
  useFormValidation,
  useLoading,
  useTheme,
  useToast,
  useTranslation,
} from '@hooks';
import { authService } from '@services';
import { useAppStore } from '@stores/appStore';
import type { RegisterRequest } from '@types';
import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { registerValidationSchema } from './validation';
import { createStyles } from './styles';

interface RegisterScreenProps {
  navigation: any;
}

export default function RegisterScreen({ navigation }: RegisterScreenProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { showLoading, hideLoading } = useLoading();
  const { showSuccess, showError } = useToast();
  const setUser = useAppStore((state: any) => state.setUser);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useFormValidation<RegisterRequest>({
    defaultValues: {
      phone: '',
      password: '',
      confirmPassword: '',
      full_name: '',
      email: '',
    },
    mode: 'onBlur',
    resolver: () => registerValidationSchema(t),
  });
  console.log('=== ERRORS ===', errors);
  const onSubmit = async (data: RegisterRequest) => {
    showLoading(t('auth.registering'));
    try {
      const { ...registerData } = data;
      const response = await authService.register(registerData);
      if (response.data) {
        const { user, token } = response.data;
        showSuccess(t('auth.register_success'));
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
      }
    } catch (error: any) {
      showError(error.message || t('auth.register_failed'));
    } finally {
      hideLoading();
    }
  };

  return (
    <ScreenContainer edges={['top', 'bottom']} keyboardAware={true}>
      <Text style={styles.title}>{t('auth.register_title')}</Text>
      <Text style={styles.subtitle}>{t('auth.register_subtitle')}</Text>

      <View style={styles.form}>
        <FormInput<RegisterRequest>
          name="full_name"
          control={control}
          errors={errors}
          label={t('input.full_name')}
          placeholder={t('input.enter_full_name')}
        />

        <FormInput<RegisterRequest>
          name="email"
          control={control}
          errors={errors}
          label={t('input.email')}
          placeholder={t('input.enter_email')}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <FormInput<RegisterRequest>
          name="phone"
          control={control}
          errors={errors}
          label={t('input.phone')}
          placeholder={t('input.enter_phone')}
          keyboardType="phone-pad"
          autoCapitalize="none"
        />

        <FormInput<RegisterRequest>
          name="password"
          control={control}
          errors={errors}
          label={t('input.password')}
          placeholder={t('input.enter_password')}
          secureTextEntry
          showPasswordToggle
        />

        <FormInput<RegisterRequest>
          name="confirmPassword"
          control={control}
          errors={errors}
          label={t('input.confirm_password')}
          placeholder={t('input.enter_confirm_password')}
          secureTextEntry
          showPasswordToggle
        />

        <Button
          title={t('auth.register')}
          onPress={handleSubmit(onSubmit)}
          loading={isSubmitting}
          style={styles.button}
          fullWidth
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>{t('auth.have_account')}</Text>
        <Text
          style={styles.footerLink}
          onPress={() => navigation.navigate('Login')}
        >
          {t('auth.login')}
        </Text>
      </View>
    </ScreenContainer>
  );
}
