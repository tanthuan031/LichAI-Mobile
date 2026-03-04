pnpm patch react-native-date-picker
pnpm patch-commit 'node_modules/.pnpm_patches/react-native-date-picker@5.0.12'
yarn add -D patch-package postinstall-postinstall
Sua: node_modules/react-native-date-picker/package.json
yarn patch-package react-native-date-picker

# React Native Template

A complete React Native template with all essential features configured and ready to use.

## Features

- ✅ **Zustand** - State management with persistence
- ✅ **React Navigation** - Bottom tabs and stack navigation
- ✅ **Reanimated** - Configured for animations
- ✅ **Keyboard Handling** - Keyboard-aware views that don't push content
- ✅ **Theme System** - Centralized theme with normalize
- ✅ **Reusable Components** - Button, Input, Card, BottomSheet, etc.
- ✅ **Path Aliases** - Clean imports with @assets, @components, etc.
- ✅ **TypeScript** - Full TypeScript support
- ✅ **Safe Area** - Safe area handling throughout the app

## Project Structure

```
src/
├── assets/          # Images, icons, fonts
├── components/       # Reusable components
│   ├── Button/
│   ├── Input/
│   ├── Card/
│   ├── ScreenContainer/
│   ├── BottomSheet/
│   └── AppLayout/
├── config/          # Configuration files
│   ├── theme.ts     # Theme, colors, spacing, typography
│   ├── reanimated.ts
│   └── keyboard.ts
├── hooks/           # Custom React hooks
├── navigation/      # Navigation setup
├── screens/         # Screen components
├── stores/          # Zustand stores
├── types/           # TypeScript types
└── utils/           # Utility functions
```

## Installation

1. Install dependencies:

```bash
npm install
# or
yarn install
```

2. For iOS, install pods:

```bash
cd ios && pod install && cd ..
```

3. Run the app:

```bash
npm run ios
# or
npm run android
```

## Path Aliases

The project uses path aliases for cleaner imports:

```typescript
import { Button } from '@components';
import { theme } from '@config/theme';
import { useAppStore } from '@stores';
import HomeScreen from '@screens/Home';
```

Available aliases:

- `@assets` - Assets folder
- `@components` - Reusable components
- `@config` - Configuration files
- `@stores` - Zustand stores
- `@utils` - Utility functions
- `@screens` - Screen components
- `@navigation` - Navigation setup
- `@hooks` - Custom hooks
- `@types` - TypeScript types

## Usage

### Theme System

Hệ thống theme hỗ trợ đầy đủ **dark** và **light mode** với tích hợp React Navigation themes.

#### Cách Sử Dụng Cơ Bản

**Luôn sử dụng `useTheme()` hook** thay vì import trực tiếp `theme.colors` để đảm bảo UI tự động cập nhật khi theme thay đổi:

```typescript
import { useTheme } from '@hooks';
import { useMemo } from 'react';

// Define styles function outside component (clean code)
const createStyles = (theme: ReturnType<typeof useTheme>) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
  },
  title: {
    ...theme.typography.h1,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  text: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
  },
});

function MyScreen() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme.isDarkMode]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hello</Text>
      <Text style={styles.text}>Content</Text>
    </View>
  );
}
```

#### useTheme Hook API

```typescript
const {
  colors, // Colors tự động adapt theo dark/light mode
  spacing, // Spacing tokens (xs, sm, md, lg, xl, ...)
  fontSize, // Font size tokens
  fontWeight, // Font weight tokens
  typography, // Typography presets (h1, h2, body, ...)
  borderRadius, // Border radius tokens
  shadows, // Shadow presets
  navigationTheme, // React Navigation theme (LightTheme/DarkTheme)
  isDarkMode, // Current theme state
} = useTheme();
```

#### Toggle Theme

Theme được quản lý bởi Zustand store:

```typescript
import { useAppStore } from '@stores/appStore';

function SettingsScreen() {
  const isDarkMode = useAppStore(state => state.isDarkMode);
  const toggleTheme = useAppStore(state => state.toggleTheme);

  return <Switch value={isDarkMode} onValueChange={toggleTheme} />;
}
```

#### React Navigation Theme

Navigation theme tự động sync với app theme:

```typescript
import { useTheme } from '@hooks';
import { NavigationContainer } from '@react-navigation/native';

function AppNavigator() {
  const { navigationTheme } = useTheme();

  return (
    <NavigationContainer theme={navigationTheme}>
      {/* Navigation content */}
    </NavigationContainer>
  );
}
```

