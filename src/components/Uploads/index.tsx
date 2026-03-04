import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Camera, UploadCloud } from 'lucide-react-native';

import { Input } from '@components';
import { useTheme, useTranslation, useLoading, useToast } from '@hooks';
import { uploadService } from '@services';

export type UploadVariant = 'icon' | 'input';

export interface UploadResult {
  url: string;
  filename?: string;
  isPublic?: boolean;
}

export interface UploadProps {
  label?: string;
  value?: string; // image URL
  onChange?: (result: UploadResult | null) => void;
  error?: string;
  helperText?: string;
  variant?: UploadVariant;
  isPublic?: boolean; // true = public, false = private
  disabled?: boolean;
}

/**
 * Upload Component
 * Reusable upload UI with 2 variants:
 * - icon: ô vuông với icon + text
 * - input: giống TextInput dài, cùng layout
 */
export const Upload: React.FC<UploadProps> = ({
  label,
  value,
  onChange,
  error,
  helperText,
  variant = 'input',
  isPublic = false, // Default to private
  disabled = false,
}) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { showLoading, hideLoading } = useLoading();
  const { showError, showSuccess } = useToast();
  const [uploading, setUploading] = useState(false);

  const styles = useMemo(() => createStyles(theme), [theme]);

  const pickImage = useCallback(
    async (fromCamera: boolean) => {
      if (disabled || uploading) return;

      try {
        setUploading(true);
        showLoading(t('upload.uploading'));

        // Lazy import để tránh lỗi nếu chưa cài image-picker
        const {
          launchCamera,
          launchImageLibrary,
        } = require('react-native-image-picker');

        const pickerFn = fromCamera ? launchCamera : launchImageLibrary;

        const result = await new Promise<any>(resolve => {
          pickerFn(
            {
              mediaType: 'photo',
              quality: 0.8,
            },
            (response: any) => resolve(response),
          );
        });

        if (result?.didCancel) {
          setUploading(false);
          hideLoading();
          return;
        }

        const asset = result?.assets?.[0];
        if (!asset?.uri) {
          throw new Error(t('upload.cannot_read_image'));
        }

        const uri: string = asset.uri;
        const name: string = asset.fileName || `upload-${Date.now()}.jpg`;
        const type: string = asset.type || 'image/jpeg';

        // Upload using service
        const response = await uploadService.uploadImage(
          { uri, name, type },
          isPublic,
        );

        const data = response.data;
        if (!data?.url) {
          throw new Error(t('upload.no_url_returned'));
        }

        onChange?.({
          url: data.url,
          filename: data.filename,
          isPublic: data.public,
        });

        showSuccess(t('common.success'));
      } catch (err: any) {
        const errorMessage =
          err.message || err.errors?.[0] || t('upload.upload_failed');
        showError(errorMessage);
      } finally {
        setUploading(false);
        hideLoading();
      }
    },
    [
      disabled,
      uploading,
      isPublic,
      onChange,
      t,
      showLoading,
      hideLoading,
      showError,
      showSuccess,
    ],
  );

  const handleUpload = useCallback(() => {
    if (disabled || uploading) return;

    Alert.alert(
      t('upload.title'),
      t('upload.select_source'),
      [
        {
          text: t('upload.camera'),
          onPress: () => pickImage(true),
        },
        {
          text: t('upload.library'),
          onPress: () => pickImage(false),
        },
        {
          text: t('common.cancel'),
          style: 'cancel',
        },
      ],
      { cancelable: true },
    );
  }, [disabled, uploading, pickImage, t]);

  const handleTextChange = useCallback(
    (text: string) => {
      onChange?.(
        text
          ? {
              url: text,
              filename: undefined,
              isPublic,
            }
          : null,
      );
    },
    [onChange, isPublic],
  );

  const renderPreview = useCallback(() => {
    if (!value) return null;
    return (
      <View style={styles.previewContainer}>
        <Image source={{ uri: value }} style={styles.previewImage} />
      </View>
    );
  }, [value, styles.previewContainer, styles.previewImage]);

  const commonError = !!error;

  if (variant === 'icon') {
    return (
      <View style={styles.wrapper}>
        {label && <Text style={styles.label}>{label}</Text>}
        <TouchableOpacity
          style={[
            styles.iconContainer,
            commonError && styles.iconContainerError,
            disabled && styles.disabled,
          ]}
          activeOpacity={0.8}
          onPress={handleUpload}
          disabled={disabled || uploading}
        >
          {uploading ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : value ? (
            <>
              {renderPreview()}
              <Text style={styles.iconText}>{t('upload.change_image')}</Text>
            </>
          ) : (
            <>
              <UploadCloud size={20} color={theme.colors.textSecondary} />
              <Text style={styles.iconText}>
                {t('upload.select_or_capture')}
              </Text>
            </>
          )}
        </TouchableOpacity>
        {commonError && <Text style={styles.error}>{error}</Text>}
        {helperText && !commonError && (
          <Text style={styles.helperText}>{helperText}</Text>
        )}
      </View>
    );
  }

  // variant = 'input'
  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.inputRow}>
        <View style={styles.inputContainer}>
          <Input
            placeholder={t('upload.paste_link')}
            value={value}
            onChangeText={handleTextChange}
            error={error}
            helperText={helperText}
            editable={!disabled && !uploading}
            rightIcon={
              <Camera
                size={20}
                color={
                  disabled || uploading
                    ? theme.colors.textSecondary
                    : theme.colors.primary
                }
                onPress={handleUpload}
                disabled={disabled || uploading}
              />
            }
          />
        </View>
      </View>
      {renderPreview()}
    </View>
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    wrapper: {
      marginBottom: theme.spacing.md,
    },
    label: {
      ...theme.typography.bodySmall,
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.xs,
      fontWeight: theme.fontWeight.medium,
    },
    iconContainer: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.md,
      paddingVertical: theme.spacing.lg,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.background,
    },
    iconContainerError: {
      borderColor: theme.colors.error,
    },
    iconText: {
      ...theme.typography.bodySmall,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xs,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    inputContainer: {
      flex: 1,
    },
    previewContainer: {
      marginTop: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
      alignSelf: 'flex-start',
    },
    previewImage: {
      width: 80,
      height: 80,
    },
    error: {
      ...theme.typography.caption,
      color: theme.colors.error,
      marginTop: theme.spacing.xs,
    },
    helperText: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xs,
    },
    disabled: {
      opacity: 0.6,
    },
  });

export default Upload;
