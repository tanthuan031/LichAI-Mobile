import React, { useEffect, useState, useCallback } from 'react';
import {
  Controller,
  Control,
  FieldErrors,
  FieldPath,
  FieldValues,
  useWatch,
} from 'react-hook-form';
import { Select, SelectProps, SelectOption } from '../Select/select';
import {
  administrativeService,
  Province,
  District,
  Ward,
} from '@services/administrative';

/**
 * ProvinceSelect Component
 * Component để chọn tỉnh/thành phố
 */
export interface ProvinceSelectProps
  extends Omit<SelectProps<Province>, 'options' | 'value' | 'onSelect'> {
  /** Giá trị đã chọn (province ID) */
  value?: string;

  /** Callback khi chọn tỉnh */
  onSelect: (
    provinceId: string | undefined,
    province: Province | undefined,
  ) => void;

  /** Disabled state */
  disabled?: boolean;
}

export const ProvinceSelect: React.FC<ProvinceSelectProps> = ({
  value,
  onSelect,
  disabled = false,
  ...selectProps
}) => {
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [loading, setLoading] = useState(true);

  // Load provinces on mount
  useEffect(() => {
    const loadProvinces = async () => {
      try {
        setLoading(true);
        const data = await administrativeService.getProvinces();
        setProvinces(data);
      } catch (error) {
        console.error('Error loading provinces:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProvinces();
  }, []);

  const handleSelect = useCallback(
    (val: any, option: SelectOption<Province>) => {
      const province = option.data;
      onSelect(val, province);
    },
    [onSelect],
  );

  return (
    <Select<Province>
      {...selectProps}
      options={provinces}
      labelField="name"
      valueField="id"
      value={value}
      onSelect={handleSelect}
      disabled={disabled || loading}
      emptyMessage={loading ? 'Đang tải...' : 'Không có tỉnh/thành nào'}
      searchPlaceholder="Tìm kiếm tỉnh/thành..."
    />
  );
};

/**
 * DistrictSelect Component
 * Component để chọn quận/huyện (phụ thuộc vào tỉnh đã chọn)
 */
export interface DistrictSelectProps
  extends Omit<SelectProps<District>, 'options' | 'value' | 'onSelect'> {
  /** ID của tỉnh/thành đã chọn */
  provinceId?: string;

  /** Giá trị đã chọn (district ID) */
  value?: string;

  /** Callback khi chọn quận/huyện */
  onSelect: (
    districtId: string | undefined,
    district: District | undefined,
  ) => void;

  /** Disabled state */
  disabled?: boolean;
}

export const DistrictSelect: React.FC<DistrictSelectProps> = ({
  provinceId,
  value,
  onSelect,
  disabled = false,
  ...selectProps
}) => {
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(false);

  // Load districts when provinceId changes
  useEffect(() => {
    const loadDistricts = async () => {
      if (!provinceId) {
        setDistricts([]);
        return;
      }

      try {
        setLoading(true);
        const data = await administrativeService.getDistricts(provinceId);
        setDistricts(data);
      } catch (error) {
        console.error('Error loading districts:', error);
        setDistricts([]);
      } finally {
        setLoading(false);
      }
    };

    loadDistricts();
  }, [provinceId]);

  const handleSelect = useCallback(
    (val: any, option: SelectOption<District>) => {
      const district = option.data;
      onSelect(val, district);
    },
    [onSelect],
  );

  // Reset value when provinceId changes
  useEffect(() => {
    if (value && !provinceId) {
      onSelect(undefined, undefined);
    }
  }, [provinceId, value, onSelect]);

  const isDisabled = disabled || loading || !provinceId;

  return (
    <Select<District>
      {...selectProps}
      options={districts}
      labelField="name"
      valueField="id"
      value={value}
      onSelect={handleSelect}
      disabled={isDisabled}
      emptyMessage={
        !provinceId
          ? 'Vui lòng chọn tỉnh/thành trước'
          : loading
          ? 'Đang tải...'
          : 'Không có quận/huyện nào'
      }
      searchPlaceholder="Tìm kiếm quận/huyện..."
    />
  );
};

/**
 * WardSelect Component
 * Component để chọn xã/phường (phụ thuộc vào quận/huyện đã chọn)
 */
export interface WardSelectProps
  extends Omit<SelectProps<Ward>, 'options' | 'value' | 'onSelect'> {
  /** ID của quận/huyện đã chọn */
  districtId?: string;

  /** Giá trị đã chọn (ward ID) */
  value?: string;

  /** Callback khi chọn xã/phường */
  onSelect: (wardId: string | undefined, ward: Ward | undefined) => void;

  /** Disabled state */
  disabled?: boolean;
}

export const WardSelect: React.FC<WardSelectProps> = ({
  districtId,
  value,
  onSelect,
  disabled = false,
  ...selectProps
}) => {
  const [wards, setWards] = useState<Ward[]>([]);
  const [loading, setLoading] = useState(false);

  // Load wards when districtId changes
  useEffect(() => {
    const loadWards = async () => {
      if (!districtId) {
        setWards([]);
        return;
      }

      try {
        setLoading(true);
        const data = await administrativeService.getWards(districtId);
        setWards(data);
      } catch (error) {
        console.error('Error loading wards:', error);
        setWards([]);
      } finally {
        setLoading(false);
      }
    };

    loadWards();
  }, [districtId]);

  const handleSelect = useCallback(
    (val: any, option: SelectOption<Ward>) => {
      const ward = option.data;
      onSelect(val, ward);
    },
    [onSelect],
  );

  // Reset value when districtId changes
  useEffect(() => {
    if (value && !districtId) {
      onSelect(undefined, undefined);
    }
  }, [districtId, value, onSelect]);

  const isDisabled = disabled || loading || !districtId;

  return (
    <Select<Ward>
      {...selectProps}
      options={wards}
      labelField="name"
      valueField="id"
      value={value}
      onSelect={handleSelect}
      disabled={isDisabled}
      emptyMessage={
        !districtId
          ? 'Vui lòng chọn quận/huyện trước'
          : loading
          ? 'Đang tải...'
          : 'Không có xã/phường nào'
      }
      searchPlaceholder="Tìm kiếm xã/phường..."
    />
  );
};

/**
 * FormProvinceSelect Component
 * Wrapper around ProvinceSelect that integrates with react-hook-form
 */
export interface FormProvinceSelectProps<T extends FieldValues>
  extends Omit<ProvinceSelectProps, 'value' | 'onSelect'> {
  name: FieldPath<T>;
  control: Control<T>;
  errors?: FieldErrors<T>;
  /** Optional callback when province is selected */
  onSelect?: (
    provinceId: string | undefined,
    province: Province | undefined,
  ) => void;
}

export function FormProvinceSelect<T extends FieldValues>({
  name,
  control,
  errors,
  onSelect,
  ...selectProps
}: FormProvinceSelectProps<T>) {
  const error = errors?.[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => {
        // Parse value if it's a JSON string, otherwise use as is
        let provinceId: string | undefined;
        try {
          if (typeof value === 'string' && value.startsWith('{')) {
            const parsed = JSON.parse(value);
            provinceId = parsed?.id || parsed;
          } else {
            provinceId = value;
          }
        } catch {
          provinceId = value;
        }

        return (
          <ProvinceSelect
            {...selectProps}
            value={provinceId}
            onSelect={(id, province) => {
              // Store full object as JSON string
              const valueToStore = province ? JSON.stringify(province) : undefined;
              onChange(valueToStore);
              onSelect?.(id, province);
            }}
            error={error}
          />
        );
      }}
    />
  );
}

/**
 * FormDistrictSelect Component
 * Wrapper around DistrictSelect that integrates with react-hook-form
 */
export interface FormDistrictSelectProps<T extends FieldValues>
  extends Omit<DistrictSelectProps, 'value' | 'onSelect'> {
  name: FieldPath<T>;
  control: Control<T>;
  errors?: FieldErrors<T>;
  /** Tên field chứa provinceId trong form */
  provinceField: FieldPath<T>;
  /** Optional callback when district is selected */
  onSelect?: (
    districtId: string | undefined,
    district: District | undefined,
  ) => void;
}

// Internal component to handle reset logic
const DistrictSelectWithReset: React.FC<{
  provinceId?: string;
  value?: string;
  onChange: (value: string | undefined) => void;
  onSelect?: (
    districtId: string | undefined,
    district: District | undefined,
  ) => void;
  error?: string;
  selectProps: Omit<DistrictSelectProps, 'provinceId' | 'value' | 'onSelect'>;
}> = ({ provinceId, value, onChange, onSelect, error, selectProps }) => {
  // Parse provinceId if it's a JSON string
  let parsedProvinceId: string | undefined;
  try {
    if (typeof provinceId === 'string' && provinceId.startsWith('{')) {
      const parsed = JSON.parse(provinceId);
      parsedProvinceId = parsed?.id || parsed;
    } else {
      parsedProvinceId = provinceId;
    }
  } catch {
    parsedProvinceId = provinceId;
  }

  // Parse value if it's a JSON string
  let districtId: string | undefined;
  try {
    if (typeof value === 'string' && value.startsWith('{')) {
      const parsed = JSON.parse(value);
      districtId = parsed?.id || parsed;
    } else {
      districtId = value;
    }
  } catch {
    districtId = value;
  }

  // Reset district when province changes
  useEffect(() => {
    if (value && !parsedProvinceId) {
      onChange(undefined);
    }
  }, [parsedProvinceId, value, onChange]);

  return (
    <DistrictSelect
      {...selectProps}
      provinceId={parsedProvinceId}
      value={districtId}
      onSelect={(id, district) => {
        // Store full object as JSON string
        const valueToStore = district ? JSON.stringify(district) : undefined;
        onChange(valueToStore);
        onSelect?.(id, district);
      }}
      error={error}
    />
  );
};

export function FormDistrictSelect<T extends FieldValues>({
  name,
  control,
  errors,
  provinceField,
  onSelect,
  ...selectProps
}: FormDistrictSelectProps<T>) {
  const error = errors?.[name]?.message as string | undefined;
  const provinceId = useWatch({ control, name: provinceField }) as
    | string
    | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => (
        <DistrictSelectWithReset
          provinceId={provinceId}
          value={value}
          onChange={onChange}
          onSelect={onSelect}
          error={error}
          selectProps={selectProps}
        />
      )}
    />
  );
}