#### Best Practices

1. **Luôn dùng `useTheme()`** trong components thay vì import `theme.colors` trực tiếp
2. **Define styles function ở ngoài component** để code clean
3. **Dùng `useMemo` với dependency `theme.isDarkMode`** để optimize performance
4. **Tất cả colors tự động adapt** - không cần manual check dark/light mode

#### Example: Complete Screen

```typescript
import { useTranslation, useTheme } from '@hooks';
import { useMemo } from 'react';
import { View, Text } from 'react-native';

const createStyles = (theme: ReturnType<typeof useTheme>) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
  },
  title: {
    ...theme.typography.h1,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.lg,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    ...theme.shadows.md,
  },
});

export default function MyScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme.isDarkMode]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('screen.title')}</Text>
      <View style={styles.card}>
        <Text style={{ color: theme.colors.textSecondary }}>
          {theme.isDarkMode ? 'Dark mode' : 'Light mode'}
        </Text>
      </View>
    </View>
  );
}
```

#### Available Theme Tokens

```typescript
// Colors (tự động adapt dark/light)
colors.primary, colors.secondary, colors.success, colors.error
colors.background, colors.surface, colors.textPrimary, colors.textSecondary
colors.border, colors.overlay

// Spacing
spacing.xs, sm, md, lg, xl, xxl, xxxl

// Typography
typography.h1, h2, h3, h4, h5, h6
typography.body, bodySmall, caption, button

// Border Radius
borderRadius.sm, md, lg, xl, 2xl, 3xl, full

// Shadows
shadows.sm, md, lg, xl
```

### Components

```typescript
import { Button, Input, Card } from '@components';

<Button
  title="Click me"
  variant="primary"
  size="large"
  onPress={() => {}}
/>

<Input
  label="Email"
  placeholder="Enter your email"
  error="Invalid email"
/>

<Card padding="lg" shadow="md">
  <Text>Card content</Text>
</Card>
```

### Keyboard Handling

**Keyboard is automatically handled by ScreenContainer!** No need for separate wrapper.

```typescript
import { ScreenContainer } from '@components';

<ScreenContainer scrollable={true}>
  {/* Your form content - keyboard auto-handled! */}
</ScreenContainer>;
```

### State Management

```typescript
import { useAppStore } from '@stores';

function MyComponent() {
  const user = useAppStore(state => state.user);
  const setUser = useAppStore(state => state.setUser);

  // Use state...
}
```

## Configuration

### Babel

Path aliases are configured in `babel.config.js` using `babel-plugin-module-resolver`.

### TypeScript

Path mappings are configured in `tsconfig.json`.

### Metro

Path aliases are also configured in `metro.config.js` for proper resolution.

## Notes

- Reanimated is configured and should be imported early in `index.js`
- Keyboard handling is set up to prevent content from being pushed out of view
- All components use the centralized theme system
- The app layout wrapper (`AppLayout`) applies to the entire app

## RENAME

- Để đổi tên app cho cả Android và iOS, mình đã:
- Thêm thư viện react-native-rename vào devDependencies trong package.json (dùng như một CLI tool).
- Do môi trường sandbox nên lệnh npm install bị chặn quyền; trên máy của bạn hãy tự chạy:

```
npm install
cd /Users/tanthuan/Documents/Workspace/person/mobile/Templatenpm install
```

- Sau khi cài xong, để đổi tên app (vd: My New App), chạy:

```
npx react-native-rename "My New App"
```

- Nếu muốn đổi luôn bundleId (Android) và bundle identifier (iOS), có thể:

```
npx react-native-rename "My New App" -b com.yourcompany.yourapp
```

- Sau khi rename xong, chạy lại:

```
npm run ios# hoặcnpm run android
```

# Form Validation Guide

Hệ thống validation form sử dụng **react-hook-form** và **yup** với hỗ trợ đa ngôn ngữ.

## Cài Đặt

Các thư viện đã được thêm vào `package.json`:

- `react-hook-form` - Form management
- `@hookform/resolvers` - Yup resolver
- `yup` - Schema validation

```bash
npm install
```

## Cách Sử Dụng

### 1. Sử dụng FormInput Component

`FormInput` là wrapper của `Input` component, tự động tích hợp với react-hook-form:

