import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Image as RNImage,
  ImageProps as RNImageProps,
  ImageSourcePropType,
  StyleSheet,
  View,
  ActivityIndicator,
  ViewStyle,
} from 'react-native';
import { DEFAULT_IMAGE } from '@config/constants';
import { useTheme } from '@hooks';

export interface ImageProps extends Omit<RNImageProps, 'source'> {
  source?: ImageSourcePropType | string | null;
  fallback?: ImageSourcePropType;
  showLoading?: boolean;
  containerStyle?: ViewStyle;
  center?: boolean;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'center' | 'repeat';
}

/**
 * Custom Image Component tối ưu xử lý lỗi và hiệu năng
 */
export const Image: React.FC<ImageProps> = ({
  source,
  fallback = DEFAULT_IMAGE,
  showLoading = false,
  containerStyle,
  center = true,
  resizeMode = 'cover',
  style,
  onError,
  onLoad,
  onLoadStart,
  onLoadEnd,
  ...props
}) => {
  const theme = useTheme();

  // State quản lý nguồn ảnh hiện tại và kiểm soát vòng lặp lỗi
  const [currentSource, setCurrentSource] =
    useState<ImageSourcePropType>(fallback);
  const [isLoading, setIsLoading] = useState(false);
  const [isFallbackActive, setIsFallbackActive] = useState(false);

  // Xử lý chuẩn hóa source khi props thay đổi
  useEffect(() => {
    let resolvedSource: ImageSourcePropType;

    if (!source) {
      resolvedSource = fallback;
      setIsFallbackActive(true);
    } else if (typeof source === 'string') {
      resolvedSource = { uri: source };
      setIsFallbackActive(false);
    } else {
      resolvedSource = source;
      setIsFallbackActive(false);
    }

    setCurrentSource(resolvedSource);
  }, [source, fallback]);

  // Xử lý khi bắt đầu tải
  const handleLoadStart = useCallback(() => {
    if (showLoading) setIsLoading(true);
    onLoadStart?.();
  }, [showLoading, onLoadStart]);

  // Xử lý khi tải thành công
  const handleLoad = useCallback(
    (event: any) => {
      setIsLoading(false);
      onLoad?.(event);
    },
    [onLoad],
  );

  // Xử lý khi kết thúc (cả lỗi và thành công)
  const handleLoadEnd = useCallback(() => {
    setIsLoading(false);
    onLoadEnd?.();
  }, [onLoadEnd]);

  // Xử lý lỗi - CHỐT CHẶN CHỐNG CHỚP ẢNH
  const handleError = useCallback(
    (errorEvent: any) => {
      // Nếu ảnh gốc lỗi và chúng ta chưa chuyển sang fallback
      if (!isFallbackActive) {
        setIsFallbackActive(true);
        setCurrentSource(fallback);
        onError?.(errorEvent);
      } else {
        // Nếu đã là fallback mà vẫn lỗi, dừng mọi xử lý để tránh loop
        setIsLoading(false);
      }
    },
    [isFallbackActive, fallback, onError],
  );

  // Memoize styles để tránh re-render không cần thiết
  const containerStyles = useMemo(
    () => [center && styles.centerContainer, containerStyle],
    [center, containerStyle],
  );

  const imageStyles = useMemo(
    () => [center && styles.centeredImage, style],
    [center, style],
  );

  return (
    <View style={containerStyles}>
      <RNImage
        {...props}
        source={currentSource}
        style={imageStyles}
        resizeMode={resizeMode}
        onLoadStart={handleLoadStart}
        onLoad={handleLoad}
        onLoadEnd={handleLoadEnd}
        onError={handleError}
      />

      {showLoading && isLoading && (
        <View style={[StyleSheet.absoluteFill, styles.loadingContainer]}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  centeredImage: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)', // Overlay nhẹ để thấy loading
  },
});
