# Select Components

Hai component Select được tối ưu hiệu suất với BottomSheet và FlatList.

## Components

### 1. **Select** - Cho dữ liệu tĩnh (object array)

### 2. **SelectAsync** - Cho dữ liệu từ API với pagination

---

## 1. Select Component

Component select cho dữ liệu có sẵn (static data).

### Tính năng

- ✅ Dữ liệu tĩnh (object array)
- ✅ Search/filter nhanh
- ✅ Virtual scrolling với FlatList
- ✅ Single selection
- ✅ Clear button
- ✅ Custom render option
- ✅ Tối ưu với useMemo, useCallback

### Props

| Prop                | Type                                | Required | Default              | Description                        |
| ------------------- | ----------------------------------- | -------- | -------------------- | ---------------------------------- |
| `options`           | `T[]`                               | ✅       | -                    | Danh sách dữ liệu                  |
| `labelField`        | `keyof T \| (item: T) => string`    | ❌       | `'name'`             | Field để hiển thị                  |
| `valueField`        | `keyof T \| (item: T) => any`       | ❌       | `'id'`               | Field để lấy giá trị               |
| `value`             | `any`                               | ❌       | -                    | Giá trị đã chọn                    |
| `onSelect`          | `(value, option) => void`           | ✅       | -                    | Callback khi chọn                  |
| `searchable`        | `boolean`                           | ❌       | `true`               | Cho phép search                    |
| `searchPlaceholder` | `string`                            | ❌       | `'Tìm kiếm...'`      | Placeholder search                 |
| `clearable`         | `boolean`                           | ❌       | `true`               | Cho phép clear                     |
| `disabled`          | `boolean`                           | ❌       | `false`              | Disable select                     |
| `emptyMessage`      | `string`                            | ❌       | `'Không có dữ liệu'` | Message khi empty                  |
| `renderOption`      | `(option, isSelected) => ReactNode` | ❌       | -                    | Custom render option               |
| ...InputProps       | -                                   | ❌       | -                    | Các props khác của Input component |

### Ví dụ sử dụng

#### Basic Usage

```tsx
import { Select } from '@components';
import { useState } from 'react';

const countries = [
  { id: 1, name: 'Vietnam', code: 'VN' },
  { id: 2, name: 'USA', code: 'US' },
  { id: 3, name: 'Japan', code: 'JP' },
];

function MyScreen() {
  const [selectedCountryId, setSelectedCountryId] = useState<number>();

  return (
    <Select
      label="Quốc gia"
      placeholder="Chọn quốc gia"
      options={countries}
      labelField="name"
      valueField="id"
      value={selectedCountryId}
      onSelect={(value, option) => {
        setSelectedCountryId(value);
        console.log('Selected:', option.data);
      }}
      searchable
      clearable
    />
  );
}
```

#### Custom Label/Value Field

```tsx
const users = [
  { userId: '1', fullName: 'Nguyen Van A', email: 'a@example.com' },
  { userId: '2', fullName: 'Tran Thi B', email: 'b@example.com' },
];

<Select
  label="Người dùng"
  options={users}
  labelField="fullName"
  valueField="userId"
  value={selectedUserId}
  onSelect={value => setSelectedUserId(value)}
/>;
```

#### Custom Label Function

```tsx
const products = [
  { id: 1, name: 'iPhone 15', price: 25000000 },
  { id: 2, name: 'Samsung S24', price: 20000000 },
];

<Select
  label="Sản phẩm"
  options={products}
  labelField={item => `${item.name} - ${item.price.toLocaleString()}đ`}
  valueField="id"
  value={selectedProductId}
  onSelect={(value, option) => {
    setSelectedProductId(value);
    console.log('Product:', option.data);
  }}
/>;
```

#### Custom Render Option

```tsx
<Select
  label="User"
  options={users}
  labelField="fullName"
  valueField="userId"
  value={selectedUserId}
  onSelect={value => setSelectedUserId(value)}
  renderOption={(option, isSelected) => (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Image
        source={{ uri: option.data.avatar }}
        style={{ width: 40, height: 40, borderRadius: 20 }}
      />
      <View style={{ marginLeft: 12 }}>
        <Text style={{ fontWeight: isSelected ? '600' : '400' }}>
          {option.data.fullName}
        </Text>
        <Text style={{ fontSize: 12, color: '#666' }}>{option.data.email}</Text>
      </View>
    </View>
  )}
/>
```

---

## 2. SelectAsync Component

Component select cho dữ liệu từ API với pagination và search.

### Tính năng

- ✅ Fetch data từ API
- ✅ Pagination (load more on scroll)
- ✅ Search với debounce
- ✅ Virtual scrolling với FlatList
- ✅ Loading states
- ✅ Single selection
- ✅ Clear button
- ✅ Custom render option
- ✅ Dependencies reload
- ✅ Tối ưu performance

### Props

