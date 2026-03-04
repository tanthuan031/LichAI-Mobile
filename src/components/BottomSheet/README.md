# Bottom Sheet Component

Một hệ thống bottom sheet đơn giản, hiệu quả và dễ sử dụng cho React Native app.

## ✨ Features

- ✅ **Single Modal Screen**: Chỉ một screen modal duy nhất cho tất cả bottom sheets
- ✅ **Clean API**: Đăng ký và sử dụng bottom sheet với API đơn giản
- ✅ **Auto Cleanup**: Tự động cleanup khi component unmount (no memory leaks)
- ✅ **Dynamic Height**: Hỗ trợ custom height với px, %, hoặc 'auto'
- ✅ **Type Safe**: Full TypeScript support
- ✅ **Performance Optimized**: Sử dụng Zustand store và React hooks optimization
- ✅ **Backdrop Dismiss**: Click backdrop để đóng
- ✅ **Custom Content**: Render bất kỳ React component nào

## 📦 Installation

Components đã có sẵn trong project:

- `src/components/BottomSheet/index.tsx` - Component và hook
- `src/screens/BottomSheetScreen.tsx` - Modal screen
- `src/stores/bottomSheetStore.ts` - Zustand store

## 🚀 Usage

### 1. Basic Usage

```tsx
import { BottomSheet, useBottomSheet } from '@components/BottomSheet';

function MyScreen() {
  const { openBottomSheet, closeBottomSheet } = useBottomSheet();

  return (
    <>
      {/* Đăng ký bottom sheet */}
      <BottomSheet id="my-sheet" title="My Title">
        <View>
          <Text>Content here</Text>
          <Button onPress={closeBottomSheet}>Close</Button>
        </View>
      </BottomSheet>

      {/* Mở bottom sheet */}
      <Button onPress={() => openBottomSheet('my-sheet')}>Open Sheet</Button>
    </>
  );
}
```

### 2. Custom Height

```tsx
{
  /* 70% màn hình */
}
<BottomSheet id="sheet1" maxHeight="70%">
  <Content />
</BottomSheet>;

{
  /* 500px */
}
<BottomSheet id="sheet2" maxHeight={500}>
  <Content />
</BottomSheet>;

{
  /* Auto (default: 90%) */
}
<BottomSheet id="sheet3" maxHeight="auto">
  <Content />
</BottomSheet>;
```

### 3. Hide Close Button

```tsx
<BottomSheet id="sheet" showCloseButton={false}>
  <Content />
</BottomSheet>
```

### 4. Đóng từ bên trong content

```tsx
function MyForm() {
  const { closeBottomSheet } = useBottomSheet();

  const handleSubmit = () => {
    // ... submit logic
    closeBottomSheet(); // Đóng bottom sheet
  };

  return (
    <View>
      <TextInput />
      <Button onPress={handleSubmit}>Submit</Button>
    </View>
  );
}

// Sử dụng
<BottomSheet id="form" title="User Form">
  <MyForm />
</BottomSheet>;
```

### 5. Multiple Bottom Sheets

```tsx
function MyScreen() {
  const { openBottomSheet } = useBottomSheet();

  return (
    <>
      {/* Đăng ký nhiều bottom sheets */}
      <BottomSheet id="filter" title="Filters">
        <FilterForm />
      </BottomSheet>

      <BottomSheet id="sort" title="Sort By">
        <SortOptions />
      </BottomSheet>

      <BottomSheet id="share" title="Share">
        <ShareOptions />
      </BottomSheet>

      {/* Mở các bottom sheets khác nhau */}
      <Button onPress={() => openBottomSheet('filter')}>Filters</Button>
      <Button onPress={() => openBottomSheet('sort')}>Sort</Button>
      <Button onPress={() => openBottomSheet('share')}>Share</Button>
    </>
  );
}
```

## 📝 API Reference

### `<BottomSheet>` Component

