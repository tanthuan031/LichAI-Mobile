import { useTranslation as useI18nTranslation } from 'react-i18next';

/**
 * Custom translation hook
 * Wrapper around react-i18next's useTranslation with type safety
 */
export const useTranslation = () => {
  const { t, i18n } = useI18nTranslation();

  return {
    t,
    i18n,
    currentLanguage: i18n.language as 'en' | 'vi',
  };
};

export default useTranslation;