| Prop                | Type                                | Required | Default              | Description                        |
| ------------------- | ----------------------------------- | -------- | -------------------- | ---------------------------------- |
| `fetchData`         | `(params) => Promise<Response>`     | ✅       | -                    | Hàm fetch API                      |
| `itemsKey`          | `string`                            | ❌       | `'data'`             | Key chứa array trong response      |
| `labelField`        | `keyof T \| (item: T) => string`    | ❌       | `'name'`             | Field để hiển thị                  |
| `valueField`        | `keyof T \| (item: T) => any`       | ❌       | `'id'`               | Field để lấy giá trị               |
| `pageSize`          | `number`                            | ❌       | `20`                 | Số items mỗi page                  |
| `value`             | `any`                               | ❌       | -                    | Giá trị đã chọn                    |
| `onSelect`          | `(value, option) => void`           | ✅       | -                    | Callback khi chọn                  |
| `searchable`        | `boolean`                           | ❌       | `true`               | Cho phép search                    |
| `searchDebounce`    | `number`                            | ❌       | `500`                | Debounce time (ms)                 |
| `searchPlaceholder` | `string`                            | ❌       | `'Tìm kiếm...'`      | Placeholder search                 |
| `clearable`         | `boolean`                           | ❌       | `true`               | Cho phép clear                     |
| `disabled`          | `boolean`                           | ❌       | `false`              | Disable select                     |
| `emptyMessage`      | `string`                            | ❌       | `'Không có dữ liệu'` | Message khi empty                  |
| `loadingMessage`    | `string`                            | ❌       | `'Đang tải...'`      | Message khi loading                |
| `dependencies`      | `any[]`                             | ❌       | `[]`                 | Dependencies để reload             |
| `renderOption`      | `(option, isSelected) => ReactNode` | ❌       | -                    | Custom render option               |
| ...InputProps       | -                                   | ❌       | -                    | Các props khác của Input component |

### API Response Format

API của bạn cần trả về format:

```typescript
{
  data: {
    [itemsKey]: T[],  // Array items
    pagination: {     // Optional
      page: number,
      totalPage: number,
      total?: number
    }
  }
}
```

### Ví dụ sử dụng

#### Basic Usage

```tsx
import { SelectAsync } from '@components';
import { userService } from '@services';
import { useState } from 'react';

function MyScreen() {
  const [selectedUserId, setSelectedUserId] = useState<string>();

  return (
    <SelectAsync
      label="Chọn User"
      placeholder="Chọn một user"
      fetchData={params => userService.getUsers(params)}
      itemsKey="users"
      labelField="name"
      valueField="id"
      pageSize={20}
      value={selectedUserId}
      onSelect={(value, option) => {
        setSelectedUserId(value);
        console.log('Selected user:', option.data);
      }}
      searchable
      searchDebounce={500}
    />
  );
}
```

#### API Service Example

```typescript
// services/user.service.ts
export const userService = {
  getUsers: async (params: {
    page: number;
    limit: number;
    search?: string;
  }) => {
    const response = await api.get('/users', { params });
    return response; // { data: { users: [...], pagination: {...} } }
  },
};
```

#### With Dependencies (Reload when filter changes)

```tsx
const [categoryId, setCategoryId] = useState<string>();
const [selectedProductId, setSelectedProductId] = useState<string>();

<SelectAsync
  label="Sản phẩm"
  fetchData={params => productService.getProducts({ ...params, categoryId })}
  itemsKey="products"
  labelField="name"
  valueField="id"
  value={selectedProductId}
  onSelect={value => setSelectedProductId(value)}
  dependencies={[categoryId]} // Reload when categoryId changes
/>;
```

#### Custom Display

```tsx
<SelectAsync
  label="Bài viết"
  fetchData={params => postService.getPosts(params)}
  itemsKey="posts"
  labelField={item => item.title}
  valueField="id"
  value={selectedPostId}
  onSelect={(value, option) => {
    setSelectedPostId(value);
  }}
  renderOption={(option, isSelected) => (
    <View>
      <Text style={{ fontWeight: isSelected ? '600' : '400' }}>
        {option.data.title}
      </Text>
      <Text style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
        {option.data.author} • {option.data.createdAt}
      </Text>
    </View>
  )}
  pageSize={15}
  searchable
  searchDebounce={300}
/>
```

#### Disable Search

```tsx
<SelectAsync
  label="Category"
  fetchData={params => categoryService.getCategories(params)}
  itemsKey="categories"
  labelField="name"
  valueField="id"
  value={selectedCategoryId}
  onSelect={value => setSelectedCategoryId(value)}
  searchable={false}
  pageSize={10}
/>
```

---

## Performance Tips

### 1. **Tối ưu FlatList**

- Đã sử dụng `initialNumToRender`, `maxToRenderPerBatch`, `windowSize`
- `removeClippedSubviews` để giảm memory
- `keyExtractor` stable
- `renderItem` với useCallback

### 2. **Tối ưu Search**

- Debounce search input (default 500ms)
- Có thể tùy chỉnh với prop `searchDebounce`

### 3. **Tối ưu Re-render**

- UseMemo cho filtered data
- UseCallback cho handlers
- Chỉ re-render khi cần thiết

