import React, {
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput as RNTextInput,
  ActivityIndicator,
} from 'react-native';
import { Input, InputProps } from '../Input';
import { BottomSheet, useBottomSheet } from '../BottomSheet';
import { theme as themeConfig } from '@config/theme';
import { useTheme } from '@hooks';

// Counter để tạo ID duy nhất cho mỗi SelectAsync instance
let selectAsyncIdCounter = 0;

export interface SelectAsyncOption<T = any> {
  label: string;
  value: any;
  data?: T; // Original data object
}

export interface SelectAsyncApiResponse<T = any> {
  data: {
    [key: string]: T[] | any;
  };
}

export interface SelectAsyncProps<T = any>
  extends Omit<InputProps, 'value' | 'onChangeText'> {
  /** Hàm fetch data từ API với pagination */
  fetchData: (params: {
    page: number;
    limit: number;
    search?: string;
  }) => Promise<SelectAsyncApiResponse<T>>;

  /** Tên key chứa array items trong response.data (default: 'data') */
  itemsKey?: string;

  /** Field để lấy label (default: 'name') */
  labelField?: keyof T | ((item: T) => string);

  /** Field để lấy value (default: 'id') */
  valueField?: keyof T | ((item: T) => any);

  /** Số items mỗi page (default: 20) */
  pageSize?: number;

  /** Giá trị đã chọn */
  value?: any;

  /** Callback khi chọn option */
  onSelect: (value: any, option: SelectAsyncOption<T>) => void;

  /** Placeholder cho search input */
  searchPlaceholder?: string;

  /** Cho phép search (default: true) */
  searchable?: boolean;

  /** Debounce time cho search (ms, default: 500) */
  searchDebounce?: number;

  /** Custom render cho option item */
  renderOption?: (
    option: SelectAsyncOption<T>,
    isSelected: boolean,
  ) => React.ReactNode;

  /** Empty state message */
  emptyMessage?: string;

  /** Loading message */
  loadingMessage?: string;

  /** Disabled state */
  disabled?: boolean;

  /** Allow clear selection */
  clearable?: boolean;

  /** Dependencies để reload data khi thay đổi */
  dependencies?: any[];
}

/**
 * SelectAsync Component
 * Component select cho dữ liệu từ API với pagination và search
 *
 * @example
 * ```tsx
 * <SelectAsync
 *   label="Chọn User"
 *   fetchData={(params) => userService.getUsers(params)}
 *   itemsKey="users"
 *   labelField="name"
 *   valueField="id"
 *   value={selectedUserId}
 *   onSelect={(value, option) => setSelectedUserId(value)}
 *   searchable
 *   pageSize={20}
 * />
 * ```
 */