| Prop              | Type               | Default      | Description                          |
| ----------------- | ------------------ | ------------ | ------------------------------------ |
| `id`              | `string`           | **Required** | ID duy nhất để xác định bottom sheet |
| `children`        | `ReactNode`        | **Required** | Nội dung của bottom sheet            |
| `title`           | `string`           | `undefined`  | Tiêu đề hiển thị ở header            |
| `showCloseButton` | `boolean`          | `true`       | Hiển thị nút đóng (✕)                |
| `maxHeight`       | `number \| string` | `undefined`  | Chiều cao tối đa (px, %, 'auto')     |

### `useBottomSheet()` Hook

Returns một object với 2 functions:

```typescript
{
  openBottomSheet: (id: string) => void;
  closeBottomSheet: () => void;
}
```

#### `openBottomSheet(id: string)`

Mở bottom sheet với ID đã đăng ký.

**Parameters:**

- `id` - ID của bottom sheet (phải đã đăng ký qua `<BottomSheet>`)

**Example:**

```tsx
const { openBottomSheet } = useBottomSheet();
openBottomSheet('user-profile');
```

#### `closeBottomSheet()`

Đóng bottom sheet hiện tại.

**Example:**

```tsx
const { closeBottomSheet } = useBottomSheet();

const handleSave = async () => {
  await saveData();
  closeBottomSheet();
};
```

## 🎨 Styling

Bottom sheet sử dụng theme global từ `@config/theme`. Để customize:

1. **Colors**: Sửa trong theme config
2. **Border Radius**: Sửa `theme.borderRadius.xl`
3. **Spacing**: Sửa `theme.spacing.*`

### Custom Styles cho Content

```tsx
<BottomSheet id="custom" title="Custom Style">
  <View style={styles.customContent}>
    <Text>Your content</Text>
  </View>
</BottomSheet>;

const styles = StyleSheet.create({
  customContent: {
    paddingVertical: 20,
    // ... your styles
  },
});
```

## ⚡ Performance Tips

### 1. Memoize Complex Content

```tsx
const MemoizedContent = React.memo(() => <ComplexList data={data} />);

<BottomSheet id="list">
  <MemoizedContent />
</BottomSheet>;
```

### 2. Chỉ render khi cần

Không cần lo lắng về performance vì:

- Bottom sheet component không render UI (chỉ register vào store)
- Content chỉ được render khi bottom sheet được mở
- Auto cleanup khi component unmount

### 3. Tránh re-register không cần thiết

```tsx
// ❌ Bad: children thay đổi mỗi lần render
<BottomSheet id="sheet">
  <View>
    <Text>{dynamicValue}</Text>
  </View>
</BottomSheet>;

// ✅ Good: Extract thành component riêng
const SheetContent = () => {
  const dynamicValue = useSomeValue();
  return (
    <View>
      <Text>{dynamicValue}</Text>
    </View>
  );
};

<BottomSheet id="sheet">
  <SheetContent />
</BottomSheet>;
```

## 🔧 Troubleshooting

### Bottom sheet không mở

**Nguyên nhân:** Bottom sheet chưa được đăng ký hoặc ID không khớp

**Giải pháp:**

```tsx
// Đảm bảo <BottomSheet> được render TRƯỚC khi gọi openBottomSheet
<BottomSheet id="my-sheet">
  <Content />
</BottomSheet>;

// ID phải khớp chính xác
openBottomSheet('my-sheet'); // ✅
openBottomSheet('mySheet'); // ❌
```

### Bottom sheet không đóng khi gọi closeBottomSheet()

**Nguyên nhân:** Navigation context không đúng

**Giải pháp:** Hook `useBottomSheet()` đã xử lý vấn đề này bằng cách lưu callback từ BottomSheetScreen vào store. Đảm bảo gọi `closeBottomSheet()` từ hook:

```tsx
const { closeBottomSheet } = useBottomSheet(); // ✅
closeBottomSheet();
```

### Memory leak warning

**Nguyên nhân:** Bottom sheet không được cleanup đúng cách