### 4. **Load More Optimization**

- `onEndReachedThreshold={0.3}` - trigger sớm
- Check `loading`, `loadingMore`, `hasMore` trước khi load
- Prevent duplicate API calls với `isLoadingRef`

---

## Common Use Cases

### 1. Chọn User

```tsx
<SelectAsync
  label="Người dùng"
  fetchData={userService.getUsers}
  itemsKey="users"
  labelField="fullName"
  valueField="userId"
  value={userId}
  onSelect={val => setUserId(val)}
/>
```

### 2. Chọn Country (Static)

```tsx
<Select
  label="Quốc gia"
  options={COUNTRIES}
  labelField="name"
  valueField="code"
  value={countryCode}
  onSelect={val => setCountryCode(val)}
/>
```

### 3. Chọn Category với subcategory

```tsx
<SelectAsync
  label="Danh mục"
  fetchData={params =>
    categoryService.getCategories({
      ...params,
      parentId: selectedParentId,
    })
  }
  itemsKey="categories"
  labelField="name"
  valueField="id"
  value={categoryId}
  onSelect={val => setCategoryId(val)}
  dependencies={[selectedParentId]}
/>
```

### 4. Chọn Product với custom display

```tsx
<SelectAsync
  label="Sản phẩm"
  fetchData={productService.getProducts}
  itemsKey="products"
  labelField={item => `${item.name} - ${formatPrice(item.price)}`}
  valueField="id"
  value={productId}
  onSelect={(val, opt) => {
    setProductId(val);
    setProductName(opt.data.name);
    setProductPrice(opt.data.price);
  }}
  renderOption={(opt, isSelected) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={{ fontWeight: isSelected ? '600' : '400' }}>
        {opt.data.name}
      </Text>
      <Text style={{ color: isSelected ? '#0066FF' : '#666' }}>
        {formatPrice(opt.data.price)}
      </Text>
    </View>
  )}
/>
```

---

## Troubleshooting

### Search không hoạt động

- Đảm bảo API của bạn hỗ trợ param `search`
- Check API có return đúng format không

### Load more không trigger

- Check API có return `pagination.totalPage` không
- Verify `itemsKey` prop đúng với response structure

### Performance issues với large list

- Giảm `pageSize` xuống (10-15 items)
- Sử dụng `renderOption` đơn giản
- Tránh nested components phức tạp trong renderOption

### Value không hiển thị sau khi chọn

- SelectAsync: Đảm bảo value prop đúng với valueField
- Component tự động lưu selected item để hiển thị

---

## TypeScript Support

Cả 2 components đều support generic types:

```tsx
interface User {
  userId: string;
  fullName: string;
  email: string;
}

// Select with type
<Select<User>
  options={users}
  labelField="fullName"
  valueField="userId"
  value={selectedUserId}
  onSelect={(value, option) => {
    // option.data có type User
    console.log(option.data.email);
  }}
/>

// SelectAsync with type
<SelectAsync<User>
  fetchData={userService.getUsers}
  itemsKey="users"
  labelField="fullName"
  valueField="userId"
  value={selectedUserId}
  onSelect={(value, option) => {
    // option.data có type User
    console.log(option.data.email);
  }}
/>
```

---

## Summary

**Select** - Dùng khi:

- Dữ liệu có sẵn (< 1000 items)
- Không cần load từ API
- Data ít thay đổi

**SelectAsync** - Dùng khi:

- Dữ liệu từ API
- Cần pagination
- Data lớn hoặc thường xuyên thay đổi
- Cần search server-side

Cả 2 components đều:

- ✅ Tối ưu performance
- ✅ Dễ sử dụng
- ✅ Flexible props
- ✅ TypeScript support
- ✅ Responsive UI

```json
import { FormSelect } from '@components';

const options = [
  { id: 1, name: 'Option 1' },
  { id: 2, name: 'Option 2' },
];

<FormSelect
  name="optionId"
  control={control}
  errors={errors}
  label="Chọn option"
  options={options}
  labelField="name"
  valueField="id"
/>

```

```json
import { FormSelectAsync } from '@components';

interface FormData {
  userId: string;
  categoryId: string;
}

const { control, formState: { errors } } = useForm<FormData>();

// Ví dụ với User Service
<FormSelectAsync
  name="userId"
  control={control}
  errors={errors}
  label="Chọn User"
  fetchData={async (params) => {
    const response = await userService.getUsers({
      page: params.page,
      limit: params.limit,
      search: params.search,
    });
    return {
      data: {
        users: response.data.users,
        pagination: response.data.pagination,
      },
    };
  }}
  itemsKey="users"
  labelField="name"
  valueField="id"
  searchable
  pageSize={20}
/>

// Ví dụ với Category Service
<FormSelectAsync
  name="categoryId"
  control={control}
  errors={errors}
  label="Chọn Danh mục"
  fetchData={(params) => categoryService.getCategories(params)}
  itemsKey="categories"
  labelField="name"
  valueField="id"
  dependencies={[someDependency]} // Reload khi dependency thay đổi
/>

```