/**
 * FormWardSelect Component
 * Wrapper around WardSelect that integrates with react-hook-form
 */
export interface FormWardSelectProps<T extends FieldValues>
  extends Omit<WardSelectProps, 'value' | 'onSelect'> {
  name: FieldPath<T>;
  control: Control<T>;
  errors?: FieldErrors<T>;
  /** Tên field chứa districtId trong form */
  districtField: FieldPath<T>;
  /** Optional callback when ward is selected */
  onSelect?: (wardId: string | undefined, ward: Ward | undefined) => void;
}

// Internal component to handle reset logic
const WardSelectWithReset: React.FC<{
  districtId?: string;
  value?: string;
  onChange: (value: string | undefined) => void;
  onSelect?: (wardId: string | undefined, ward: Ward | undefined) => void;
  error?: string;
  selectProps: Omit<WardSelectProps, 'districtId' | 'value' | 'onSelect'>;
}> = ({ districtId, value, onChange, onSelect, error, selectProps }) => {
  // Parse districtId if it's a JSON string
  let parsedDistrictId: string | undefined;
  try {
    if (typeof districtId === 'string' && districtId.startsWith('{')) {
      const parsed = JSON.parse(districtId);
      parsedDistrictId = parsed?.id || parsed;
    } else {
      parsedDistrictId = districtId;
    }
  } catch {
    parsedDistrictId = districtId;
  }

  // Parse value if it's a JSON string
  let wardId: string | undefined;
  try {
    if (typeof value === 'string' && value.startsWith('{')) {
      const parsed = JSON.parse(value);
      wardId = parsed?.id || parsed;
    } else {
      wardId = value;
    }
  } catch {
    wardId = value;
  }

  // Reset ward when district changes
  useEffect(() => {
    if (value && !parsedDistrictId) {
      onChange(undefined);
    }
  }, [parsedDistrictId, value, onChange]);

  return (
    <WardSelect
      {...selectProps}
      districtId={parsedDistrictId}
      value={wardId}
      onSelect={(id, ward) => {
        // Store full object as JSON string
        const valueToStore = ward ? JSON.stringify(ward) : undefined;
        onChange(valueToStore);
        onSelect?.(id, ward);
      }}
      error={error}
    />
  );
};

export function FormWardSelect<T extends FieldValues>({
  name,
  control,
  errors,
  districtField,
  onSelect,
  ...selectProps
}: FormWardSelectProps<T>) {
  const error = errors?.[name]?.message as string | undefined;
  const districtId = useWatch({ control, name: districtField }) as
    | string
    | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => (
        <WardSelectWithReset
          districtId={districtId}
          value={value}
          onChange={onChange}
          onSelect={onSelect}
          error={error}
          selectProps={selectProps}
        />
      )}
    />
  );
}

// Export all components
export default {
  ProvinceSelect,
  DistrictSelect,
  WardSelect,
  FormProvinceSelect,
  FormDistrictSelect,
  FormWardSelect,
};
