# Lich AI Application Rules (Frontend & Backend)

These rules are strictly enforced for all AI agents working on the Lich AI project. Our goal is extreme consistency, modularity, and high performance.

---

## 🏗️ 1. Project-Wide Principles

- **DRY (Don't Repeat Yourself)**: Always check if a component, hook, utility, or service already exists before creating a new one.
- **Granular Naming**: Use the "Module/Action" naming pattern globally (e.g., `User/ProfileScreen`, `Auth/LoginController`).
- **Clean Separation**: Logic, Styling, and Validation MUST be separated into dedicated files for every major module/screen.

---

## ⚛️ 2. Frontend (LichAI) Rules

### 📁 Screen Folder Structure

Every screen MUST have its own folder with the following structure:

```
ScreenName/
├── [module].screen.tsx          # Main component and view logic
├── styles.ts          # Styles: createStyles(theme) với theme từ useTheme()
├── validation.ts      # Yup validation schemas
└── types.ts           # Local interfaces/types (if needed)
```

> [!IMPORTANT]
> Never write styles or validation schemas directly in `index.tsx`.

### 🎨 Styling Rules

- **Separate File**: All styles must reside in `styles.ts` using the `createStyles` pattern.
- **Theme Hook**: Luôn dùng `useTheme()` để lấy colors, spacing, typography (không import theme từ `@config/theme` cho màu/nền trong component).
- **Memoization**: Luôn dùng `useMemo(() => createStyles(theme), [theme.isDarkMode])` với `const theme = useTheme()`.

### 🪝 Component & Hook Reuse

- **Common Components**: Use `@components` (Button, Input, Card, ScreenContainer, etc.).
- **Data Fetching Hooks**: Use standardized hooks from `@hooks`:
  - `useObject`: For single object fetching/caching.
  - `useGetById`: For fetching by ID.
  - `useListPagination`: For infinite lists.
- **Services**: Use `@services` for all API calls (e.g., `userService`, `authService`).

### 📝 Validation

- **Separate File**: Validation schemas go in `validation.ts`.
- **i18n Support**: Pass the translation function `t` to the schema generator (e.g., `getValidationSchema(t)`).

---

## 🛠️ 3. Backend Rules

- **Aligned Structure**: Follow `controllers`, `services`, `models`, `routes`, `validations`, `types`.
- **Service Layer**: Business logic lives in Services (extending `BaseService`).
- **Standardized Responses**: Use `responseHandler` utils for all API outputs.
- **Validation**: Use Joi defined in `[module].validation.ts`.

---

## 🚀 4. AI Interaction Guidelines

- **Search First**: Before generating code, search for existing similar patterns in the codebase.
- **Refactor Mentality**: If you see legacy code not following these rules, refactor it as part of your task.
- **Consistent Types**: Always define proper TypeScript interfaces in `@types` or local `types.ts`.

## Project Overview

- **Tech Stack**: React Native, TypeScript, Zustand, React Navigation, React Hook Form, Yup
- **Architecture**: Feature-based with centralized services, hooks, and components
- **State Management**: Zustand with persistence
- **Styling**: Centralized theme system with dark/light mode support
- **i18n**: Multi-language support (vi, en)

---

## 🎯 Core Principles

### 1. ALWAYS Use Existing Infrastructure

- **NEVER** create duplicate utilities, hooks, or components
- **ALWAYS** check `@components`, `@hooks`, `@services`, `@utils` before creating new ones
- **REUSE** existing patterns and conventions

### 2. Path Aliases - MANDATORY

**ALWAYS** use path aliases for imports:

```typescript
// ✅ CORRECT - Use useTheme() for styling; theme from config only when needed for types
import { Button, Input, Card } from '@components';
import { useTheme, useTranslation } from '@hooks';
import { postService, authService } from '@services';
import { Post, User } from '@types';
// Chỉ import theme từ @config/theme khi cần type/static: import { theme as themeConfig } from '@config/theme'

// ❌ WRONG - Never use relative imports
import Button from '../../components/Button';
import { useTheme } from '../hooks/useTheme';

// ❌ WRONG - Theme cho màu/style phải lấy từ useTheme(), không import trực tiếp
import { theme } from '@config/theme';
// theme.colors.background trong component → không đổi theo dark/light
```

**Available Aliases:**

- `@components` → src/components
- `@hooks` → src/hooks
- `@services` → src/services
- `@config` → src/config
- `@stores` → src/stores
- `@screens` → src/screens
- `@navigation` → src/navigation
- `@utils` → src/utils
- `@types` → src/types
- `@assets` → src/assets

---

## 🎨 Theme System - CRITICAL RULES

### Rule #1: ALWAYS Use useTheme() Hook for Styling

**NEVER** import `theme` hoặc `theme.colors` từ `@config/theme` để dùng cho màu/spacing trong component. **ALWAYS** dùng hook `useTheme()` để lấy theme (colors, spacing, typography) — như vậy dark/light mode mới áp dụng đúng.

```typescript
// ✅ CORRECT - Adapts to dark/light mode automatically
import { useTheme } from '@hooks';
import { useMemo } from 'react';

const createStyles = (theme: ReturnType<typeof useTheme>) => ({
  container: {
    backgroundColor: theme.colors.background, // ✅ Auto adapts
    padding: theme.spacing.md,
  },
  text: {
    ...theme.typography.h1,
    color: theme.colors.textPrimary,
  },
});

function MyScreen() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme.isDarkMode]);

  return <View style={styles.container} />;
}

// ❌ WRONG - Won't adapt to dark/light mode
import { theme } from '@config/theme';
function MyScreen() {
  const styles = {
    container: { backgroundColor: theme.colors.background }, // Luôn light theme
  };
  return <View style={styles.container} />;
}
```

**Khi nào được import từ `@config/theme`?**

- Chỉ khi cần **type** (vd: `keyof typeof theme.spacing`) hoặc **hằng số không đổi theo mode** (vd: trong `useMemo` dùng `themeConfig.typography`, `themeConfig.borderRadius`).
- Import dạng: `import { theme as themeConfig } from '@config/theme'` để tránh nhầm với `const theme = useTheme()`.

### Rule #2: Define Styles Outside Component

```typescript
// ✅ CORRECT - Clean, maintainable
const createStyles = (theme: ReturnType<typeof useTheme>) => ({
  container: { flex: 1 },
  title: { ...theme.typography.h1 },
});

function MyScreen() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme.isDarkMode]);
}

// ❌ WRONG - Inline styles pollute component
function MyScreen() {
  return <View style={{ flex: 1, padding: 16 }} />;
}
```

### Rule #3: Use Theme Tokens (từ useTheme())

**ALWAYS** dùng theme tokens từ `useTheme()` thay vì hardcode. Trong ví dụ dưới, `theme` là kết quả của `const theme = useTheme()`:

```typescript
// ✅ CORRECT
const theme = useTheme();
// Trong createStyles(theme) hoặc style object:
{
  padding: theme.spacing.md,          // Not: padding: 16
  fontSize: theme.fontSize.lg,        // Not: fontSize: 18
  borderRadius: theme.borderRadius.lg, // Not: borderRadius: 12
  fontWeight: theme.fontWeight.bold,   // Not: fontWeight: '700'
  ...theme.shadows.md,                 // Not: custom shadow values
  ...theme.typography.h1,              // Not: custom typography
}

// ❌ WRONG - Hardcoded values
{
  padding: 16,
  fontSize: 18,
  borderRadius: 12,
}
```

---

## 🧩 Components - Usage Rules

### Available Components (ALWAYS Check These First)

#### Form Components

```typescript
// FormInput - For forms with validation
<FormInput<FormData>
  name="email"
  control={control}
  errors={errors}
  label={t('input.email')}
/>

// Input - For standalone inputs
<Input
  label="Email"
  placeholder="Enter email"
  error="Error message"
  leftIcon={<Icon />}
  rightIcon={<Icon />}
/>

// FormInputPrice - For currency inputs
<FormInputPrice<FormData>
  name="price"
  control={control}
  errors={errors}
/>
```

#### UI Components

```typescript
// Button - All variants available
<Button
  title="Submit"
  variant="primary" // primary | secondary | outline | ghost | danger
  size="medium"     // small | medium | large
  loading={isLoading}
  fullWidth
  onPress={handleSubmit}
/>

// Card - Consistent card styling
<Card padding="md" shadow="md" onPress={() => {}}>
  <Text>Content</Text>
</Card>

// Icon - Lucide icons wrapper (theme từ useTheme())
const theme = useTheme();
<Icon name={Search} size={20} color={theme.colors.primary} />

// Image - Optimized image component
<Image source={{ uri }} style={styles.image} resizeMode="cover" />
```

#### Layout Components

```typescript
// ScreenContainer - Wraps all screens with auto keyboard handling
<ScreenContainer
  edges={['top']}
  scrollable={true}          // Auto enables keyboard aware
  hasBottomTab
  contentStyle={styles.container}
>
  {/* Screen content - keyboard automatically handled! */}
  <FormInput />
  <Button />
</ScreenContainer>

// For FlatList screens (non-scrollable)
<ScreenContainer
  scrollable={false}          // No keyboard handling needed
  hasBottomTab
>
  <FlatList data={data} />
</ScreenContainer>

// TabView - Tab navigation in screens
<TabView tabs={tabs} />
```

---

## 🪝 Hooks - ALWAYS Use These

### Core Hooks (Use Instead of Creating New Ones)

```typescript
// Theme Hook - MANDATORY for all screens
const theme = useTheme(); // Returns colors, spacing, typography, etc.

// Translation Hook
const { t } = useTranslation();
const text = t('key.path'); // Use keys, not hardcoded text

// Form Validation Hook
const { control, handleSubmit, formState } = useFormValidation<FormData>({
  defaultValues: { email: '' },
});

// List Pagination Hook - For infinite scroll lists
const {
  data: posts,
  refreshing,
  loadingMore,
  refresh,
  loadMore,
  reload,
} = useListPagination<Post>({
  fetchData: params => postService.getPosts(params),
  itemsKey: 'posts',
  limit: 10,
  autoLoad: true,
});

// Loading Hook - Global loading indicator
const { showLoading, hideLoading, isLoading } = useLoading();

// Toast Hook - Global toast notifications
const { showSuccess, showError, showWarning, showInfo } = useToast();
```

### Caching Rules for Data Hooks (`useObject`, `useGetById`)

- **Mặc định KHÔNG cache**: Nếu không truyền `cacheKey` thì hook luôn gọi API bình thường, không đọc/ghi cache.
- **Chỉ cache khi có `cacheKey`**:

  - `useObject`:

    - Cache theo `cacheKey` + `userId` + ngày hiện tại (YYYY-MM-DD).
    - Ví dụ:

      ```ts
      // ✅ Có cache (mỗi user chỉ gọi 1 lần/ngày)
      const { data: aiBriefing } = useObject<AIBriefing>({
        fetchData: () => aiFeaturesService.getDailyBriefing(),
        dataKey: 'data',
        cacheKey: 'dailyBriefing',
      });

      // ✅ Không cache (luôn gọi API)
      const { data: calendarInfo } = useObject<CalendarInfo>({
        fetchData: () => calendarService.getCalendarInfo(),
        dataKey: 'data',
      });
      ```

  - `useGetById`:
    - Dùng `cacheKey` trực tiếp **hoặc** `cacheKeyPrefix` để auto tạo key: `${cacheKeyPrefix}_${id}`.
  - `useListPagination`:
    - Chỉ cache **page 1**, lưu `{ items, pagination }`.

- **`skipCache`**:
  - Nếu `skipCache = true` → **không đọc cache**, luôn gọi API mới, nhưng nếu có `cacheKey` vẫn ghi đè cache.
  - `refresh()` trong các hook luôn **force reload, bỏ qua cache**, bất kể `skipCache`.

---

## 🌐 API Calls - Service Pattern

### ALWAYS Use Services (Never Direct API Calls)

```typescript
// ✅ CORRECT - Use existing services
import { postService, authService, userService } from '@services';

const fetchPosts = async () => {
  const response = await postService.getPosts({ page: 1, limit: 10 });
  return response.data;
};

// ❌ WRONG - Don't create direct API calls
const response = await fetch('/api/posts');
```

### Service Pattern Example

```typescript
// When creating new services, follow this pattern:
export const myService = {
  getItems: (params: GetParams) => api.get<MyType>('/endpoint', { params }),

  getItem: (id: string) => api.get<MyType>(`/endpoint/${id}`),

  createItem: (data: CreateData) => api.post<MyType>('/endpoint', data),

  updateItem: (id: string, data: UpdateData) =>
    api.put<MyType>(`/endpoint/${id}`, data),

  deleteItem: (id: string) => api.delete(`/endpoint/${id}`),
};
```

---

## 📝 Form Handling Rules

### ALWAYS Use React Hook Form Pattern

```typescript
// ✅ CORRECT - Complete form pattern
import { useFormValidation } from '@hooks';
import { FormInput, Button } from '@components';

interface FormData {
  email: string;
  password: string;
}

function MyForm() {
  const { t } = useTranslation();
  const { showLoading, hideLoading } = useLoading();
  const { showSuccess, showError } = useToast();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useFormValidation<FormData>({
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: FormData) => {
    showLoading(t('common.loading'));
    try {
      await authService.login(data);
      showSuccess(t('auth.login_success'));
    } catch (error: any) {
      showError(error.message);
    } finally {
      hideLoading();
    }
  };

  return (
    <ScreenContainer scrollable={true}>
      {' '}
      {/* Auto keyboard handling! */}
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
    </ScreenContainer>
  );
}
```

---

## 📜 List Screens Pattern

### ALWAYS Use useListPagination for Lists

```typescript
// ✅ CORRECT - Complete list pattern
import { useListPagination, useTheme } from '@hooks';
import { postService } from '@services';
import type { Post } from '@types';

function PostsScreen() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme.isDarkMode]);

  const {
    data: posts,
    refreshing,
    refresh,
    loadMore,
  } = useListPagination<Post>({
    fetchData: params => postService.getPosts(params),
    itemsKey: 'posts',
    limit: 10,
    autoLoad: true,
  });

  const renderItem = useCallback(
    ({ item }: { item: Post }) => (
      <Card onPress={() => navigation.navigate('Detail', { id: item._id })}>
        <Text>{item.title}</Text>
      </Card>
    ),
    [],
  );

  return (
    <ScreenContainer>
      <FlatList
        data={posts}
        renderItem={renderItem}
        keyExtractor={item => item._id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
      />
    </ScreenContainer>
  );
}
```

---

## 🎭 State Management - Zustand

### Use Zustand Stores

```typescript
// ✅ CORRECT - Use existing stores
import { useAppStore } from '@stores/appStore';
import { useUiStore } from '@stores/uiStore';

function MyComponent() {
  // Select only what you need
  const user = useAppStore(state => state.user);
  const setUser = useAppStore(state => state.setUser);
  const isDarkMode = useAppStore(state => state.isDarkMode);
  const toggleTheme = useAppStore(state => state.toggleTheme);
}
```

---

## 🌍 i18n Rules

### ALWAYS Use Translation Keys

```typescript
// ✅ CORRECT
const { t } = useTranslation();
<Text>{t('screen.title')}</Text>
<Button title={t('button.submit')} />

// ❌ WRONG - No hardcoded text
<Text>Hello World</Text>
<Button title="Submit" />
```

### Add New Translations

When adding new text, add to both `src/locales/vi.json` and `src/locales/en.json`:

```json
{
  "screen": {
    "title": "Tiêu đề",
    "new_key": "Văn bản mới"
  }
}
```

---

## ⚡ Performance Optimization

### 1. Use useCallback for Functions

```typescript
// ✅ CORRECT
const handlePress = useCallback(() => {
  navigation.navigate('Screen');
}, [navigation]);

// ❌ WRONG - Creates new function on every render
const handlePress = () => {
  navigation.navigate('Screen');
};
```

### 2. Use useMemo for Expensive Calculations

```typescript
// ✅ CORRECT
const styles = useMemo(() => createStyles(theme), [theme.isDarkMode]);
const filteredData = useMemo(() => data.filter(item => item.active), [data]);

// ❌ WRONG
const styles = createStyles(theme); // Recreates every render
```

### 3. Use React.memo for Components

```typescript
// ✅ CORRECT - For components with props
export const MyComponent = React.memo(({ data }: Props) => {
  return <View>{data}</View>;
});
```

---

## 🔒 TypeScript Rules

### 1. ALWAYS Define Interfaces

```typescript
// ✅ CORRECT
interface UserData {
  name: string;
  email: string;
}

const user: UserData = { name: 'John', email: 'john@example.com' };

// ❌ WRONG - Using 'any'
const user: any = { name: 'John' };
```

### 2. Use Type Imports

```typescript
// ✅ CORRECT
import type { Post, User, Transaction } from '@types';

// ❌ WRONG
import { Post, User } from '@types'; // If only using as types
```

### 3. Generic Components

```typescript
// ✅ CORRECT - Type-safe form inputs
<FormInput<FormData> name="email" control={control} errors={errors} />
```

---

## 🎯 Screen Structure Template

### ALWAYS Follow This Structure

```typescript
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';

import { Button, Card, ScreenContainer } from '@components';
import { useTheme, useTranslation, useListPagination } from '@hooks';
import { postService } from '@services';
import type { Post } from '@types';

// 1. Styles function outside component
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

// 2. Props interface
interface MyScreenProps {
  navigation: any;
  route: any;
}

// 3. Component
export default function MyScreen({ navigation }: MyScreenProps) {
  // 3.1. Hooks
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme.isDarkMode]);

  // 3.2. State
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  // 3.3. Data fetching
  const { data, refreshing, refresh, loadMore } = useListPagination<Post>({
    fetchData: params => postService.getPosts(params),
    itemsKey: 'posts',
    limit: 10,
    autoLoad: true,
  });

  // 3.4. Callbacks
  const handleItemPress = useCallback(
    (id: string) => {
      navigation.navigate('Detail', { id });
    },
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Post }) => (
      <Card onPress={() => handleItemPress(item._id)}>
        <Text style={styles.title}>{item.title}</Text>
      </Card>
    ),
    [handleItemPress, styles.title],
  );

  // 3.5. Effects
  useEffect(() => {
    // Component mount logic
  }, []);

  // 3.6. Render
  return (
    <ScreenContainer edges={['top']} scrollable={false}>
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={item => item._id}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
      />
    </ScreenContainer>
  );
}
```

---

## 🚫 Common Mistakes to AVOID

### ❌ NEVER Do These:

1. **Import theme/colors trực tiếp cho styling**

   ```typescript
   import { theme } from '@config/theme';
   import { colors } from '@config/theme';
   // Trong component: theme.colors.background, colors.primary → ❌ WRONG
   // Màu/nền sẽ không đổi theo dark/light. Luôn dùng: const theme = useTheme();
   ```

2. **Use inline styles with hardcoded values**

   ```typescript
   <View style={{ padding: 16 }} /> // ❌ WRONG
   ```

3. **Create custom hooks for existing functionality**

   ```typescript
   // ❌ WRONG - useListPagination already exists
   const useMyPagination = () => { ... }
   ```

4. **Direct API calls instead of services**

   ```typescript
   fetch('/api/posts'); // ❌ WRONG
   ```

5. **Hardcoded text instead of translations**

   ```typescript
   <Text>Hello</Text> // ❌ WRONG
   ```

6. **Create duplicate components**

   ```typescript
   // ❌ WRONG - Button component already exists
   const MyButton = () => { ... }
   ```

7. **Forget keyboard handling for forms**

   ```typescript
   // ❌ WRONG - scrollable=false for forms
   <ScreenContainer scrollable={false}>
     <Input />
   </ScreenContainer>

   // ✅ CORRECT - scrollable=true for auto keyboard handling
   <ScreenContainer scrollable={true}>
     <Input />
   </ScreenContainer>
   ```

---

## ✅ Checklist Before Committing

- [ ] Using path aliases (@components, @hooks, etc.)
- [ ] Using useTheme() hook for all styling
- [ ] Using theme tokens (spacing, colors, typography)
- [ ] Using translation keys (t()) for all text
- [ ] Using existing components/hooks/services
- [ ] Defining styles outside component
- [ ] Using useMemo for styles
- [ ] Using useCallback for functions passed as props
- [ ] Using TypeScript interfaces
- [ ] Following screen structure template
- [ ] Using ScreenContainer for all screens (auto keyboard handling)
- [ ] Using ScreenContainer scrollable=true for forms
- [ ] Using useListPagination for lists
- [ ] Using service layer for API calls
- [ ] Adding loading/error handling with useLoading/useToast

---

## 📚 Quick Reference

### Most Common Imports

```typescript
// Almost every screen needs these
import { useTheme, useTranslation } from '@hooks';
import { Button, Card, Input, ScreenContainer } from '@components';
import { useMemo, useCallback } from 'react';
```

### Most Common Patterns

1. **Screen**: ScreenContainer + useTheme + useMemo styles
2. **Form**: ScreenContainer (scrollable=true) + FormInput + useFormValidation
3. **List**: ScreenContainer (scrollable=false) + FlatList + useListPagination
4. **API Call**: service + useLoading + useToast

---

## 🎓 Learning Resources

- **Theme System**: `src/config/theme.ts` (định nghĩa màu/spacing). Trong component/screen luôn dùng `useTheme()` từ `@hooks` để lấy theme (colors, spacing, typography) cho dark/light đúng.
- **Components**: See `src/components/` folder
- **Hooks**: See `src/hooks/` folder
- **Services**: See `src/services/` folder
- **Examples**: See existing screens in `src/screens/`

---

## 💡 When in Doubt

1. **Check existing code** - Look at similar screens/components
2. **Use existing patterns** - Don't reinvent the wheel
3. **Ask about infrastructure** - Check if utility/hook/component exists
4. **Follow TypeScript** - Use proper types and interfaces
5. **Think performance** - Use useMemo, useCallback appropriately

---

**Remember**: The goal is **consistency, reusability, and maintainability**. Always check what exists before creating something new!
