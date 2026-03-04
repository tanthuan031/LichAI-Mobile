import React, { useMemo, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
// @ts-ignore - react-native-markdown-display
import Markdown from 'react-native-markdown-display';
import {
  ScreenContainer,
  Card,
  Icon,
  Input,
  Button,
  Image,
  BottomSheet,
  useBottomSheet,
} from '@components';
import {
  useTheme,
  useTranslation,
  useObject,
  useAppStore,
  useToast,
} from '@hooks';
import { useNavigation } from '@react-navigation/native';
import { useDeviceStore } from '@stores/deviceStore';
import { tarotService, subscriptionService } from '@services';
import type {
  TarotReading,
  TarotCard,
  AdminBankAccount,
  SubscriptionPackage,
} from '@types';
import {
  Sparkles,
  Moon,
  Star,
  Stars,
  Crown,
  ChevronRight,
} from 'lucide-react-native';
import { createStyles } from './styles';
import { TarotResultContent } from './tarot.content';
import { fCurrency } from '@config/format';

const TAROT_IMAGE_BASE_URL =
  'https://raw.githubusercontent.com/tanthuan031/tarotImage/main/tarot_images/';

const TAROT_RESULT_SHEET_ID = 'tarot-result';
const TAROT_EXPERT_SHEET_ID = 'tarot-expert';
const TAROT_LIMIT_SHEET_ID = 'tarot-limit';

export default function TarotScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation<any>();
  const user = useAppStore(state => state.user);
  const getOrCreateDeviceId = useDeviceStore(
    state => state.getOrCreateDeviceId,
  );
  const { openBottomSheet, closeBottomSheet } = useBottomSheet();
  const { showSuccess, showWarning } = useToast();
  const [question, setQuestion] = useState<string>('');
  const [hasAttemptedDraw, setHasAttemptedDraw] = useState(false);
  // Expert request state
  const [expertContact, setExpertContact] = useState('');
  const [expertRequestId, setExpertRequestId] = useState<string | null>(null);
  const [expertTransferContent, setExpertTransferContent] = useState<
    string | null
  >(null);
  const [expertAmount, setExpertAmount] = useState<number | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const [showExpertRequestLoading, setShowExpertRequestLoading] =
    useState(false);

  const { data: packagesData } = useObject<SubscriptionPackage[]>({
    fetchData: () => subscriptionService.getPackages(),
    dataKey: 'packages',
  });

  const premiumPackage = useMemo(() => {
    // Ưu tiên platinum, nếu không có thì lấy gold
    if (!packagesData) return null;
    return (
      packagesData.find(pkg => pkg.tier === 'platinum') ||
      packagesData.find(pkg => pkg.tier === 'gold') ||
      null
    );
  }, [packagesData]);
  const questionSuggestions: { label: string; question: string }[] = [
    {
      label: 'Công việc',
      question: 'Tháng tới công việc của mình sẽ như thế nào?',
    },
    {
      label: 'Tình cảm',
      question: 'Chuyện tình cảm của mình trong thời gian tới ra sao?',
    },
    {
      label: 'Gia đình',
      question: 'Mối quan hệ trong gia đình mình sắp tới sẽ như thế nào?',
    },
  ];

  const {
    data: reading,
    loading,
    refresh: drawCard,
  } = useObject<TarotReading | null>({
    fetchData: () => {
      if (!question || !question.trim()) {
        return Promise.resolve({ data: null });
      }
      const deviceId = getOrCreateDeviceId();
      return tarotService.drawDailyCard(question, deviceId);
    },
    autoLoad: false,
    dataKey: 'reading',
    onSuccess: data => {
      setHasAttemptedDraw(true);
      // Chỉ mở bottom sheet khi có kết quả; hết lượt (data null) thì không mở
      if (data) {
        setTimeout(() => openBottomSheet(TAROT_RESULT_SHEET_ID), 150);
      } else {
        showWarning(
          t('tarot.limit_title') ||
            'Bạn đã dùng hết lượt Tarot miễn phí hôm nay',
        );
        setTimeout(() => openBottomSheet(TAROT_LIMIT_SHEET_ID), 150);
      }
    },
  });

  // Bank account for expert payment (reuse subscription bank account)
  const { data: bankAccount } = useObject<AdminBankAccount>({
    fetchData: () => subscriptionService.getAdminBankAccount(),
  });

  const cardDrawn = reading?.cards_drawn?.[0];
  const tarotCard = (cardDrawn?.card_id || null) as TarotCard | null;

  const handleDrawCard = () => {
    if (!question || !question.trim()) {
      showWarning('Vui lòng nhập câu hỏi!');
      return;
    }
    setHasAttemptedDraw(false);
    drawCard();
  };

  const handlePressLockedCard = () => {
    // Mặc định: điều hướng sang màn Subscription
    navigation.navigate('Subscription');
  };

  const handleOpenExpertSheet = useCallback(() => {
    // Reset state mỗi lần mở
    setExpertContact('');
    setExpertRequestId(null);
    setExpertTransferContent(null);
    setExpertAmount(10000);
    openBottomSheet(TAROT_EXPERT_SHEET_ID);
  }, [openBottomSheet]);

  const handleCreateExpertRequest = useCallback(async () => {
    if (!question || !question.trim()) {
      return;
    }
    if (!expertContact || !expertContact.trim()) {
      return;
    }
    try {
      setShowExpertRequestLoading(true);
      const res = await tarotService.createExpertRequest({
        question,
        contact: expertContact.trim(),
      });
      if (res.data) {
        setExpertRequestId(res.data.id);
        setExpertTransferContent(res.data.transfer_content);
        setExpertAmount(res.data.amount);

        Alert.alert(
          'Thông báo.',
          'Yêu cầu của bạn đã được gửi cho chuyên gia, vui lòng chuyển khoản để chuyên gia tư vấn qua thông tin bạn đã cung cấp.',
          [
            {
              text: 'OK',
              onPress: () => {
                closeBottomSheet();
              },
            },
          ],
        );
      }
      setShowExpertRequestLoading(false);
    } catch (e) {
      // lỗi đã được toast trong api layer (nếu có)
      setShowExpertRequestLoading(false);
    }
  }, [expertContact, question, closeBottomSheet]);

  const handleConfirmExpertPayment = useCallback(async () => {
    if (!expertRequestId) return;
    try {
      await tarotService.confirmExpertPayment(expertRequestId);
      showSuccess(
        t('tarot.expert_payment_confirmed') ||
          'Đã ghi nhận thanh toán, chuyên gia sẽ liên hệ cho bạn.',
      );
      closeBottomSheet();
    } catch (e) {
      console.log(e);
      // lỗi đã được toast trong api layer (nếu có)
    }
  }, [expertRequestId, closeBottomSheet, showSuccess, t]);

  /** Khi user chọn gợi ý từ sheet: điền câu hỏi, cuộn lên, đóng sheet (đóng trong TarotResultContent) */
  const handleUseSuggestion = useCallback((text: string) => {
    setQuestion(text);
    const ref = scrollRef.current as {
      scrollToPosition?: (x: number, y: number, animated: boolean) => void;
      scrollTo?: (opts: { y: number; animated: boolean }) => void;
    } | null;
    if (ref?.scrollToPosition) {
      ref.scrollToPosition(0, 0, true);
    } else if (ref?.scrollTo) {
      ref.scrollTo({ y: 0, animated: true });
    }
  }, []);

  const handleOpenResult = useCallback(() => {
    openBottomSheet(TAROT_RESULT_SHEET_ID);
  }, [openBottomSheet]);

  const isLimitExceeded = hasAttemptedDraw && !loading && reading === null;

  return (
    <ScreenContainer
      scrollable={true}
      hasBottomTab
      refreshing={loading}
      // onRefresh={drawCard}
      edges={['top']}
      scrollRef={scrollRef}
    >
      {/* Đăng ký BottomSheet: kết quả Tarot */}
      <BottomSheet
        id={TAROT_RESULT_SHEET_ID}
        title={t('tarot.result_sheet_title') || 'Kết quả Tarot'}
        maxHeight="90%"
        showCloseButton={true}
      >
        <TarotResultContent
          reading={reading}
          onUseSuggestion={handleUseSuggestion}
        />
      </BottomSheet>

      <BottomSheet
        id={TAROT_LIMIT_SHEET_ID}
        title={'Thông báo'}
        maxHeight="90%"
        showCloseButton={true}
      >
        <View style={styles.limitContent}>
          <Text style={styles.limitTitle}>
            {t('tarot.limit_title') ||
              'Bạn đã dùng hết lượt Tarot miễn phí hôm nay'}
          </Text>
          <Text style={styles.limitDescription}>
            {t('tarot.limit_description') ||
              'Bạn vui lòng nâng cấp gói hoặc quay lại vào ngày mai!'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.upgradeBanner}
          onPress={() => {
            closeBottomSheet();
            setTimeout(() => {
              navigation.navigate('Subscription', {
                returnTo: 'Tarot',
              });
            }, 2000);
          }}
          activeOpacity={0.9}
        >
          <View style={styles.upgradeBannerContent}>
            <View style={styles.upgradeBannerLeft}>
              <View style={styles.upgradeBannerIconContainer}>
                <Icon name={Sparkles} size={24} color={theme.colors.primary} />
              </View>
              <View style={styles.upgradeBannerTextContainer}>
                <Text style={styles.upgradeBannerTitle}>
                  {t('settings.upgrade_banner_title')}
                </Text>
                <Text style={styles.upgradeBannerDescription}>
                  {t('settings.upgrade_banner_description')}
                </Text>
              </View>
            </View>
            <View style={styles.upgradeBannerRight}>
              <View style={styles.upgradeBannerPriceContainer}>
                <Text style={styles.upgradeBannerPrice}>
                  {fCurrency(premiumPackage?.price || 0)}
                </Text>
                <Text style={styles.upgradeBannerPriceUnit}>
                  /{premiumPackage?.duration_days} {t('common.days')}
                </Text>
              </View>
              <Icon
                name={ChevronRight}
                size={20}
                color={theme.colors.primary}
              />
            </View>
          </View>
        </TouchableOpacity>
      </BottomSheet>

      {/* BottomSheet: Hỏi chuyên gia (trả phí) */}
      <BottomSheet
        id={TAROT_EXPERT_SHEET_ID}
        title={t('tarot.expert_sheet_title') || 'Hỏi chuyên gia Tarot'}
        maxHeight="80%"
        showCloseButton
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.expertSection}>
            <Text style={styles.expertLabel}>
              {t('tarot.expert_question_label') || 'Câu hỏi của bạn'}
            </Text>
            <Text style={styles.expertQuestion}>
              {question || t('tarot.expert_no_question') || 'Chưa có câu hỏi.'}
            </Text>
          </View>

          <View style={styles.expertSection}>
            <Text style={styles.expertLabel}>
              {t('tarot.expert_contact_label') ||
                'Email hoặc số điện thoại nhận kết quả'}
            </Text>
            <Input
              placeholder={
                t('tarot.expert_contact_placeholder') ||
                'Nhập email hoặc số điện thoại của bạn'
              }
              value={expertContact}
              onChangeText={setExpertContact}
            />
          </View>

          <View style={styles.expertSection}>
            <Text style={styles.expertLabel}>
              {t('tarot.expert_price_label') || 'Phí mỗi lần hỏi'}
            </Text>
            <Text style={styles.expertPrice}>
              {(expertAmount || 10000).toLocaleString('vi-VN')}đ
            </Text>
          </View>

          {bankAccount && (
            <View style={styles.expertSection}>
              <Text style={[styles.expertLabel]}>
                {t('subscription.bank_info') || 'Thông tin chuyển khoản'}
              </Text>
              <Text style={styles.expertBankLine}>
                {t('subscription.bank_name')}: {bankAccount.bank_name}
              </Text>
              <Text style={styles.expertBankLine}>
                {t('subscription.account_number')}: {bankAccount.account_number}
              </Text>
              <Text style={styles.expertBankLine}>
                {t('subscription.account_holder')}: {bankAccount.account_holder}
              </Text>
              {expertTransferContent && (
                <Text style={styles.expertBankLine}>
                  {t('subscription.transfer_content') ||
                    'Nội dung chuyển khoản'}
                  : {expertTransferContent}
                </Text>
              )}
            </View>
          )}

          {!expertRequestId ? (
            <Button
              title={
                t('tarot.expert_create_request') ||
                'Tạo yêu cầu chuyên gia (10.000đ)'
              }
              onPress={handleCreateExpertRequest}
              fullWidth
              disabled={!question || !expertContact || showExpertRequestLoading}
              style={styles.expertPrimaryButton}
              loading={showExpertRequestLoading}
            />
          ) : (
            <Button
              title={
                t('tarot.expert_confirm_transfer') || 'Tôi đã chuyển khoản'
              }
              onPress={handleConfirmExpertPayment}
              fullWidth
              style={styles.expertPrimaryButton}
            />
          )}
        </ScrollView>
      </BottomSheet>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerIconRow}>
          <Icon name={Moon} size={28} color={theme.colors.primary} />
        </View>
        <Text style={styles.screenTitle}>
          {t('tarot.title') || 'Tarot hôm nay'}
        </Text>
        <Text style={styles.screenSubtitle}>
          {t('tarot.subtitle') ||
            'Đặt câu hỏi và rút một lá bài dành riêng cho bạn'}
        </Text>
      </View>

      {/* Ô câu hỏi + nút rút */}
      <Card variant="glass" style={styles.questionCard}>
        <View style={styles.questionHeader}>
          <Icon name={Moon} size={18} color={theme.colors.secondary} />
          <Text style={styles.questionHeaderText}>
            {t('tarot.question_label') || 'Đặt câu hỏi của bạn'}
          </Text>
        </View>
        <Input
          placeholder={
            t('tarot.question_placeholder') ||
            'Ví dụ: Tháng tới sự nghiệp của mình sẽ thế nào?'
          }
          value={question}
          onChangeText={setQuestion}
          multiline
          numberOfLines={3}
        />
        <View style={styles.suggestionChipsRow}>
          {questionSuggestions.map((s, index) => (
            <TouchableOpacity
              key={index}
              style={styles.suggestionChip}
              onPress={() => setQuestion(s.question)}
            >
              <Text style={styles.suggestionChipText}>{s.question}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Button
          title={
            loading
              ? t('tarot.draw_loading') || 'Thầy đang bói...'
              : t('tarot.draw_button') || '🔮 Rút lá bài'
          }
          variant="primary"
          fullWidth
          style={styles.drawButton}
          onPress={handleDrawCard}
          loading={loading}
          size="medium"
        />
        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => navigation.navigate('TarotHistory')}
        >
          <Text style={styles.historyButtonText}>
            {t('tarot.history_cta') || 'Xem lịch sử lần bói'}
          </Text>
        </TouchableOpacity>
      </Card>

      {/* Phần dưới: Locked / Empty / Xem kết quả */}
      {isLimitExceeded && (
        <Card variant="glass" style={styles.lockedCard}>
          <View style={styles.lockedCardHeader}>
            <Icon name={Crown} size={18} color={theme.colors.secondary} />
            <Text style={styles.lockedCardTitle}>
              {t('tarot.limit_title') ||
                'Bạn đã dùng hết lượt Tarot miễn phí hôm nay'}
            </Text>
          </View>
          <Text style={styles.lockedCardText}>
            {t('tarot.limit_description') ||
              'Nâng cấp gói để rút bài không giới hạn, hoặc hỏi chuyên gia với phí 10.000đ / câu.'}
          </Text>
          <View style={styles.lockedActionsRow}>
            <Button
              title={t('tarot.limit_upgrade') || 'Nâng cấp gói'}
              size="small"
              variant="outline"
              onPress={handlePressLockedCard}
              style={styles.lockedActionButton}
            />
            <Button
              title={t('tarot.limit_expert') || 'Hỏi chuyên gia 10.000đ'}
              size="small"
              onPress={handleOpenExpertSheet}
              style={styles.lockedActionButtonPrimary}
            />
          </View>
        </Card>
      )}

      {!isLimitExceeded && reading && (
        <TouchableOpacity
          style={styles.viewResultCard}
          onPress={handleOpenResult}
          activeOpacity={0.85}
        >
          <Icon name={Sparkles} size={20} color={theme.colors.primary} />
          <Text style={styles.viewResultText}>
            {t('tarot.view_result_cta') || 'Xem kết quả'}
          </Text>
          <Icon name={ChevronRight} size={18} color={theme.colors.primary} />
        </TouchableOpacity>
      )}
    </ScreenContainer>
  );
}
