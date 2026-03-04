/**
 * SelectExample Component
 * File này để demo và test các Select components
 * Có thể tích hợp vào navigation để test
 */

import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Select, SelectAsync } from './index';
import { theme as themeConfig } from '@config/theme';
import { useTheme } from '@hooks';

// Mock data cho Select
const COUNTRIES = [
  { id: 1, name: 'Vietnam', code: 'VN', flag: '🇻🇳' },
  { id: 2, name: 'United States', code: 'US', flag: '🇺🇸' },
  { id: 3, name: 'Japan', code: 'JP', flag: '🇯🇵' },
  { id: 4, name: 'South Korea', code: 'KR', flag: '🇰🇷' },
  { id: 5, name: 'Singapore', code: 'SG', flag: '🇸🇬' },
  { id: 6, name: 'Thailand', code: 'TH', flag: '🇹🇭' },
  { id: 7, name: 'Malaysia', code: 'MY', flag: '🇲🇾' },
  { id: 8, name: 'Indonesia', code: 'ID', flag: '🇮🇩' },
  { id: 9, name: 'Philippines', code: 'PH', flag: '🇵🇭' },
  { id: 10, name: 'China', code: 'CN', flag: '🇨🇳' },
];

const CATEGORIES = [
  { id: 'tech', name: 'Technology', icon: '💻' },
  { id: 'health', name: 'Health & Fitness', icon: '💪' },
  { id: 'food', name: 'Food & Drink', icon: '🍔' },
  { id: 'travel', name: 'Travel', icon: '✈️' },
  { id: 'fashion', name: 'Fashion', icon: '👗' },
  { id: 'sports', name: 'Sports', icon: '⚽' },
  { id: 'music', name: 'Music', icon: '🎵' },
  { id: 'art', name: 'Art & Design', icon: '🎨' },
];

// Mock API service cho SelectAsync
const mockApiService = {
  getUsers: async (params: {
    page: number;
    limit: number;
    search?: string;
  }) => {
    // Simulate API delay
    await new Promise<void>(resolve => setTimeout(resolve, 800));

    // Generate mock users
    const allUsers = Array.from({ length: 100 }, (_, i) => ({
      id: `user-${i + 1}`,
      name: `User ${i + 1}`,
      email: `user${i + 1}@example.com`,
      avatar: `https://i.pravatar.cc/150?img=${(i % 70) + 1}`,
    }));

    // Filter by search
    let filteredUsers = allUsers;
    if (params.search) {
      const query = params.search.toLowerCase();
      filteredUsers = allUsers.filter(
        user =>
          user.name.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query),
      );
    }

    // Pagination
    const startIndex = (params.page - 1) * params.limit;
    const endIndex = startIndex + params.limit;
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex);
    const totalPage = Math.ceil(filteredUsers.length / params.limit);

    return {
      data: {
        users: paginatedUsers,
        pagination: {
          page: params.page,
          totalPage,
          total: filteredUsers.length,
        },
      },
    };
  },

  getPosts: async (params: {
    page: number;
    limit: number;
    search?: string;
  }) => {
    await new Promise<void>(resolve => setTimeout(resolve, 600));

    const allPosts = Array.from({ length: 50 }, (_, i) => ({
      id: `post-${i + 1}`,
      title: `Post Title ${i + 1}`,
      content: `This is the content of post ${i + 1}`,
      author: `Author ${(i % 10) + 1}`,
      category: CATEGORIES[i % CATEGORIES.length].name,
    }));

    let filteredPosts = allPosts;
    if (params.search) {
      const query = params.search.toLowerCase();
      filteredPosts = allPosts.filter(
        post =>
          post.title.toLowerCase().includes(query) ||
          post.content.toLowerCase().includes(query),
      );
    }

    const startIndex = (params.page - 1) * params.limit;
    const endIndex = startIndex + params.limit;
    const paginatedPosts = filteredPosts.slice(startIndex, endIndex);
    const totalPage = Math.ceil(filteredPosts.length / params.limit);

    return {
      data: {
        posts: paginatedPosts,
        pagination: {
          page: params.page,
          totalPage,
          total: filteredPosts.length,
        },
      },
    };
  },
};