**Giải pháp:** Component đã tự động cleanup. Nếu vẫn gặp warning, kiểm tra:

- Có đang giữ reference đến component đã unmount không?
- Có async operations chưa được cancel không?

```tsx
useEffect(() => {
  let isMounted = true;

  const loadData = async () => {
    const data = await fetchData();
    if (isMounted) {
      setData(data);
    }
  };

  loadData();

  return () => {
    isMounted = false; // Cleanup
  };
}, []);
```

## 📚 Examples

### Example 1: Filter Bottom Sheet

```tsx
function FilterBottomSheet() {
  const { closeBottomSheet } = useBottomSheet();
  const [filters, setFilters] = useState({});

  const handleApply = () => {
    applyFilters(filters);
    closeBottomSheet();
  };

  return (
    <View>
      <FilterOptions value={filters} onChange={setFilters} />
      <Button onPress={handleApply}>Apply Filters</Button>
    </View>
  );
}

// Usage
<BottomSheet id="filters" title="Filters" maxHeight="80%">
  <FilterBottomSheet />
</BottomSheet>;
```

### Example 2: Confirmation Dialog

```tsx
function ConfirmDelete({ onConfirm }) {
  const { closeBottomSheet } = useBottomSheet();

  const handleConfirm = () => {
    onConfirm();
    closeBottomSheet();
  };

  return (
    <View>
      <Text>Are you sure you want to delete?</Text>
      <Button onPress={handleConfirm} color="red">
        Delete
      </Button>
      <Button onPress={closeBottomSheet}>Cancel</Button>
    </View>
  );
}

// Usage
<BottomSheet id="confirm-delete" title="Confirm" maxHeight="30%">
  <ConfirmDelete onConfirm={handleDelete} />
</BottomSheet>;
```

### Example 3: Select with Bottom Sheet

Xem `src/components/Select/select.tsx` để xem ví dụ thực tế về cách tích hợp bottom sheet vào component Select.

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│  App Navigator                          │
│  ┌───────────────────────────────────┐  │
│  │ Main Screens                      │  │
│  │  ┌──────────────────────────┐     │  │
│  │  │ Your Screen              │     │  │
│  │  │                          │     │  │
│  │  │ <BottomSheet id="x">    │     │  │
│  │  │   <Content />            │     │  │
│  │  │ </BottomSheet>           │     │  │
│  │  │                          │     │  │
│  │  │ openBottomSheet('x') ───┼─────┼──┐
│  │  └──────────────────────────┘     │  │
│  └───────────────────────────────────┘  │
│                                          │
│  ┌───────────────────────────────────┐  │
│  │ BottomSheetScreen (Modal)        │◄─┘
│  │  ┌────────────────────────────┐  │
│  │  │ Backdrop (Dismissable)     │  │
│  │  │  ┌──────────────────────┐  │  │
│  │  │  │ Sheet Container      │  │  │
│  │  │  │  - Handle Bar        │  │  │
│  │  │  │  - Header + Close    │  │  │
│  │  │  │  - Content (from     │  │  │
│  │  │  │    store)            │  │  │
│  │  │  └──────────────────────┘  │  │
│  │  └────────────────────────────┘  │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘

         ▲
         │
         │ Register/Get Content
         │
┌────────┴──────────────┐
│ Zustand Store         │
│                       │
│ - sheets Map          │
│ - closeCallback       │
│ - registerSheet()     │
│ - getSheet()          │
│ - removeSheet()       │
└───────────────────────┘
```

## 🔐 Best Practices

1. **Unique IDs**: Đảm bảo mỗi bottom sheet có ID duy nhất
2. **Cleanup**: Component tự động cleanup, nhưng hãy cleanup async operations
3. **Performance**: Memoize complex content
4. **User Experience**: Luôn có cách đóng bottom sheet (backdrop, close button, hoặc action button)
5. **Accessibility**: Thêm proper labels và roles (sẽ được improve trong tương lai)

## 📄 License

Internal component - Part of Passve app