```typescript
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { FormInput, Button } from '@components';
import { useTranslation } from '@hooks';
import { getValidationSchema } from '@utils/validation';

interface FormData {
  email: string;
  password: string;
}

function MyForm() {
  const { t } = useTranslation();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(getValidationSchema(t)),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = (data: FormData) => {
    console.log(data);
  };

  return (
    <>
      <FormInput<FormData>
        name="email"
        control={control}
        errors={errors}
        label={t('input.email')}
        placeholder={t('input.enter_email')}
      />

      <FormInput<FormData>
        name="password"
        control={control}
        errors={errors}
        label={t('input.password')}
        secureTextEntry
        showPasswordToggle
      />

      <Button title={t('button.submit')} onPress={handleSubmit(onSubmit)} />
    </>
  );
}
```

### 2. Sử dụng useFormValidation Hook (Recommended)

Hook này tự động setup validation schema với i18n:

```typescript
import { useFormValidation } from '@hooks';
import { FormInput, Button } from '@components';
import { useTranslation } from '@hooks';

interface FormData {
  email: string;
  password: string;
}

function MyForm() {
  const { t } = useTranslation();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useFormValidation<FormData>({
    defaultValues: {
      email: '',
      password: '',
    },
    mode: 'onBlur', // Validate on blur
  });

  const onSubmit = async (data: FormData) => {
    // Handle form submission
    console.log(data);
  };

  return (
    <>
      <FormInput<FormData>
        name="email"
        control={control}
        errors={errors}
        label={t('input.email')}
      />

      <FormInput<FormData>
        name="password"
        control={control}
        errors={errors}
        label={t('input.password')}
        secureTextEntry
      />

      <Button
        title={t('button.submit')}
        onPress={handleSubmit(onSubmit)}
        loading={isSubmitting}
      />
    </>
  );
}
```

### 3. Sử dụng ListPagination

```
// Sử dụng hook infinite scroll để quản lý data và pagination
const {
data: posts,
refreshing,
loadingMore,
refresh,
loadMore,
reload,
} = useListPagination<Post>({
fetchData: params => postService.getMyPosts(params),
itemsKey: 'posts',
limit: 10,
autoLoad: true,
});

```

## Validation Schema

Validation schema được định nghĩa trong `src/utils/validation.ts`:

```typescript
interface FormData {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  phone: string;
}
```

### Các validation rules có sẵn:

- **email**: Required + valid email format
- **password**: Required + minimum 6 characters
- **confirmPassword**: Required + must match password
- **name**: Required
- **phone**: Required + 10-11 digits

## Tùy Chỉnh Validation Schema

Để thêm validation rules mới, sửa file `src/utils/validation.ts`:

```typescript
export const getValidationSchema = (t: (key: string) => string) => {
  return yup.object().shape({
    // Existing fields...
    customField: yup
      .string()
      .required(t('validation.required'))
      .min(3, t('validation.min_length', { length: 3 })),
  });
};
```

## Thêm Error Messages

Thêm error messages vào `src/locales/en.json` và `src/locales/vi.json`:

```json
{
  "validation": {
    "required": "This field is required",
    "invalid_email": "Invalid email address",
    "custom_error": "Custom error message"
  }
}
```

## Validation Modes

React-hook-form hỗ trợ các validation modes:

- `onBlur` (recommended): Validate khi field mất focus
- `onChange`: Validate mỗi khi giá trị thay đổi
- `onSubmit`: Chỉ validate khi submit
- `onTouched`: Validate sau lần đầu blur
- `all`: Validate trên tất cả events

```typescript
const { control } = useFormValidation({
  mode: 'onBlur', // Recommended for better UX
});
```

## Form State

React-hook-form cung cấp nhiều form state hữu ích:

```typescript
const {
  control,
  handleSubmit,
  formState: {
    errors, // Field errors
    isSubmitting, // Form is submitting
    isValid, // Form is valid
    isDirty, // Form has been modified
    touchedFields, // Fields that have been touched
  },
  reset, // Reset form
  watch, // Watch field values
} = useFormValidation();
```

## Example

Xem file `src/screens/Home/FormExample.tsx` để xem ví dụ đầy đủ về form validation.

## Best Practices

1. **Sử dụng `mode: 'onBlur'`** - Better UX, không validate quá sớm
2. **Type safety** - Luôn định nghĩa interface cho FormData
3. **i18n** - Sử dụng translation keys cho error messages
4. **Loading state** - Disable submit button khi `isSubmitting`
5. **Reset form** - Reset form sau khi submit thành công

# Hướng Dẫn Setup Template

## Tổng Quan

