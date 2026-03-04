import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import { ScreenContainer, Card, Icon } from '@components';
import { useTheme, useTranslation, useListPagination } from '@hooks';
import { tarotService } from '@services';
import { TarotReading } from '@types';
import {
  Sparkles,
  MessageSquare,
  History,
  ChevronRight,
} from 'lucide-react-native';
import { createStyles } from './styles';

export default function AIFeaturesScreen({ navigation }: any) {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const { data: history } = useListPagination<TarotReading>({
    fetchData: params => tarotService.getHistory(params.page, params.limit),
    itemsKey: 'readings',
    autoLoad: true,
  });

  const modules = [
    {
      id: 'tarot',
      title: 'Bốc bài Tarot',
      desc: 'Nhận lời khuyên từ 78 lá bài',
      icon: Sparkles,
      onPress: () => {
        // We'll create a Tarot screen later or navigate to a specialized one
        // For now, let's keep it as is or navigate to history
      },
    },
    {
      id: 'fortune',
      title: 'Thầy Phán AI',
      desc: 'Hỏi đáp về vận mệnh, tình duyên',
      icon: MessageSquare,
      onPress: () => {
        navigation.navigate('Chat');
      },
    },
  ];

  const renderHistoryItem = ({ item }: { item: TarotReading }) => (
    <TouchableOpacity style={styles.readingItem}>
      <Card variant="glass" padding="sm" style={styles.moduleIconBox}>
        <Icon name={History} size={20} color={theme.colors.primary} />
      </Card>
      <View style={styles.readingInfo}>
        <Text style={styles.readingType}>
          {item.type === 'daily_card' ? 'Daily Tarot' : 'Tarot Spread'}
        </Text>
        <Text style={styles.readingDate}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>
      <Icon name={ChevronRight} size={20} color={theme.colors.textSecondary} />
    </TouchableOpacity>
  );

  return (
    <ScreenContainer scrollable={false} hasBottomTab>
      <FlatList
        data={history}
        renderItem={renderHistoryItem}
        keyExtractor={item => item._id}
        ListHeaderComponent={
          <View style={styles.container}>
            <View style={styles.header}>
              <Text style={styles.title}>AI Dân Gian</Text>
              <Text style={styles.subtitle}>
                Khám phá vận mệnh qua trí tuệ nhân tạo
              </Text>
            </View>

            <View style={styles.moduleGrid}>
              {modules.map(mod => (
                <Card
                  key={mod.id}
                  variant="glass"
                  padding="lg"
                  style={styles.moduleCard}
                  onPress={mod.onPress}
                >
                  <View style={styles.moduleIconBox}>
                    <Icon
                      name={mod.icon}
                      size={32}
                      color={theme.colors.primary}
                    />
                  </View>
                  <Text style={styles.moduleTitle}>{mod.title}</Text>
                  <Text style={styles.moduleDesc}>{mod.desc}</Text>
                </Card>
              ))}
            </View>

            <View style={styles.historySection}>
              <Text style={styles.historyTitle}>Lịch sử xem bói</Text>
            </View>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 100 as any }}
      />
    </ScreenContainer>
  );
}
