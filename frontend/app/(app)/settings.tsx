import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from '../../src/contexts/AppContext';
import { Language } from '../../src/types';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';

const PIN_STORAGE_KEY = 'FINANZAPP_PIN_6';
const PIN_SALT_KEY = 'FINANZAPP_PIN_SALT';

export default function SettingsScreen() {
  const router = useRouter();
  const { t, language, setLanguage } = useApp();
  
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  
  const handleLanguageSelect = async (lang: Language) => {
    await setLanguage(lang);
    setShowLanguageModal(false);
  };
  
  const handleResetPin = () => {
    Alert.alert(
      'Reset PIN',
      'This will remove your PIN. You will need to create a new one. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem(PIN_STORAGE_KEY);
            await AsyncStorage.removeItem(PIN_SALT_KEY);
            Alert.alert('Success', 'PIN has been reset. Restart the app to set a new PIN.');
          },
        },
      ]
    );
  };
  
  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your records, categories, and settings. This cannot be undone!',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            Alert.alert('Success', 'All data has been cleared. Restart the app.');
          },
        },
      ]
    );
  };
  
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* General Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>General</Text>
          
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => setShowLanguageModal(true)}
          >
            <View style={styles.settingIcon}>
              <Ionicons name="language" size={22} color={colors.primary.main} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>{t('language')}</Text>
              <Text style={styles.settingValue}>
                {language === 'es' ? 'Espanol' : 'Deutsch'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.neutral.medium} />
          </TouchableOpacity>
        </View>
        
        {/* Data Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data</Text>
          
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => router.push('/(app)/categories')}
          >
            <View style={styles.settingIcon}>
              <Ionicons name="pricetags" size={22} color={colors.accent.gold} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Categories</Text>
              <Text style={styles.settingValue}>Manage expense & income categories</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.neutral.medium} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => router.push('/(app)/backup')}
          >
            <View style={styles.settingIcon}>
              <Ionicons name="cloud" size={22} color={colors.success.main} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Backup & Restore</Text>
              <Text style={styles.settingValue}>Export or import your data</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.neutral.medium} />
          </TouchableOpacity>
        </View>
        
        {/* Security Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('security')}</Text>
          
          <TouchableOpacity
            style={styles.settingItem}
            onPress={handleResetPin}
          >
            <View style={styles.settingIcon}>
              <Ionicons name="lock-closed" size={22} color={colors.primary.main} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>{t('resetPin')}</Text>
              <Text style={styles.settingValue}>Remove current PIN protection</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.neutral.medium} />
          </TouchableOpacity>
        </View>
        
        {/* Danger Zone */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.danger.main }]}>Danger Zone</Text>
          
          <TouchableOpacity
            style={[styles.settingItem, styles.dangerItem]}
            onPress={handleClearData}
          >
            <View style={[styles.settingIcon, { backgroundColor: colors.danger.light }]}>
              <Ionicons name="trash" size={22} color={colors.danger.main} />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingLabel, { color: colors.danger.main }]}>Clear All Data</Text>
              <Text style={styles.settingValue}>Permanently delete everything</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.danger.main} />
          </TouchableOpacity>
        </View>
        
        {/* App Info */}
        <View style={styles.appInfo}>
          <View style={styles.appLogoContainer}>
            <Ionicons name="wallet" size={32} color={colors.accent.gold} />
          </View>
          <Text style={styles.appName}>FinanzApp</Text>
          <Text style={styles.appTagline}>Swiss Finance Manager</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
          <Text style={styles.appCopyright}>Personal finance tracking for Switzerland</Text>
        </View>
      </ScrollView>
      
      {/* Language Modal */}
      <Modal visible={showLanguageModal} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowLanguageModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Language</Text>
            
            <TouchableOpacity
              style={[styles.languageOption, language === 'es' && styles.languageOptionActive]}
              onPress={() => handleLanguageSelect('es')}
            >
              <Text style={styles.languageFlag}>ES</Text>
              <Text style={[styles.languageText, language === 'es' && styles.languageTextActive]}>
                Espanol
              </Text>
              {language === 'es' && <Ionicons name="checkmark" size={20} color={colors.accent.gold} />}
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.languageOption, language === 'de' && styles.languageOptionActive]}
              onPress={() => handleLanguageSelect('de')}
            >
              <Text style={styles.languageFlag}>DE</Text>
              <Text style={[styles.languageText, language === 'de' && styles.languageTextActive]}>
                Deutsch
              </Text>
              {language === 'de' && <Ionicons name="checkmark" size={20} color={colors.accent.gold} />}
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowLanguageModal(false)}
            >
              <Text style={styles.cancelButtonText}>{t('cancel')}</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: spacing.base,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
    marginLeft: spacing.xs,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    padding: spacing.md,
    borderRadius: borderRadius.base,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  dangerItem: {
    backgroundColor: colors.danger.light,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.base,
    backgroundColor: colors.neutral.lightest,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  settingValue: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: spacing.xxs,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
    paddingHorizontal: spacing.lg,
  },
  appLogoContainer: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
    ...shadows.lg,
  },
  appName: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.main,
  },
  appTagline: {
    fontSize: typography.fontSize.sm,
    color: colors.accent.gold,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: spacing.xxs,
  },
  appVersion: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: spacing.md,
  },
  appCopyright: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    width: '80%',
    ...shadows.xl,
  },
  modalTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.base,
    borderRadius: borderRadius.base,
    marginBottom: spacing.sm,
  },
  languageOptionActive: {
    backgroundColor: colors.primary.main,
  },
  languageFlag: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.neutral.medium,
    marginRight: spacing.md,
    width: 32,
  },
  languageText: {
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
    flex: 1,
  },
  languageTextActive: {
    color: colors.primary.contrast,
    fontWeight: typography.fontWeight.semibold,
  },
  cancelButton: {
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  cancelButtonText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
});