Template React Native hoàn chỉnh với tất cả các tính năng đã được cấu hình sẵn.

## Cài Đặt Dependencies

```bash
npm install
# hoặc
yarn install

# Cho iOS
cd ios && pod install && cd ..
```

## Cấu Trúc Thư Mục

```
src/
├── assets/          # Hình ảnh, icons, fonts
├── components/      # Components tái sử dụng
│   ├── Button/      # Button component với nhiều variants
│   ├── Input/       # Input với label, error handling
│   ├── Card/        # Card component với shadow
│   ├── ScreenContainer/ # Container với auto keyboard handling
│   ├── BottomSheet/ # Bottom sheet component
│   └── AppLayout/   # Layout wrapper cho toàn app
├── config/          # File cấu hình
│   ├── theme.ts     # Theme, colors, spacing, typography
│   ├── reanimated.ts # Cấu hình Reanimated
│   └── keyboard.ts  # Cấu hình keyboard
├── hooks/           # Custom React hooks
├── navigation/      # Setup navigation
├── screens/         # Các màn hình
├── stores/          # Zustand stores
├── types/           # TypeScript types
└── utils/           # Utility functions
```

## Path Aliases

Template đã cấu hình path aliases để import dễ dàng:

```typescript
import { Button } from '@components';
import { theme } from '@config/theme';
import { useAppStore } from '@stores';
import HomeScreen from '@screens/Home';
```

Các aliases có sẵn:

- `@assets` → `src/assets`
- `@components` → `src/components`
- `@config` → `src/config`
- `@stores` → `src/stores`
- `@utils` → `src/utils`
- `@screens` → `src/screens`
- `@navigation` → `src/navigation`
- `@hooks` → `src/hooks`
- `@types` → `src/types`

## Sử Dụng Theme

**⚠️ Quan trọng**: Luôn sử dụng `useTheme()` hook thay vì import trực tiếp `theme.colors` để đảm bảo UI tự động cập nhật khi theme thay đổi.

### Cách Sử Dụng Đúng

```typescript
import { useTheme } from '@hooks';
import { useMemo } from 'react';

// Define styles function outside component
const createStyles = (theme: ReturnType<typeof useTheme>) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
  },
  title: {
    ...theme.typography.h1,
    color: theme.colors.textPrimary,
  },
});

function MyScreen() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme.isDarkMode]);

  return <View style={styles.container}>...</View>;
}
```

### Available Theme Tokens

```typescript
const {
  colors, // Colors tự động adapt dark/light
  spacing, // xs, sm, md, lg, xl, xxl, xxxl
  fontSize, // xs, sm, md, base, lg, xl, 2xl, 3xl, 4xl, 5xl
  fontWeight, // thin, light, normal, medium, semibold, bold, ...
  typography, // h1, h2, h3, h4, h5, h6, body, bodySmall, caption, button
  borderRadius, // sm, md, lg, xl, 2xl, 3xl, full
  shadows, // sm, md, lg, xl
  navigationTheme, // React Navigation theme
  isDarkMode, // Current theme state
} = useTheme();
```

