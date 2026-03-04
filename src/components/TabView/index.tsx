import React, { memo, useEffect, useMemo, useState } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { TabBar, type TabItem } from '../TabBar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// --- Component bao bọc từng trang để tối ưu render ---
const SceneWrapper = memo(({ children, width, isOpened }: any) => {
  // Chỉ render nếu tab này đã từng được mở (Lazy Load)
  if (!isOpened) return <View style={{ width }} />;
  return <View style={{ width, flex: 1 }}>{children}</View>;
});

export const TabView: React.FC<any> = memo(
  ({
    tabs,
    selectedIndex,
    onTabChange,
    children,
    containerStyle,
    tabBarProps,
  }) => {
    // Convert selectedIndex to selectedKey for TabBar
    const selectedKey = useMemo(() => {
      const tab = tabs[selectedIndex];
      return tab?.key || tab?._id || '';
    }, [tabs, selectedIndex]);

    // Handler để convert từ TabItem về index
    const handleTabBarChange = useMemo(() => {
      return (tab: TabItem) => {
        const index = tabs.findIndex(
          (t: TabItem) => (t.key || t._id) === (tab.key || tab._id),
        );
        if (index !== -1) {
          onTabChange(index);
        }
      };
    }, [tabs, onTabChange]);

    // Quản lý danh sách các tab đã từng được "ghé thăm" để Lazy Load
    const [openedIndices, setOpenedIndices] = useState<Set<number>>(
      new Set([selectedIndex]),
    );
    const translateX = useSharedValue(-selectedIndex * SCREEN_WIDTH);
    const context = useSharedValue(0);

    // Cập nhật danh sách tab đã mở khi selectedIndex thay đổi
    useEffect(() => {
      setOpenedIndices(prev => {
        if (prev.has(selectedIndex)) return prev;
        const next = new Set(prev);
        next.add(selectedIndex);
        return next;
      });

      // Animation chuyển tab mượt mà
      translateX.value = withSpring(-selectedIndex * SCREEN_WIDTH, {
        damping: 25,
        stiffness: 200,
        overshootClamping: true,
      });
    }, [selectedIndex, translateX]);

    // Gesture tối ưu
    const panGesture = Gesture.Pan()
      .onBegin(() => {
        context.value = translateX.value;
      })
      .onUpdate(event => {
        const translation = context.value + event.translationX;

        // Limit swipe range với hiệu ứng "cản" ở 2 đầu (Rubber band effect)
        const minTranslate = -(tabs.length - 1) * SCREEN_WIDTH;
        const maxTranslate = 0;

        if (translation > maxTranslate) {
          translateX.value = maxTranslate + event.translationX * 0.2;
        } else if (translation < minTranslate) {
          translateX.value = minTranslate + (translation - minTranslate) * 0.2;
        } else {
          translateX.value = translation;
        }
      })
      .onEnd(event => {
        const threshold = SCREEN_WIDTH * 0.25; // Vuốt 25% màn hình là đổi tab
        const velocity = event.velocityX;

        let nextIndex = selectedIndex;

        // Quyết định chuyển tab dựa trên quãng đường vuốt HOẶC tốc độ vuốt
        if (event.translationX > threshold || velocity > 800) {
          if (selectedIndex > 0) nextIndex = selectedIndex - 1;
        } else if (event.translationX < -threshold || velocity < -800) {
          if (selectedIndex < tabs.length - 1) nextIndex = selectedIndex + 1;
        }

        if (nextIndex !== selectedIndex) {
          runOnJS(onTabChange)(nextIndex);
        } else {
          translateX.value = withSpring(-selectedIndex * SCREEN_WIDTH, {
            damping: 25,
            stiffness: 200,
          });
        }
      });

    const contentStyle = useAnimatedStyle(() => ({
      transform: [{ translateX: translateX.value }],
    }));

    return (
      <View style={[styles.container, containerStyle]}>
        <TabBar
          tabs={tabs}
          selectedKey={selectedKey}
          onTabChange={handleTabBarChange}
          {...tabBarProps}
        />

        <GestureDetector gesture={panGesture}>
          <View style={styles.contentWrapper}>
            <Animated.View
              style={[
                styles.contentContainer,
                contentStyle,
                { width: SCREEN_WIDTH * tabs.length },
              ]}
            >
              {tabs.map((tab: any, index: number) => (
                <SceneWrapper
                  key={tab.key || index}
                  width={SCREEN_WIDTH}
                  isOpened={openedIndices.has(index)}
                >
                  {children[index]}
                </SceneWrapper>
              ))}
            </Animated.View>
          </View>
        </GestureDetector>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  contentWrapper: { flex: 1, overflow: 'hidden' },
  contentContainer: { flexDirection: 'row', flex: 1 },
});
