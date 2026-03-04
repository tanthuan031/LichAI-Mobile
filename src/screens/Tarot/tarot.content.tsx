import React, { useCallback, useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
// @ts-ignore - react-native-markdown-display
import { Card, Icon, Image, useBottomSheet } from '@components';
import { useTheme, useTranslation } from '@hooks';
import type { TarotCard, TarotReading } from '@types';
import { ChevronRight, Sparkles, Stars } from 'lucide-react-native';
import Markdown from 'react-native-markdown-display';
import { createStyles } from './styles';

const TAROT_IMAGE_BASE_URL =
  'https://raw.githubusercontent.com/tanthuan031/tarotImage/main/tarot_images/';

/** Nội dung kết quả Tarot hiển thị trong BottomSheet */
export function TarotResultContent({
  reading,
  onUseSuggestion,
}: {
  reading: TarotReading | null;
  onUseSuggestion?: (question: string) => void;
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { closeBottomSheet } = useBottomSheet();

  const cardDrawn = reading?.cards_drawn?.[0];
  const tarotCard = (cardDrawn?.card_id || null) as TarotCard | null;
  const isReversed = cardDrawn?.orientation === 'reversed';
  const orientationLabel = isReversed
    ? t('tarot.reversed') ?? 'Ngược'
    : t('tarot.upright') ?? 'Xuôi';

  const handleSuggestedNextPress = useCallback(() => {
    if (reading?.suggested_next_question && onUseSuggestion) {
      onUseSuggestion(reading.suggested_next_question);
      closeBottomSheet();
    }
  }, [reading?.suggested_next_question, onUseSuggestion, closeBottomSheet]);

  if (!reading) {
    return (
      <View style={sheetStyles.empty}>
        <Text
          style={[sheetStyles.emptyText, { color: theme.colors.textSecondary }]}
        >
          {t('tarot.empty_subtitle') || 'Không có dữ liệu'}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={sheetStyles.scroll}
      contentContainerStyle={{ paddingBottom: 24 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Lá bài */}
      {tarotCard && (
        <View style={styles.cardDisplayContainer}>
          <View style={styles.cardHeader}>
            <Icon name={Stars} size={16} color={theme.colors.secondary} />
            <Text style={styles.cardHeaderText}>Lá bài của bạn</Text>
            <Icon name={Stars} size={16} color={theme.colors.secondary} />
          </View>
          <View style={styles.cardImageWrapper}>
            {!!tarotCard.image_url && (
              <Image
                source={{
                  uri: `${TAROT_IMAGE_BASE_URL}${tarotCard.image_url}`,
                }}
                style={[
                  styles.cardImage,
                  isReversed && { transform: [{ rotate: '180deg' }] },
                ]}
                resizeMode="cover"
              />
            )}
          </View>
          <View style={styles.cardInfo}>
            <Text style={[styles.cardName, { textAlign: 'center' }]}>
              {tarotCard.name}
            </Text>
            <Text style={[styles.orientationText, { textAlign: 'center' }]}>
              {orientationLabel}
            </Text>
            {tarotCard.keywords?.length > 0 && (
              <View style={styles.keywordsContainer}>
                <Text style={styles.cardKeywords}>
                  {tarotCard.keywords.join(' • ')}
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Luận giải */}
      {reading.ai_interpretation && (
        <Card variant="glass" style={styles.interpretationCard}>
          <View style={styles.interpretationHeader}>
            <Icon name={Sparkles} size={20} color={theme.colors.primary} />
            <Text style={styles.interpretationTitle}>
              {t('tarot.interpretation_title') || 'Luận giải từ AI'}
            </Text>
          </View>
          <Markdown style={styles.interpretationMarkdown}>
            {reading.ai_interpretation}
          </Markdown>
        </Card>
      )}

      {/* Gợi ý câu hỏi tiếp theo */}

      {onUseSuggestion && reading.suggested_next_question && (
        <View style={styles.suggestedNextCard}>
          <Text style={styles.suggestedNextLabel}>
            {t('tarot.suggested_next_label') || 'Gợi ý câu hỏi tiếp theo'}
          </Text>
          <TouchableOpacity
            style={styles.suggestedNextChip}
            onPress={handleSuggestedNextPress}
            activeOpacity={0.8}
          >
            <Text style={styles.suggestedNextChipText} numberOfLines={2}>
              {reading.suggested_next_question}
            </Text>
            <Icon
              name={ChevronRight}
              size={20}
              color={theme.colors.secondary}
            />
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const sheetStyles = StyleSheet.create({
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 24 },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: { fontSize: 15 },
});
