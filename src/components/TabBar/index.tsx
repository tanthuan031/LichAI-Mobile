import { useTheme } from '@hooks';
import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  LayoutChangeEvent,
  ScrollView,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

// --- Type Definitions ---
export interface TabItem {
  /** Label text to display on the tab (required) */
  label: string;
  /** Badge number to show on the tab (optional) */
  badge?: number;
  /** Unique key for the tab (optional, but either key or _id should be provided for key-based selection) */
  key?: string;
  /** Alternative unique identifier (optional, used as fallback if key is not provided) */
  _id?: string;
}

interface TabItemProps {
  /** Tab item data (required) */
  tab: TabItem;
  /** Index of the tab in the tabs array (required for layout tracking) */
  index: number;
  /** Whether this tab is currently active (required) */
  isActive: boolean;
  /** Color for active tab label (required) */
  activeColor: string;
  /** Color for inactive tab label (required) */
  inactiveColor: string;
  /** Horizontal padding for the label (required) */
  labelPadding: number;
  /** Additional styles for the label text (optional) */
  labelStyle?: TextStyle;
  /** Additional styles for the tab container (optional) */
  tabStyle?: ViewStyle;
  /** Callback when tab is pressed (required) */
  onTabChange: (tab: TabItem) => void;
  /** Callback when tab layout is measured (required) */
  onLayout: (key: string, index: number, event: LayoutChangeEvent) => void;
}

export interface TabBarProps {
  /** Array of tab items to display (required) */
  tabs: TabItem[];
  /** Key of the currently selected tab (required) */
  selectedKey: string;
  /** Callback when a tab is pressed (required) */
  onTabChange: (tab: TabItem) => void;
  /** Color for the indicator bar (optional) */
  indicatorColor?: string;
  /** Color for active tab labels (optional) */
  activeLabelColor?: string;
  /** Color for inactive tab labels (optional) */
  inactiveLabelColor?: string;
  /** Color for the divider line (optional) */
  dividerColor?: string;
  /** Additional styles for the container (optional) */
  containerStyle?: ViewStyle;
  /** Additional styles for each tab (optional) */
  tabStyle?: ViewStyle;
  /** Additional styles for tab labels (optional) */
  labelStyle?: TextStyle;
  /** Whether to show the divider line (optional, default: true) */
  showDivider?: boolean;
  /** Horizontal padding for tab labels (optional, default: 12) */
  labelPadding?: number;
}

// --- Helper Functions ---
/**
 * Get the unique key from a TabItem
 */
const getTabKey = (tab: TabItem): string => {
  return tab.key || tab._id || '';
};

// --- Sub-component: TabItem được Memo hóa ---
const TabItem = memo(
  ({
    tab,
    index,
    isActive,
    activeColor,
    inactiveColor,
    labelPadding,
    labelStyle,
    tabStyle,
    onTabChange,
    onLayout,
  }: TabItemProps) => {
    const tabKey = getTabKey(tab);

    return (
      <TouchableOpacity
        style={[styles.tab, tabStyle]}
        onPress={() => onTabChange(tab)}
        onLayout={e => onLayout(tabKey, index, e)}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.label,
            { color: isActive ? activeColor : inactiveColor },
            { paddingHorizontal: labelPadding },
            labelStyle,
          ]}
        >
          {tab.label}
        </Text>
        {tab.badge !== undefined && tab.badge > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {tab.badge > 99 ? '99+' : tab.badge}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  },
);

