import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';
import { buttonStyles, cardStyles } from '../../src/theme/components';
import {
  shareBackup,
  pickBackupFile,
  restoreFromBackup,
  mergeFromBackup,
  getBackupInfo,
} from '../../src/features/backup/backupService';
import { BackupData } from '../../src/types';

export default function BackupScreen() {
  const router = useRouter();
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [backupPreview, setBackupPreview] = useState<{
    data: BackupData;
    info: ReturnType<typeof getBackupInfo>;
  } | null>(null);
  
  const handleExport = async () => {
    setIsExporting(true);
    try {
      const success = await shareBackup();
      if (!success) {
        Alert.alert('Error', 'Failed to export backup');
      }
    } catch (error) {
      Alert.alert('Error', 'An error occurred while exporting');
    } finally {
      setIsExporting(false);
    }
  };
  
  const handlePickFile = async () => {
    setIsImporting(true);
    try {
      const data = await pickBackupFile();
      if (data) {
        const info = getBackupInfo(data);
        setBackupPreview({ data, info });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to read backup file');
    } finally {
      setIsImporting(false);
    }
  };
  
  const handleRestore = async () => {
    if (!backupPreview) return;
    
    Alert.alert(
      'Restore Backup',
      'This will REPLACE all current data. A safety backup will be created first. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          style: 'destructive',
          onPress: async () => {
            const success = await restoreFromBackup(backupPreview.data);
            if (success) {
              Alert.alert('Success', 'Data restored successfully');
              setBackupPreview(null);
            } else {
              Alert.alert('Error', 'Failed to restore data');
            }
          },
        },
      ]
    );
  };
  
  const handleMerge = async () => {
    if (!backupPreview) return;
    
    try {
      const result = await mergeFromBackup(backupPreview.data);
      Alert.alert(
        'Merge Complete',
        `Added ${result.records} new records and ${result.categories} new categories.`
      );
      setBackupPreview(null);
    } catch (error) {
      Alert.alert('Error', 'Failed to merge data');
    }
  };
  
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Backup & Restore</Text>
        <View style={styles.placeholder} />
      </View>
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Export Section */}
        <View style={styles.section}>
          <View style={styles.sectionIcon}>
            <Ionicons name="cloud-upload" size={32} color={colors.success.main} />
          </View>
          <Text style={styles.sectionTitle}>Export Data</Text>
          <Text style={styles.sectionDesc}>
            Create a backup of all your records, categories, and settings.
            The backup file can be stored safely or transferred to another device.
          </Text>
          
          <TouchableOpacity
            style={[buttonStyles.primary, styles.actionButton]}
            onPress={handleExport}
            disabled={isExporting}
          >
            {isExporting ? (
              <ActivityIndicator color={colors.primary.contrast} />
            ) : (
              <>
                <Ionicons name="download" size={20} color={colors.primary.contrast} />
                <Text style={buttonStyles.primaryText}>Export Backup</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
        
        {/* Import Section */}
        <View style={styles.section}>
          <View style={styles.sectionIcon}>
            <Ionicons name="cloud-download" size={32} color={colors.primary.main} />
          </View>
          <Text style={styles.sectionTitle}>Import Data</Text>
          <Text style={styles.sectionDesc}>
            Restore from a previously exported backup file.
            You can choose to replace all data or merge with existing.
          </Text>
          
          <TouchableOpacity
            style={[buttonStyles.secondary, styles.actionButton]}
            onPress={handlePickFile}
            disabled={isImporting}
          >
            {isImporting ? (
              <ActivityIndicator color={colors.primary.main} />
            ) : (
              <>
                <Ionicons name="folder-open" size={20} color={colors.primary.main} />
                <Text style={buttonStyles.secondaryText}>Select Backup File</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
        
        {/* Backup Preview */}
        {backupPreview && (
          <View style={styles.previewCard}>
            <View style={styles.previewHeader}>
              <Ionicons name="document-text" size={24} color={colors.accent.gold} />
              <Text style={styles.previewTitle}>Backup Preview</Text>
            </View>
            
            <View style={styles.previewStats}>
              <View style={styles.previewStat}>
                <Text style={styles.previewStatValue}>{backupPreview.info.recordCount}</Text>
                <Text style={styles.previewStatLabel}>Records</Text>
              </View>
              <View style={styles.previewStat}>
                <Text style={styles.previewStatValue}>{backupPreview.info.categoryCount}</Text>
                <Text style={styles.previewStatLabel}>Categories</Text>
              </View>
              <View style={styles.previewStat}>
                <Text style={styles.previewStatValue}>v{backupPreview.info.version}</Text>
                <Text style={styles.previewStatLabel}>Version</Text>
              </View>
            </View>
            
            <Text style={styles.previewDate}>
              Exported: {new Date(backupPreview.info.date).toLocaleDateString()}
            </Text>
            
            <View style={styles.previewActions}>
              <TouchableOpacity
                style={[buttonStyles.danger, styles.previewButton]}
                onPress={handleRestore}
              >
                <Ionicons name="swap-horizontal" size={18} color={colors.neutral.white} />
                <Text style={buttonStyles.dangerText}>Replace All</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[buttonStyles.gold, styles.previewButton]}
                onPress={handleMerge}
              >
                <Ionicons name="git-merge" size={18} color={colors.primary.dark} />
                <Text style={buttonStyles.goldText}>Merge</Text>
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity
              style={styles.cancelPreview}
              onPress={() => setBackupPreview(null)}
            >
              <Text style={styles.cancelPreviewText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}
        
        {/* Info */}
        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={20} color={colors.text.tertiary} />
          <Text style={styles.infoText}>
            Backups include all transaction records, categories, and app settings.
            PIN codes are NOT included for security reasons.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  backButton: {
    padding: spacing.xs,
  },
  title: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
    padding: spacing.base,
  },
  section: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.base,
    alignItems: 'center',
    ...shadows.sm,
  },
  sectionIcon: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral.lightest,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  sectionDesc: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: typography.fontSize.sm * 1.6,
    marginBottom: spacing.lg,
  },
  actionButton: {
    width: '100%',
  },
  previewCard: {
    backgroundColor: colors.accent.gold + '10',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.accent.gold,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  previewTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  previewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.md,
  },
  previewStat: {
    alignItems: 'center',
  },
  previewStatValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.main,
  },
  previewStatLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
  },
  previewDate: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  previewActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  previewButton: {
    flex: 1,
  },
  cancelPreview: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  cancelPreviewText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: colors.neutral.lightest,
    padding: spacing.md,
    borderRadius: borderRadius.base,
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  infoText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    lineHeight: typography.fontSize.sm * 1.5,
  },
});
