import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../src/contexts/AppContext';
import { colors, typography, spacing } from '../../src/theme';

export default function AppLayout() {
  const { t } = useApp();
  
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.accent.gold,
        tabBarInactiveTintColor: colors.neutral.medium,
        tabBarStyle: {
          backgroundColor: colors.primary.main,
          borderTopWidth: 0,
          paddingBottom: spacing.xs,
          paddingTop: spacing.xs,
          height: 64,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: typography.fontSize.xs,
          fontWeight: typography.fontWeight.medium,
          marginTop: 2,
        },
        headerStyle: {
          backgroundColor: colors.primary.main,
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTintColor: colors.primary.contrast,
        headerTitleStyle: {
          fontWeight: typography.fontWeight.semibold,
          fontSize: typography.fontSize.lg,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'FinanzApp',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="add-record"
        options={{
          title: t('addRecord'),
          tabBarLabel: t('add'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add-circle" size={size + 4} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="charts"
        options={{
          title: 'Analytics',
          tabBarLabel: 'Charts',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bar-chart" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('settings'),
          tabBarLabel: t('settings'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="record/[id]"
        options={{
          href: null,
          title: t('editRecord'),
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          href: null,
          title: 'Categories',
        }}
      />
      <Tabs.Screen
        name="backup"
        options={{
          href: null,
          title: 'Backup & Restore',
        }}
      />
    </Tabs>
  );
}