// --- Main Component ---
export const TabBar = memo(
  ({
    tabs,
    selectedKey,
    onTabChange,
    indicatorColor,
    activeLabelColor,
    inactiveLabelColor,
    dividerColor,
    containerStyle,
    tabStyle,
    labelStyle,
    showDivider = true,
    labelPadding = 12,
  }: TabBarProps) => {
    const theme = useTheme();
    const scrollRef = useRef<ScrollView>(null);

    // Dùng Ref để lưu layout theo key nhằm tránh kích hoạt re-render không cần thiết khi đo đạc
    const layouts = useRef<Record<string, { x: number; width: number }>>(
      {},
    ).current;
    const [isReady, setIsReady] = useState(false);
    const [containerWidth, setContainerWidth] = useState(0);

    const indicatorColorValue = indicatorColor || theme.colors.primary;
    const activeColor = activeLabelColor || theme.colors.primary;
    const inactiveColor = inactiveLabelColor || theme.colors.textSecondary;
    const dividerColorValue = dividerColor || theme.colors.border;

    const indicatorPosition = useSharedValue(0);
    const indicatorWidth = useSharedValue(0);

    // Animation config - dùng hằng số để tránh tạo mới object
    const springConfig = useMemo(() => ({ damping: 30, stiffness: 200 }), []);

    useEffect(() => {
      const layout = layouts[selectedKey];
      if (layout) {
        indicatorPosition.value = withSpring(layout.x, springConfig);
        indicatorWidth.value = withSpring(layout.width, springConfig);

        if (containerWidth > 0) {
          const centerPos = layout.x - containerWidth / 2 + layout.width / 2;
          scrollRef.current?.scrollTo({
            x: Math.max(0, centerPos),
            animated: true,
          });
        }
      }
    }, [
      selectedKey,
      containerWidth,
      isReady,
      indicatorPosition,
      indicatorWidth,
      layouts,
      springConfig,
    ]);

    const indicatorStyle = useAnimatedStyle(() => ({
      transform: [{ translateX: indicatorPosition.value }],
      width: indicatorWidth.value,
    }));

    // Hàm xử lý layout tối ưu: Chỉ render lại UI khi tất cả các tab đã được đo xong
    const handleTabLayout = useCallback(
      (key: string, index: number, event: LayoutChangeEvent) => {
        const { x, width } = event.nativeEvent.layout;
        layouts[key] = { x, width };

        // Khi đã lấy đủ layout cho tất cả các tab thì mới cho phép hiển thị indicator
        if (Object.keys(layouts).length === tabs.length && !isReady) {
          setIsReady(true);
        }
      },
      [tabs.length, isReady, layouts],
    );

    const onContainerLayout = useCallback((event: LayoutChangeEvent) => {
      setContainerWidth(event.nativeEvent.layout.width);
    }, []);

    return (
      <View
        style={[styles.container, containerStyle]}
        onLayout={onContainerLayout}
      >
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          scrollEventThrottle={16} // Tăng độ nhạy mượt mà
          decelerationRate="fast"
          removeClippedSubviews={true} // Tối ưu bộ nhớ cho danh sách dài
        >
          <View style={styles.tabsWrapper}>
            {tabs.map((tab: TabItem, index: number) => {
              const tabKey = getTabKey(tab);
              return (
                <TabItem
                  key={tabKey}
                  tab={tab}
                  index={index}
                  isActive={tabKey === selectedKey}
                  activeColor={activeColor}
                  inactiveColor={inactiveColor}
                  labelPadding={labelPadding}
                  labelStyle={labelStyle}
                  tabStyle={tabStyle}
                  onTabChange={onTabChange}
                  onLayout={handleTabLayout}
                />
              );
            })}

            {/* Chỉ hiển thị indicator khi đã đo xong layout để tránh nhảy từ vị trí 0 */}
            {isReady && (
              <Animated.View
                style={[
                  styles.indicator,
                  { backgroundColor: indicatorColorValue },
                  indicatorStyle,
                ]}
              />
            )}
          </View>
        </ScrollView>

        {showDivider && (
          <View
            style={[styles.divider, { backgroundColor: dividerColorValue }]}
          />
        )}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: { position: 'relative' },
  scrollContent: { flexGrow: 1 },
  tabsWrapper: { flexDirection: 'row', position: 'relative', paddingBottom: 2 },
  tab: {
    paddingVertical: 10,
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 15, fontWeight: '600' },
  indicator: {
    position: 'absolute',
    bottom: 0,
    height: 3,
    borderRadius: 3,
    zIndex: 10,
  },
  divider: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 1,
    zIndex: -1,
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 4,
    backgroundColor: '#FF3B30',
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: 'bold' },
});
