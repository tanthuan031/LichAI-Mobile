import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {
  ScreenContainer,
  Card,
  Icon,
  Button,
  BottomSheet,
  useBottomSheet,
} from '@components';
import { useTheme, useTranslation, useObject, useAppStore } from '@hooks';
import { tarotService } from '@services';
import type { TarotReading, TarotCard } from '@types';
import type { TarotHistoryResponse } from '@services';
import { Clock, LogIn } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { TarotResultContent } from './tarot.content';
const TAROT_RESULT_SHEET_ID = 'tarot-result-history';

export default function TarotHistoryScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const user = useAppStore(state => state.user);
  const navigation = useNavigation<any>();
  const { openBottomSheet, closeBottomSheet } = useBottomSheet();
  const [reading, setReading] = useState<TarotReading | null>(null);
  const { data, loading, refresh } = useObject<TarotHistoryResponse>({
    fetchData: () => tarotService.getHistory(1, 20),
    autoLoad: true,
    dataKey: 'data',
  });

  const readings: TarotReading[] = useMemo(() => {
    if (!data?.readings) return [];
    return Array.isArray(data.readings) ? data.readings : [];
  }, [data]);

  const renderItem = ({ item }: { item: TarotReading }) => {
    const first = item.cards_drawn?.[0];
    const card = (first?.card_id || null) as TarotCard | null;
    const isReversed = first?.orientation === 'reversed';

    return (
      <Card
        variant="glass"
        style={styles.itemCard}
        onPress={() => {
          setReading(item);
          openBottomSheet(TAROT_RESULT_SHEET_ID);
        }}
      >
        <View style={styles.itemHeader}>
          <View style={styles.itemTitleRow}>
            <Text style={styles.itemTitle}>
              {card?.name || t('tarot.unknown_card') || 'Lá bài'}
            </Text>
            <Text style={styles.itemOrientation}>
              {isReversed
                ? t('tarot.reversed') || 'Ngược'
                : t('tarot.upright') || 'Xuôi'}
            </Text>
          </View>
          {item.question && (
            <Text style={styles.itemQuestion} numberOfLines={2}>
              {item.question}
            </Text>
          )}
        </View>
        {item.ai_interpretation && (
          <Text style={styles.itemInterpretation} numberOfLines={4}>
            {item.ai_interpretation}
          </Text>
        )}
        {item.createdAt && (
          <View style={styles.itemFooter}>
            <Icon name={Clock} size={14} color={theme.colors.textSecondary} />
            <Text style={styles.itemDate}>
              {new Date(item.createdAt).toLocaleString()}
            </Text>
          </View>
        )}
      </Card>
    );
  };

  if (!user) {
    return (
      <ScreenContainer
        scrollable={false}
        hasBottomTab
        refreshing={loading}
        onRefresh={refresh}
        contentStyle={styles.emptyContainer}
      >
        <Icon name={LogIn} size={48} color={theme.colors.secondary} />
        <Text style={styles.requireAuthTitle}>
          {t('tarot.history_require_auth_title') ||
            'Bạn cần đăng nhập để xem chi tiết'}
        </Text>
        <Text style={styles.requireAuthText}>
          {t('tarot.history_require_auth_text') ||
            'Khi đăng nhập hoặc tạo tài khoản, lịch sử bói trên thiết bị này sẽ được đồng bộ vào tài khoản của bạn.'}
        </Text>
        <Button
          title={t('auth.login') || 'Đăng nhập'}
          variant="primary"
          onPress={() =>
            navigation.navigate('MainTabs', { screen: 'SettingsTab' })
          }
          size="small"
        />
      </ScreenContainer>
    );
  }
  console.log(readings);
  return (
    <ScreenContainer
      scrollable={false}
      hasBottomTab
      refreshing={loading}
      onRefresh={refresh}
    >
      <BottomSheet
        id={TAROT_RESULT_SHEET_ID}
        title={t('tarot.result_sheet_title') || 'Kết quả Tarot'}
        maxHeight="90%"
        showCloseButton={true}
      >
        <TarotResultContent reading={reading} />
      </BottomSheet>
      <FlatList
        contentContainerStyle={styles.listContent}
        data={readings}
        keyExtractor={item => item._id}
        renderItem={renderItem}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {t('tarot.history_empty') ||
                  'Bạn chưa có lần bói nào. Hãy rút một lá bài đầu tiên nhé!'}
              </Text>
            </View>
          ) : null
        }
      />
    </ScreenContainer>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    headerRow: {
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.lg,
      paddingBottom: theme.spacing.md,
    },
    headerTitle: {
      ...theme.typography.h2,
      color: theme.colors.white,
      fontSize: 22,
      fontWeight: theme.fontWeight.bold,
    },
    listContent: {
      paddingBottom: theme.spacing.xxl * 2,
      gap: theme.spacing.md,
    },
    itemCard: {
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.white + '10',
    },
    itemHeader: {
      marginBottom: theme.spacing.sm,
      gap: theme.spacing.xs,
    },
    itemTitleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    itemTitle: {
      ...theme.typography.h4,
      color: theme.colors.white,
      fontWeight: theme.fontWeight.semibold,
      flex: 1,
    },
    itemOrientation: {
      ...theme.typography.caption,
      color: theme.colors.secondary,
      fontWeight: theme.fontWeight.bold,
    },
    itemQuestion: {
      ...theme.typography.bodySmall,
      color: theme.colors.textSecondary,
      fontStyle: 'italic',
    },
    itemInterpretation: {
      ...theme.typography.bodySmall,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xs,
    },
    itemFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: theme.spacing.sm,
    },
    itemDate: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
      fontSize: 11,
    },
    emptyContainer: {
      padding: theme.spacing.lg,
      alignItems: 'center',
    },
    emptyText: {
      ...theme.typography.bodyMedium,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },

    requireAuthTitle: {
      ...theme.typography.h4,
      color: theme.colors.white,
      fontWeight: theme.fontWeight.bold,
      textAlign: 'center',
      marginTop: theme.spacing.lg,
      marginBottom: theme.spacing.sm,
    },
    requireAuthText: {
      ...theme.typography.bodyMedium,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
      marginBottom: theme.spacing.xl,
    },
    requireAuthButton: {
      minWidth: 200,
    },

    noLoginContainer: {
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
