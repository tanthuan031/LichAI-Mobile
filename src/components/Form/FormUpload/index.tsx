import { X } from 'lucide-react-native';
import React, { useMemo } from 'react';
import {
  Control,
  Controller,
  FieldErrors,
  FieldPath,
  FieldValues,
} from 'react-hook-form';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useTheme } from '@hooks';
import { Upload, UploadProps } from '../../Uploads';

export interface FormUploadProps<T extends FieldValues>
  extends Omit<UploadProps, 'value' | 'onChange' | 'error'> {
  name: FieldPath<T>;
  control: Control<T>;
  errors?: FieldErrors<T>;
  maxImages?: number; // Maximum number of images (default: 5)
  isPublic?: boolean; // Upload as public or private
}

/**
 * FormUpload Component
 * Wrapper around Upload component that integrates with react-hook-form
 * Supports multiple images (1 to maxImages)
 */
export function FormUpload<T extends FieldValues>({
  name,
  control,
  errors,
  maxImages = 5,
  isPublic = false,
  ...uploadProps
}: FormUploadProps<T>) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const error = errors?.[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => {
        const images = (value as string[] | undefined) || [];

        const handleAddImage = (
          result: { url: string; filename?: string; isPublic?: boolean } | null,
        ) => {
          if (!result?.url) return;

          const currentImages = images;
          if (currentImages.length >= maxImages) {
            return;
          }

          onChange([...currentImages, result.url]);
        };

        const handleRemoveImage = (index: number) => {
          const currentImages = images;
          const nextImages = currentImages.filter((_, i) => i !== index);
          onChange(nextImages);
        };

        // const handleTextChange = (text: string) => {
        //   if (!text) {
        //     onChange([]);
        //     return;
        //   }
        //   // If user pastes a URL, add it as first image
        //   const currentImages = images;
        //   if (currentImages.length === 0) {
        //     onChange([text]);
        //   } else {
        //     // Replace first image with new URL
        //     onChange([text, ...currentImages.slice(1)]);
        //   }
        // };

        return (
          <View>
            {/* {uploadProps.label && (
              <Text style={styles.label}>{uploadProps.label}</Text>
            )} */}

            {/* Upload Component */}
            {images.length < maxImages && (
              <Upload
                {...uploadProps}
                value={undefined}
                onChange={handleAddImage}
                error={error}
                isPublic={isPublic}
                variant="input"
              />
            )}

            {/* Image Grid */}
            {images.length > 0 && (
              <View style={styles.imageContainer}>
                {images.map((uri, index) => (
                  <View key={`${uri}-${index}`} style={styles.imageWrapper}>
                    <Image source={{ uri }} style={styles.image} />
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => handleRemoveImage(index)}
                      activeOpacity={0.7}
                    >
                      <X size={16} color={theme.colors.white} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Helper text showing count */}
            {images.length > 0 && (
              <Text style={styles.helperText}>
                {images.length}/{maxImages} {uploadProps.helperText || ''}
              </Text>
            )}

            {/* Error message */}
            {error && <Text style={styles.error}>{error}</Text>}
          </View>
        );
      }}
    />
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    label: {
      ...theme.typography.bodySmall,
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.xs,
      fontWeight: theme.fontWeight.medium,
    },
    imageContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.md,
    },
    imageWrapper: {
      width: 100,
      height: 100,
      borderRadius: theme.borderRadius.md,
      backgroundColor: theme.colors.borderLight,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
      overflow: 'hidden',
    },
    image: {
      width: 100,
      height: 100,
      borderRadius: theme.borderRadius.md,
    },
    removeButton: {
      position: 'absolute',
      top: -5,
      right: -5,
      backgroundColor: theme.colors.error,
      borderRadius: 12,
      width: 24,
      height: 24,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1,
    },
    helperText: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xs,
    },
    error: {
      ...theme.typography.caption,
      color: theme.colors.error,
      marginTop: theme.spacing.xs,
    },
  });

export default FormUpload;