export const SelectAsync = <T extends Record<string, any>>({
  fetchData,
  itemsKey = 'data',
  labelField = 'name' as keyof T,
  valueField = 'id' as keyof T,
  pageSize = 20,
  value,
  onSelect,
  searchPlaceholder = 'Tìm kiếm...',
  searchable = true,
  searchDebounce = 500,
  renderOption,
  emptyMessage = 'Không có dữ liệu',
  loadingMessage = 'Đang tải...',
  disabled = false,
  clearable = true,
  dependencies = [],
  ...inputProps
}: SelectAsyncProps<T>) => {
  const theme = useTheme();
  const { colors } = theme;
  const sheetIdRef = useRef<string>(`select-async-${++selectAsyncIdCounter}`);
  const sheetId = sheetIdRef.current;
  const { openBottomSheet, closeBottomSheet } = useBottomSheet();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Track if sheet is open using a ref
  const isOpenRef = useRef(false);

  // Pagination state
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Selected item for display (to avoid fetching again)
  const [selectedItem, setSelectedItem] = useState<SelectAsyncOption<T> | null>(
    null,
  );

  const searchInputRef = useRef<RNTextInput>(null);
  const isLoadingRef = useRef(false);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  // Debounce search query
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, searchDebounce);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery, searchDebounce]);

  // Transform data to options
  const transformedOptions = useMemo<SelectAsyncOption<T>[]>(() => {
    return data.map(item => {
      const label =
        typeof labelField === 'function'
          ? labelField(item)
          : String(item[labelField] || '');

      const val =
        typeof valueField === 'function' ? valueField(item) : item[valueField];

      return {
        label,
        value: val,
        data: item,
      };
    });
  }, [data, labelField, valueField]);

  // Load data from API
  const loadData = useCallback(
    async (page: number, isRefresh: boolean = false, search: string = '') => {
      if (isLoadingRef.current) {
        return;
      }

      // Don't load more if no more data
      if (!isRefresh && page > totalPage && hasMore) {
        return;
      }

      try {
        isLoadingRef.current = true;

        if (isRefresh || page === 1) {
          setLoading(true);
        } else {
          setLoadingMore(true);
        }

        const response = await fetchData({
          page,
          limit: pageSize,
          search: search || undefined,
        });

        if (response?.data) {
          const responseData = response.data;
          const items = Array.isArray(responseData[itemsKey])
            ? responseData[itemsKey]
            : [];

          const pagination = responseData.pagination as
            | { page?: number; totalPage?: number; total?: number }
            | undefined;
          const totalPages = pagination?.totalPage || 1;

          setTotalPage(totalPages);
          setCurrentPage(page);
          setHasMore(page < totalPages);

          if (isRefresh || page === 1) {
            setData(items);
          } else {
            setData(prev => [...prev, ...items]);
          }
        }
      } catch (error) {
        console.error('SelectAsync loadData error:', error);
      } finally {
        isLoadingRef.current = false;
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [fetchData, itemsKey, pageSize, totalPage, hasMore],
  );

  // Reload when search changes
  useEffect(() => {
    if (isOpenRef.current) {
      setData([]);
      setCurrentPage(1);
      setTotalPage(1);
      setHasMore(true);
      loadData(1, true, debouncedSearch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Reload when dependencies change
  useEffect(() => {
    if (isOpenRef.current && dependencies.length > 0) {
      setData([]);
      setCurrentPage(1);
      setTotalPage(1);
      setHasMore(true);
      setSearchQuery('');
      setDebouncedSearch('');
      loadData(1, true, '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);

  // Handle open bottom sheet
  const handleOpen = useCallback(() => {
    if (!disabled) {
      isOpenRef.current = true;
      setSearchQuery('');
      setDebouncedSearch('');
      setData([]);
      setCurrentPage(1);
      setTotalPage(1);
      setHasMore(true);
      openBottomSheet(sheetId);

      // Load initial data
      setTimeout(() => {
        loadData(1, true, '');
        searchInputRef.current?.focus();
      }, 300);
    }
  }, [disabled, loadData, sheetId, openBottomSheet]);

  // Handle close bottom sheet
  const handleClose = useCallback(() => {
    isOpenRef.current = false;
    setSearchQuery('');
    setDebouncedSearch('');
    setData([]);
    closeBottomSheet();
  }, [closeBottomSheet]);

  // Handle select option
  const handleSelectOption = useCallback(
    (option: SelectAsyncOption<T>) => {
      setSelectedItem(option);
      onSelect(option.value, option);
      handleClose();
    },
    [onSelect, handleClose],
  );

  // Handle clear selection
  const handleClear = useCallback(() => {
    setSelectedItem(null);
    onSelect(undefined as any, {
      label: '',
      value: undefined,
      data: undefined,
    });
  }, [onSelect]);

  // Handle load more
  const handleLoadMore = useCallback(() => {
    if (!loading && !loadingMore && hasMore && currentPage < totalPage) {
      loadData(currentPage + 1, false, debouncedSearch);
    }
  }, [
    loading,
    loadingMore,
    hasMore,
    currentPage,
    totalPage,
    loadData,
    debouncedSearch,
  ]);

  // Render option item
  const renderItem = useCallback(
    ({ item }: { item: SelectAsyncOption<T> }) => {
      const isSelected = item.value === value;

      if (renderOption) {
        return (
          <TouchableOpacity
            style={[styles.optionItem, isSelected && styles.optionItemSelected]}
            onPress={() => handleSelectOption(item)}
          >
            {renderOption(item, isSelected)}
          </TouchableOpacity>
        );
      }

      return (
        <TouchableOpacity
          style={[
            styles.optionItem,
            isSelected && { backgroundColor: colors.primary + '10' },
          ]}
          onPress={() => handleSelectOption(item)}
        >
          <Text
            style={[
              styles.optionLabel,
              { color: colors.textPrimary },
              isSelected && [
                styles.optionLabelSelected,
                { color: colors.primary },
              ],
            ]}
            numberOfLines={1}
          >
            {item.label}
          </Text>
          {isSelected && (
            <Text style={[styles.checkIcon, { color: colors.primary }]}>✓</Text>
          )}
        </TouchableOpacity>
      );
    },
    [value, renderOption, handleSelectOption, colors],
  );

  // Key extractor
  const keyExtractor = useCallback(
    (item: SelectAsyncOption<T>, index: number) => {
      return `select-async-option-${item.value}-${index}`;
    },
    [],
  );

  // Render footer (loading more indicator)
  const renderFooter = useCallback(() => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  }, [loadingMore, colors]);

  // Render empty component
  const renderEmpty = useCallback(() => {
    if (loading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text
            style={[
              styles.emptyText,
              styles.emptyTextLoading,
              { color: colors.textSecondary },
            ]}
          >
            {loadingMessage}
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          {emptyMessage}
        </Text>
      </View>
    );
  }, [loading, emptyMessage, loadingMessage, colors]);

  // Get display label
  const displayLabel = useMemo(() => {
    if (selectedItem && selectedItem.value === value) {
      return selectedItem.label;
    }
    return '';
  }, [selectedItem, value]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        iconContainer: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        },
        clearButton: {
          padding: 4,
        },
        bottomSheetContent: {
          flex: 1,
        },
        searchContainer: {
          flexDirection: 'row',
          alignItems: 'center',
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: themeConfig.borderRadius.md,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
          marginBottom: theme.spacing.md,
          backgroundColor: colors.surface,
        },
        searchInput: {
          flex: 1,
          ...themeConfig.typography.body,
          padding: 0,
        },
        searchIcon: {
          fontSize: themeConfig.fontSize.base,
          marginRight: theme.spacing.sm,
        },
        clearIcon: {
          fontSize: themeConfig.fontSize.lg,
        },
        dropdownIcon: {
          fontSize: themeConfig.fontSize.sm,
        },
        closeIcon: {
          fontSize: themeConfig.fontSize['2xl'],
          lineHeight: themeConfig.fontSize['2xl'],
        },
        checkIcon: {
          fontSize: themeConfig.fontSize.lg,
        },
        optionLabelSelected: {
          fontWeight: themeConfig.fontWeight.semibold,
        },
        optionItem: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingVertical: theme.spacing.md,
          paddingHorizontal: theme.spacing.sm,
          borderRadius: themeConfig.borderRadius.md,
          marginBottom: theme.spacing.xs,
        },
        optionItemSelected: {
          backgroundColor: colors.primary + '10',
        },
        optionLabel: {
          flex: 1,
          ...themeConfig.typography.body,
        },
        emptyContainer: {
          paddingVertical: theme.spacing.xl,
          alignItems: 'center',
        },
        emptyText: {
          ...themeConfig.typography.body,
        },
        emptyTextLoading: {
          marginTop: theme.spacing.sm,
        },
        footerLoader: {
          paddingVertical: theme.spacing.md,
          alignItems: 'center',
        },
      }),
    [theme.colors, theme.spacing],
  );

  return (
    <>
      <TouchableOpacity
        onPress={handleOpen}
        disabled={disabled}
        activeOpacity={0.7}
      >
        <Input
          {...inputProps}
          value={displayLabel}
          editable={false}
          pointerEvents="none"
          rightIcon={
            <View style={styles.iconContainer}>
              {clearable && displayLabel && !disabled && (
                <TouchableOpacity
                  onPress={handleClear}
                  style={styles.clearButton}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Text
                    style={[styles.clearIcon, { color: colors.textTertiary }]}
                  >
                    ✕
                  </Text>
                </TouchableOpacity>
              )}
              <Text
                style={[styles.dropdownIcon, { color: colors.textTertiary }]}
              >
                ▼
              </Text>
            </View>
          }
        />
      </TouchableOpacity>

      <BottomSheet
        id={sheetId}
        title={inputProps.label || 'Chọn'}
        maxHeight="90%"
      >
        <View style={styles.bottomSheetContent}>
          {/* Search Input */}
          {searchable && (
            <View style={styles.searchContainer}>
              <Text style={[styles.searchIcon, { color: colors.textTertiary }]}>
                🔍
              </Text>
              <RNTextInput
                ref={searchInputRef}
                style={[styles.searchInput, { color: colors.textPrimary }]}
                placeholder={searchPlaceholder}
                placeholderTextColor={colors.textTertiary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={() => setSearchQuery('')}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Text
                    style={[styles.clearIcon, { color: colors.textTertiary }]}
                  >
                    ✕
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Options List */}
          <FlatList
            data={transformedOptions}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            ListEmptyComponent={renderEmpty}
            ListFooterComponent={renderFooter}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.3}
            initialNumToRender={20}
            maxToRenderPerBatch={20}
            windowSize={10}
            removeClippedSubviews={true}
          />
        </View>
      </BottomSheet>
    </>
  );
};

export default SelectAsync;