Xem phần [Theme System](#theme-system) ở trên để biết chi tiết và ví dụ đầy đủ.

## Components

### Button

```typescript
import { Button } from '@components';

<Button
  title="Click me"
  variant="primary" // primary | secondary | outline | ghost | danger
  size="medium" // small | medium | large
  loading={false}
  disabled={false}
  fullWidth={true}
  useGradient={true} // Sử dụng gradient cho primary/secondary
  onPress={() => {}}
/>;
```

### Input

```typescript
import { Input } from '@components';

<Input
  label="Email"
  placeholder="Enter your email"
  error="Invalid email"
  helperText="Helper text"
  leftIcon={<Icon />}
  rightIcon={<Icon />}
  secureTextEntry={true}
  showPasswordToggle={true}
/>;
```

### Card

```typescript
import { Card } from '@components';

<Card
  padding="md" // xs | sm | md | lg | xl
  shadow="md" // sm | md | lg | xl
  onPress={() => {}}
>
  <Text>Card content</Text>
</Card>;
```

### ScreenContainer - Auto Keyboard Handling

**ScreenContainer tự động xử lý keyboard khi `scrollable={true}`!** Bạn không cần wrapper riêng:

```typescript
import { ScreenContainer } from '@components';

// ✅ RECOMMENDED - Keyboard automatically handled
<ScreenContainer scrollable={true} edges={['top']}>
  <Input label="Email" />
  <Input label="Password" />
  <Button title="Submit" />
</ScreenContainer>

// For FlatList screens (no keyboard handling needed)
<ScreenContainer scrollable={false} hasBottomTab>
  <FlatList data={data} />
</ScreenContainer>

// Disable keyboard handling if needed
<ScreenContainer scrollable={true} keyboardAware={false}>
  <Content />
</ScreenContainer>
```

**Note**: `KeyboardAwareView` component still exists for backward compatibility but is no longer needed. Use `ScreenContainer` with `scrollable={true}` instead.

### BottomSheet

```typescript
import { AppBottomSheet } from '@components';

const [index, setIndex] = useState(-1);

<AppBottomSheet
  index={index}
  snapPoints={['25%', '50%', '90%']}
  onChange={setIndex}
  onClose={() => setIndex(-1)}
>
  <Text>Bottom sheet content</Text>
</AppBottomSheet>;
```

## State Management (Zustand)

```typescript
import { useAppStore } from '@stores';

function MyComponent() {
  // Lấy state
  const user = useAppStore(state => state.user);
  const isDarkMode = useAppStore(state => state.isDarkMode);

  // Lấy actions
  const setUser = useAppStore(state => state.setUser);
  const toggleTheme = useAppStore(state => state.toggleTheme);

  // Sử dụng
  return (
    <View>
      <Text>{user?.name}</Text>
      <Switch value={isDarkMode} onValueChange={toggleTheme} />
    </View>
  );
}
```

## Navigation

Navigation đã được setup với React Navigation:

```typescript
import { AppNavigator } from '@navigation';

// Trong App.tsx
<AppNavigator />;
```

Để thêm màn hình mới, chỉnh sửa `src/navigation/AppNavigator.tsx`.

## Keyboard Handling

**Keyboard tự động được xử lý bởi ScreenContainer!**

Khi `scrollable={true}` (default), ScreenContainer tự động:

- ✅ Scroll đến input đang focus khi keyboard xuất hiện
- ✅ Không đẩy content ra ngoài layout
- ✅ Hoạt động tốt trên cả iOS và Android
- ✅ Extra scroll height để input không bị che

```typescript
// ✅ Keyboard auto-handled cho forms
<ScreenContainer scrollable={true}>
  <FormInput name="email" />
  <FormInput name="password" />
</ScreenContainer>

// ✅ No keyboard handling cho FlatList
<ScreenContainer scrollable={false}>
  <FlatList />
</ScreenContainer>
```

**Không cần dùng `KeyboardAwareView` nữa!** ScreenContainer đã tích hợp sẵn.

## Reanimated

Reanimated đã được cấu hình và import sớm trong `index.js`.
Có thể sử dụng các animations từ Reanimated trong toàn bộ app.

## Normalize

Tất cả sizes, fonts, spacing đều sử dụng `react-native-normalize` để tự động scale theo màn hình.

## Lưu Ý

1. **Babel Plugin**: Đảm bảo đã cài `babel-plugin-module-resolver` trong devDependencies
2. **AsyncStorage**: Đã thêm `@react-native-async-storage/async-storage` cho Zustand persistence
3. **Reanimated**: Plugin đã được thêm vào babel.config.js
4. **Path Aliases**: Đã cấu hình trong babel.config.js, tsconfig.json và metro.config.js

## Chạy App

```bash
# iOS
npm run ios

# Android
npm run android

# Start Metro
npm start
```

## Tùy Chỉnh

### Thêm Component Mới

1. Tạo folder trong `src/components/`
2. Export từ `src/components/index.ts`
3. Sử dụng với `import { ComponentName } from '@components'`

### Thêm Screen Mới

1. Tạo folder trong `src/screens/`
2. Thêm vào navigation trong `src/navigation/AppNavigator.tsx`

### Thêm Store Mới

1. Tạo file trong `src/stores/`
2. Export từ `src/stores/index.ts`
3. Sử dụng với `import { useStore } from '@stores'`

# Loading & Toast Guide

Hệ thống Loading và Toast dùng chung cho toàn bộ dự án.

## Cài Đặt

Các component đã được thêm vào `App.tsx` và sẵn sàng sử dụng.

## Loading Component

### Cách Sử Dụng

Sử dụng hook `useLoading` để hiển thị/ẩn loading:

```typescript
import { useLoading } from '@hooks';

function MyComponent() {
  const { showLoading, hideLoading } = useLoading();

  const handleSubmit = async () => {
    showLoading('Đang xử lý...');
    try {
      await apiCall();
    } finally {
      hideLoading();
    }
  };

  return <Button title="Submit" onPress={handleSubmit} />;
}
```

### API

```typescript
const { showLoading, hideLoading, isLoading } = useLoading();

// Hiển thị loading với message
showLoading('Đang tải dữ liệu...');

// Hiển thị loading không có message
showLoading();

// Ẩn loading
hideLoading();

// Kiểm tra trạng thái loading
if (isLoading) {
  // Do something
}
```

## Toast Component

### Cách Sử Dụng

Sử dụng hook `useToast` để hiển thị toast:

```typescript
import { useToast } from '@hooks';

function MyComponent() {
  const { showSuccess, showError, showWarning, showInfo } = useToast();

  const handleSuccess = () => {
    showSuccess('Thành công!');
  };

  const handleError = () => {
    showError('Có lỗi xảy ra');
  };

  return (
    <>
      <Button title="Success" onPress={handleSuccess} />
      <Button title="Error" onPress={handleError} />
    </>
  );
}
```

### Toast Types

- **success** - Thành công (màu xanh lá)
- **error** - Lỗi (màu đỏ)
- **warning** - Cảnh báo (màu cam)
- **info** - Thông tin (màu xanh dương)

### API

```typescript
const {
  showToast,
  showSuccess,
  showError,
  showWarning,
  showInfo,
  hideToast,
  clearToasts,
} = useToast();

// Hiển thị toast với type cụ thể
showToast('Message', 'success', 3000);

// Hiển thị success toast
showSuccess('Thành công!');

// Hiển thị error toast
showError('Có lỗi xảy ra');

// Hiển thị warning toast
showWarning('Cảnh báo');

// Hiển thị info toast
showInfo('Thông tin');

// Ẩn toast cụ thể (cần id)
hideToast(toastId);

// Xóa tất cả toasts
clearToasts();
```

### Custom Duration

Mặc định toast tự động ẩn sau 3 giây. Bạn có thể tùy chỉnh:

```typescript
// Toast hiển thị 5 giây
showSuccess('Thành công!', 5000);

// Toast không tự động ẩn (duration = 0)
showError('Lỗi nghiêm trọng', 0);
```

## Ví Dụ Tích Hợp

### Với API Call

```typescript
import { useLoading, useToast } from '@hooks';

function MyComponent() {
  const { showLoading, hideLoading } = useLoading();
  const { showSuccess, showError } = useToast();

  const handleSubmit = async () => {
    showLoading('Đang gửi dữ liệu...');
    try {
      const result = await api.submitData();
      showSuccess('Gửi thành công!');
    } catch (error) {
      showError('Gửi thất bại. Vui lòng thử lại.');
    } finally {
      hideLoading();
    }
  };

  return <Button title="Submit" onPress={handleSubmit} />;
}
```

### Với Form Validation

```typescript
import { useFormValidation } from '@hooks';
import { useLoading, useToast } from '@hooks';

function MyForm() {
  const { control, handleSubmit } = useFormValidation();
  const { showLoading, hideLoading } = useLoading();
  const { showSuccess, showError } = useToast();

  const onSubmit = async (data: FormData) => {
    showLoading('Đang xử lý...');
    try {
      await api.submit(data);
      showSuccess('Thành công!');
    } catch (error) {
      showError('Có lỗi xảy ra');
    } finally {
      hideLoading();
    }
  };

  return (
    <Form>
      {/* Form fields */}
      <Button title="Submit" onPress={handleSubmit(onSubmit)} />
    </Form>
  );
}
```

## Best Practices

1. **Luôn hide loading trong finally block** để đảm bảo loading được ẩn dù có lỗi hay không
2. **Sử dụng message có ý nghĩa** cho loading để user biết đang làm gì
3. **Toast tự động ẩn** nên không cần manually hide trong hầu hết trường hợp
4. **Sử dụng đúng toast type** để user dễ nhận biết
5. **Không show quá nhiều toasts cùng lúc** - hệ thống tự động quản lý

## Component Location

- **Loading**: `src/components/Loading/index.tsx`
- **Toast**: `src/components/Toast/index.tsx`
- **Store**: `src/stores/uiStore.ts`
- **Hooks**: `src/hooks/useLoading.ts`, `src/hooks/useToast.ts`

Cả hai component đã được thêm vào `App.tsx` và sẵn sàng sử dụng toàn cục.
