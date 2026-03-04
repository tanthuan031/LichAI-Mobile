import { theme as themeConfig } from '@config/theme';
import { useTheme } from '@hooks';
import React, { useCallback, useMemo, useRef, useState, useId } from 'react';
import {
  FlatList,
  TextInput as RNTextInput,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BottomSheet, useBottomSheet } from '../BottomSheet';
import { Input, InputProps } from '../Input';
import { uuidv4 } from '@utils/index';

export interface SelectOption<T = any> {
  label: string;
  value: any;
  data?: T; // Original data object
}

export interface SelectProps<T = any>
  extends Omit<InputProps, 'value' | 'onChangeText'> {
  /** Danh sách options */
  options: T[];

  /** Field để lấy label (default: 'name') */
  labelField?: keyof T | ((item: T) => string);

  /** Field để lấy value (default: 'id') */
  valueField?: keyof T | ((item: T) => any);

  /** Giá trị đã chọn */
  value?: any;

  /** Callback khi chọn option */
  onSelect: (value: any, option: SelectOption<T>) => void;

  /** Placeholder cho search input */
  searchPlaceholder?: string;

  /** Cho phép search (default: true) */
  searchable?: boolean;

  /** Custom render cho option item */
  renderOption?: (
    option: SelectOption<T>,
    isSelected: boolean,
  ) => React.ReactNode;

  /** Empty state message */
  emptyMessage?: string;

  /** Disabled state */
  disabled?: boolean;

  /** Allow clear selection */
  clearable?: boolean;
}

/**
 * Select Component
 * Component select cho dữ liệu tĩnh (object array)
 *
 * @example
 * ```tsx
 * const countries = [
 *   { id: 1, name: 'Vietnam', code: 'VN' },
 *   { id: 2, name: 'USA', code: 'US' },
 * ];
 *
 * <Select
 *   label="Quốc gia"
 *   options={countries}
 *   labelField="name"
 *   valueField="id"
 *   value={selectedCountryId}
 *   onSelect={(value, option) => setSelectedCountryId(value)}
 *   searchable
 * />
 * ```
 */
export const Select = <T extends Record<string, any>>({
  id,
  options,
  labelField = 'name' as keyof T,
  valueField = 'id' as keyof T,
  value,
  onSelect,
  searchPlaceholder = 'Tìm kiếm...',
  searchable = true,
  renderOption,
  emptyMessage = 'Không có dữ liệu',
  disabled = false,
  clearable = true,
  ...inputProps
}: SelectProps<T> & { id?: string }) => {
  const theme = useTheme();
  const { colors } = theme;
  const sheetId = useMemo(() => id || uuidv4(), [id]);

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
          fontSize: themeConfig.fontSize.base,
        },
        emptyContainer: {
          paddingVertical: theme.spacing.xl,
          alignItems: 'center',
        },
        emptyText: {
          fontSize: themeConfig.fontSize.base,
        },
      }),
    [theme.colors, theme.spacing],
  );
  const { openBottomSheet, closeBottomSheet } = useBottomSheet();
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<RNTextInput>(null);

  // Transform options to SelectOption format
  const transformedOptions = useMemo<SelectOption<T>[]>(() => {
    return options.map(item => {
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
  }, [options, labelField, valueField]);

  // Filter options based on search query
  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) {
      return transformedOptions;
    }

    const query = searchQuery.toLowerCase().trim();
    return transformedOptions.filter(option =>
      option.label.toLowerCase().includes(query),
    );
  }, [transformedOptions, searchQuery]);

  // Get selected option label
  const selectedLabel = useMemo(() => {
    const selected = transformedOptions.find(opt => opt.value === value);
    return selected?.label || '';
  }, [transformedOptions, value]);

  // Handle open bottom sheet
  const handleOpen = useCallback(() => {
    if (!disabled) {
      setSearchQuery('');
      openBottomSheet(sheetId);
    }
  }, [disabled, sheetId, openBottomSheet]);

  // Handle close bottom sheet
  const handleClose = useCallback(() => {
    setSearchQuery('');
    // Blur search input trước khi đóng để dismiss keyboard
    searchInputRef.current?.blur();
    closeBottomSheet();
  }, [closeBottomSheet]);

  // Handle select option
  const handleSelectOption = useCallback(
    (option: SelectOption<T>) => {
      onSelect(option.value, option);
      handleClose();
    },
    [onSelect, handleClose],
  );

  // Handle clear selection
  const handleClear = useCallback(() => {
    onSelect(undefined as any, {
      label: '',
      value: undefined,
      data: undefined,
    });
  }, [onSelect]);

  // Render option item
  const renderItem = useCallback(
    ({ item }: { item: SelectOption<T> }) => {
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
              { color: colors.black },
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
  const keyExtractor = useCallback((item: SelectOption<T>, index: number) => {
    return `select-option-${item.value}-${index}`;
  }, []);

  // Render empty component
  const renderEmpty = useCallback(
    () => (
      <View style={styles.emptyContainer}>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          {emptyMessage}
        </Text>
      </View>
    ),
    [emptyMessage, colors],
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
          value={selectedLabel}
          editable={false}
          pointerEvents="none"
          rightIcon={
            <View style={styles.iconContainer}>
              {clearable && selectedLabel && !disabled && (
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
            data={filteredOptions}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            ListEmptyComponent={renderEmpty}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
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

export default Select;
