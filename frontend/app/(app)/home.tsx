import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../src/contexts/AppContext';
import { FinanceRecord, TotalsSummary } from '../../src/types';
import {
  getRecordsByYearAndType,
  getTotalsByYearAndType,
  deleteRecord,
  getRecordsByYear,
} from '../../src/services/database';
import { exportToCSV, exportToPDF, shareFile } from '../../src/services/export';
import { deleteReceiptImage } from '../../src/services/imageStorage';
import { getYearsArray, formatCHF, formatDate } from '../../src/utils/formatting';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';
import { cardStyles, buttonStyles, emptyStateStyles } from '../../src/theme/components';

export default function HomeScreen() {
  const router = useRouter();
  const { t, language } = useApp();
  
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense');
  const [records, setRecords] = useState<FinanceRecord[]>([]);
  const [totals, setTotals] = useState<TotalsSummary>({ totalGross: 0, totalVat: 0, totalNet: 0, count: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const years = getYearsArray();
  
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [fetchedRecords, fetchedTotals] = await Promise.all([
        getRecordsByYearAndType(selectedYear, activeTab),
        getTotalsByYearAndType(selectedYear, activeTab),
      ]);
      setRecords(fetchedRecords);
      setTotals(fetchedTotals);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedYear, activeTab]);
  
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );
  
  const handleDeleteRecord = (record: FinanceRecord) => {
    Alert.alert(
      t('deleteConfirmTitle'),
      t('deleteConfirmMessage'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              if (record.receiptImagePath) {
                await deleteReceiptImage(record.receiptImagePath);
              }
              await deleteRecord(record.id);
              loadData();
            } catch (error) {
              console.error('Error deleting record:', error);
            }
          },
        },
      ]
    );
  };
  
  const handleExportCSV = async () => {
    setShowExportMenu(false);
    try {
      const allRecords = await getRecordsByYear(selectedYear);
      if (allRecords.length === 0) {
        Alert.alert(t('export'), t('noDataToExport'));
        return;
      }
      const filePath = await exportToCSV(allRecords, selectedYear, language);
      await shareFile(filePath);
    } catch (error) {
      console.error('Error exporting CSV:', error);
      Alert.alert(t('error'), t('exportError'));
    }
  };
  
  const handleExportPDF = async () => {
    setShowExportMenu(false);
    try {
      const allRecords = await getRecordsByYear(selectedYear);
      if (allRecords.length === 0) {
        Alert.alert(t('export'), t('noDataToExport'));
        return;
      }
      const expenseTotals = await getTotalsByYearAndType(selectedYear, 'expense');
      const incomeTotals = await getTotalsByYearAndType(selectedYear, 'income');
      const filePath = await exportToPDF(allRecords, expenseTotals, incomeTotals, selectedYear, language);
      await shareFile(filePath);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      Alert.alert(t('error'), t('exportError'));
    }
  };
  
  const renderHeader = () => (
    <View>
      {/* Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryHeader}>
          <View>
            <Text style={styles.summaryLabel}>
              {activeTab === 'expense' ? 'Total Expenses' : 'Total Income'}
            </Text>
            <Text style={styles.summaryAmount}>{formatCHF(totals.totalGross)}</Text>
          </View>
          <View style={styles.yearBadge}>
            <TouchableOpacity onPress={() => setShowYearPicker(true)} style={styles.yearButton}>
              <Text style={styles.yearText}>{selectedYear}</Text>
              <Ionicons name="chevron-down" size={16} color={colors.accent.gold} />
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.summaryDetails}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryItemLabel}>Net</Text>
            <Text style={styles.summaryItemValue}>{formatCHF(totals.totalNet)}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryItemLabel}>VAT</Text>
            <Text style={styles.summaryItemValue}>{formatCHF(totals.totalVat)}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryItemLabel}>Count</Text>
            <Text style={styles.summaryItemValue}>{totals.count}</Text>
          </View>
        </View>
      </View>
      
      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'expense' && styles.tabActiveExpense]}
          onPress={() => setActiveTab('expense')}
        >
          <Ionicons
            name="arrow-down-circle"
            size={18}
            color={activeTab === 'expense' ? colors.danger.main : colors.neutral.medium}
          />
          <Text style={[styles.tabText, activeTab === 'expense' && styles.tabTextActiveExpense]}>
            {t('expenses')}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'income' && styles.tabActiveIncome]}
          onPress={() => setActiveTab('income')}
        >
          <Ionicons
            name="arrow-up-circle"
            size={18}
            color={activeTab === 'income' ? colors.success.main : colors.neutral.medium}
          />
          <Text style={[styles.tabText, activeTab === 'income' && styles.tabTextActiveIncome]}>
            {t('income')}
          </Text>
        </TouchableOpacity>
      </View>
      
      <Text style={styles.sectionTitle}>Recent Transactions</Text>
    </View>
  );
  
  const renderItem = ({ item }: { item: FinanceRecord }) => (
    <TouchableOpacity
      style={styles.recordCard}
      onPress={() => router.push(`/(app)/record/${item.id}`)}
      onLongPress={() => handleDeleteRecord(item)}
    >
      <View style={[
        styles.recordIndicator,
        { backgroundColor: item.type === 'expense' ? colors.danger.main : colors.success.main }
      ]} />
      <View style={styles.recordContent}>
        <View style={styles.recordMain}>
          <Text style={styles.recordMerchant} numberOfLines={1}>{item.merchant}</Text>
          <Text style={styles.recordDate}>{formatDate(item.date, language)}</Text>
        </View>
        <View style={styles.recordAmount}>
          <Text style={[
            styles.recordAmountText,
            { color: item.type === 'expense' ? colors.danger.main : colors.success.main }
          ]}>
            {item.type === 'expense' ? '-' : '+'}{formatCHF(item.gross)}
          </Text>
          {item.vatRate > 0 && (
            <Text style={styles.recordVat}>{item.vatRate}% VAT</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
  
  const renderEmpty = () => (
    <View style={emptyStateStyles.container}>
      <Ionicons
        name={activeTab === 'expense' ? 'receipt-outline' : 'wallet-outline'}
        size={80}
        color={colors.neutral.light}
        style={emptyStateStyles.icon}
      />
      <Text style={emptyStateStyles.title}>{t('noRecords')}</Text>
      <Text style={emptyStateStyles.description}>{t('addFirst')}</Text>
      <TouchableOpacity
        style={[buttonStyles.gold, { marginTop: spacing.lg }]}
        onPress={() => router.push('/(app)/add-record')}
      >
        <Ionicons name="add" size={20} color={colors.primary.dark} />
        <Text style={buttonStyles.goldText}>{t('addRecord')}</Text>
      </TouchableOpacity>
    </View>
  );
  
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      {/* Header Actions */}
      <View style={styles.headerActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setShowExportMenu(true)}
        >
          <Ionicons name="share-outline" size={22} color={colors.primary.contrast} />
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={records}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={loadData}
            colors={[colors.accent.gold]}
            tintColor={colors.accent.gold}
          />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
      
      {/* Year Picker Modal */}
      <Modal visible={showYearPicker} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowYearPicker(false)}
        >
          <View style={styles.yearPickerContent}>
            <Text style={styles.modalTitle}>{t('selectYear')}</Text>
            {years.map(year => (
              <TouchableOpacity
                key={year}
                style={[styles.yearOption, year === selectedYear && styles.yearOptionActive]}
                onPress={() => {
                  setSelectedYear(year);
                  setShowYearPicker(false);
                }}
              >
                <Text style={[styles.yearOptionText, year === selectedYear && styles.yearOptionTextActive]}>
                  {year}
                </Text>
                {year === selectedYear && (
                  <Ionicons name="checkmark" size={20} color={colors.accent.gold} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
      
      {/* Export Menu Modal */}
      <Modal visible={showExportMenu} transparent animationType="slide">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowExportMenu(false)}
        >
          <View style={styles.exportMenuContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>{t('exportYear')} {selectedYear}</Text>
            
            <TouchableOpacity style={styles.exportMenuItem} onPress={handleExportCSV}>
              <View style={[styles.exportIcon, { backgroundColor: colors.success.light }]}>
                <Ionicons name="document-text" size={24} color={colors.success.main} />
              </View>
              <View style={styles.exportItemContent}>
                <Text style={styles.exportItemTitle}>{t('exportCsv')}</Text>
                <Text style={styles.exportItemDesc}>Excel compatible format</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.neutral.medium} />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.exportMenuItem} onPress={handleExportPDF}>
              <View style={[styles.exportIcon, { backgroundColor: colors.danger.light }]}>
                <Ionicons name="document" size={24} color={colors.danger.main} />
              </View>
              <View style={styles.exportItemContent}>
                <Text style={styles.exportItemTitle}>{t('exportPdf')}</Text>
                <Text style={styles.exportItemDesc}>Professional report format</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.neutral.medium} />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.cancelButton} onPress={() => setShowExportMenu(false)}>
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
  headerActions: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.base,
    zIndex: 10,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.base,
    backgroundColor: colors.primary.light,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: spacing.base,
    paddingBottom: 100,
  },
  summaryCard: {
    backgroundColor: colors.primary.main,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing.base,
    ...shadows.xl,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  summaryLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral.light,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  summaryAmount: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.contrast,
    marginTop: spacing.xs,
  },
  yearBadge: {
    backgroundColor: colors.primary.light,
    borderRadius: borderRadius.base,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  yearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  yearText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.accent.gold,
  },
  summaryDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryItemLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral.light,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryItemValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary.contrast,
    marginTop: spacing.xxs,
  },
  summaryDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.primary.light,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.xs,
    marginBottom: spacing.base,
    ...shadows.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.base,
    gap: spacing.sm,
  },
  tabActiveExpense: {
    backgroundColor: colors.danger.light,
  },
  tabActiveIncome: {
    backgroundColor: colors.success.light,
  },
  tabText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.neutral.medium,
  },
  tabTextActiveExpense: {
    color: colors.danger.main,
  },
  tabTextActiveIncome: {
    color: colors.success.main,
  },
  sectionTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  recordCard: {
    flexDirection: 'row',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.base,
    marginBottom: spacing.sm,
    overflow: 'hidden',
    ...shadows.sm,
  },
  recordIndicator: {
    width: 4,
  },
  recordContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.base,
  },
  recordMain: {
    flex: 1,
    marginRight: spacing.base,
  },
  recordMerchant: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.xxs,
  },
  recordDate: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  recordAmount: {
    alignItems: 'flex-end',
  },
  recordAmountText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
  },
  recordVat: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xxs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: colors.neutral.light,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: spacing.base,
  },
  modalTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  yearPickerContent: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    margin: spacing.lg,
    maxHeight: '60%',
  },
  yearOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.base,
    borderRadius: borderRadius.base,
  },
  yearOptionActive: {
    backgroundColor: colors.primary.main,
  },
  yearOptionText: {
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
  },
  yearOptionTextActive: {
    color: colors.primary.contrast,
    fontWeight: typography.fontWeight.semibold,
  },
  exportMenuContent: {
    backgroundColor: colors.background.card,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  exportMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginBottom: spacing.sm,
  },
  exportIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.base,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.base,
  },
  exportItemContent: {
    flex: 1,
  },
  exportItemTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  exportItemDesc: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: spacing.xxs,
  },
  cancelButton: {
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  cancelButtonText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
});