export const SelectExample: React.FC = () => {
  const theme = useTheme();
  const { colors } = theme;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: theme.colors.background,
        },
        content: {
          padding: theme.spacing.md,
        },
        mainTitle: {
          ...themeConfig.typography.h2,
          marginBottom: theme.spacing.xs,
        },
        subtitle: {
          ...themeConfig.typography.body,
          marginBottom: theme.spacing.lg,
        },
        section: {
          marginBottom: theme.spacing.xl,
        },
        sectionTitle: {
          ...themeConfig.typography.h4,
          marginBottom: theme.spacing.xs,
        },
        sectionDesc: {
          ...themeConfig.typography.bodySmall,
          marginBottom: theme.spacing.md,
        },
        result: {
          flexDirection: 'row' as const,
          padding: theme.spacing.md,
          borderRadius: themeConfig.borderRadius.md,
          marginTop: theme.spacing.sm,
        },
      }),
    [theme.colors, theme.spacing],
  );

  // Select states
  const [selectedCountryId, setSelectedCountryId] = useState<number>();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>();

  // SelectAsync states
  const [selectedUserId, setSelectedUserId] = useState<string>();
  const [selectedPostId, setSelectedPostId] = useState<string>();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <Text style={[styles.mainTitle, { color: colors.textPrimary }]}>
          Select Components Demo
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Test các Select components với data tĩnh và API
        </Text>

        {/* Section 1: Basic Select */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            1. Select - Static Data
          </Text>
          <Text style={[styles.sectionDesc, { color: colors.textSecondary }]}>
            Select với dữ liệu có sẵn
          </Text>

          <Select
            label="Quốc gia"
            placeholder="Chọn quốc gia"
            options={COUNTRIES}
            labelField="name"
            valueField="id"
            value={selectedCountryId}
            onSelect={(value, option) => {
              setSelectedCountryId(value);
              console.log('Selected country:', option.data);
            }}
            searchable
            clearable
          />

          {selectedCountryId && (
            <View
              style={[
                styles.result,
                { backgroundColor: colors.backgroundSecondary },
              ]}
            >
              <Text style={{ color: colors.textSecondary }}>Selected: </Text>
              <Text style={{ color: colors.primary, fontWeight: '600' }}>
                {COUNTRIES.find(c => c.id === selectedCountryId)?.name}{' '}
                {COUNTRIES.find(c => c.id === selectedCountryId)?.flag}
              </Text>
            </View>
          )}
        </View>

        {/* Section 2: Select with Custom Render */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            2. Select - Custom Render
          </Text>
          <Text style={[styles.sectionDesc, { color: colors.textSecondary }]}>
            Select với custom render option
          </Text>

          <Select
            label="Danh mục"
            placeholder="Chọn danh mục"
            options={CATEGORIES}
            labelField="name"
            valueField="id"
            value={selectedCategoryId}
            onSelect={(value, option) => {
              setSelectedCategoryId(value);
              console.log('Selected category:', option.data);
            }}
            renderOption={(option, isSelected) => (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ fontSize: 24, marginRight: 12 }}>
                  {option.data?.icon || '📁'}
                </Text>
                <Text
                  style={{
                    fontSize: themeConfig.fontSize.base,
                    color: isSelected ? colors.primary : colors.textPrimary,
                    fontWeight: isSelected ? '600' : '400',
                  }}
                >
                  {option.label}
                </Text>
              </View>
            )}
            searchable
          />

          {selectedCategoryId && (
            <View
              style={[
                styles.result,
                { backgroundColor: colors.backgroundSecondary },
              ]}
            >
              <Text style={{ color: colors.textSecondary }}>Selected: </Text>
              <Text style={{ color: colors.primary, fontWeight: '600' }}>
                {CATEGORIES.find(c => c.id === selectedCategoryId)?.icon}{' '}
                {CATEGORIES.find(c => c.id === selectedCategoryId)?.name}
              </Text>
            </View>
          )}
        </View>

        {/* Section 3: SelectAsync - Basic */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            3. SelectAsync - API Data
          </Text>
          <Text style={[styles.sectionDesc, { color: colors.textSecondary }]}>
            Select với dữ liệu từ API và pagination
          </Text>

          <SelectAsync
            label="Người dùng"
            placeholder="Chọn người dùng"
            fetchData={mockApiService.getUsers}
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
            clearable
          />

          {selectedUserId && (
            <View
              style={[
                styles.result,
                { backgroundColor: colors.backgroundSecondary },
              ]}
            >
              <Text style={{ color: colors.textSecondary }}>Selected: </Text>
              <Text style={{ color: colors.primary, fontWeight: '600' }}>
                {selectedUserId}
              </Text>
            </View>
          )}
        </View>

        {/* Section 4: SelectAsync - Custom Render */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            4. SelectAsync - Custom Render
          </Text>
          <Text style={[styles.sectionDesc, { color: colors.textSecondary }]}>
            SelectAsync với custom render và smaller page size
          </Text>

          <SelectAsync
            label="Bài viết"
            placeholder="Chọn bài viết"
            fetchData={mockApiService.getPosts}
            itemsKey="posts"
            labelField="title"
            valueField="id"
            pageSize={15}
            value={selectedPostId}
            onSelect={(value, option) => {
              setSelectedPostId(value);
              console.log('Selected post:', option.data);
            }}
            renderOption={(option, isSelected) => {
              const post = option.data as any;
              return (
                <View>
                  <Text
                    style={{
                      fontSize: theme.fontSize.base,
                      color: isSelected ? colors.primary : colors.textPrimary,
                      fontWeight: isSelected ? '600' : '400',
                      marginBottom: 4,
                    }}
                  >
                    {post?.title || option.label}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.textTertiary }}>
                    {post?.author || 'Unknown'} • {post?.category || 'General'}
                  </Text>
                </View>
              );
            }}
            searchable
            searchDebounce={300}
          />

          {selectedPostId && (
            <View
              style={[
                styles.result,
                { backgroundColor: colors.backgroundSecondary },
              ]}
            >
              <Text style={{ color: colors.textSecondary }}>Selected: </Text>
              <Text style={{ color: colors.primary, fontWeight: '600' }}>
                {selectedPostId}
              </Text>
            </View>
          )}
        </View>

        {/* Bottom spacing */}
        <View style={{ height: 40 }} />
      </View>
    </ScrollView>
  );
};

export default SelectExample;
