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
import { getYearsArray } from '../../src/utils/formatting';
import RecordItem from '../../src/components/RecordItem';
import TotalsSummaryCard from '../../src/components/TotalsSummaryCard';
import YearSelector from '../../src/components/YearSelector';

export default function HomeScreen() {
  const router = useRouter();
  const { t, language } = useApp();
  
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense');
  const [records, setRecords] = useState<FinanceRecord[]>([]);
  const [totals, setTotals] = useState<TotalsSummary>({ totalGross: 0, totalVat: 0, totalNet: 0, count: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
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
              Alert.alert(t('error'), t('error'));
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
  
  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Ionicons
        name={activeTab === 'expense' ? 'cart-outline' : 'cash-outline'}
        size={64}
        color="#ccc"
      />
      <Text style={styles.emptyText}>{t('noRecords')}</Text>
      <Text style={styles.emptySubtext}>{t('addFirst')}</Text>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push('/(app)/add-record')}
      >
        <Ionicons name="add" size={24} color="white" />
        <Text style={styles.addButtonText}>{t('addRecord')}</Text>
      </TouchableOpacity>
    </View>
  );
  
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <View style={styles.header}>
        <YearSelector
          selectedYear={selectedYear}
          years={years}
          onSelectYear={setSelectedYear}
        />
        
        <TouchableOpacity
          style={styles.exportButton}
          onPress={() => setShowExportMenu(true)}
        >
          <Ionicons name="share-outline" size={22} color="#1a5f2a" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'expense' && styles.activeTab]}
          onPress={() => setActiveTab('expense')}
        >
          <Ionicons
            name="arrow-down-circle"
            size={20}
            color={activeTab === 'expense' ? '#dc3545' : '#888'}
          />
          <Text style={[styles.tabText, activeTab === 'expense' && styles.activeTabTextExpense]}>
            {t('expenses')}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'income' && styles.activeTab]}
          onPress={() => setActiveTab('income')}
        >
          <Ionicons
            name="arrow-up-circle"
            size={20}
            color={activeTab === 'income' ? '#28a745' : '#888'}
          />
          <Text style={[styles.tabText, activeTab === 'income' && styles.activeTabTextIncome]}>
            {t('income')}
          </Text>
        </TouchableOpacity>
      </View>
      
      <TotalsSummaryCard totals={totals} type={activeTab} />
      
      <FlatList
        data={records}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <RecordItem
            record={item}
            language={language}
            onPress={() => router.push(`/(app)/record/${item.id}`)}
            onLongPress={() => handleDeleteRecord(item)}
          />
        )}
        ListEmptyComponent={renderEmptyList}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={loadData}
            colors={['#1a5f2a']}
            tintColor="#1a5f2a"
          />
        }
        contentContainerStyle={records.length === 0 ? styles.emptyList : styles.listContent}
        showsVerticalScrollIndicator={false}
      />
      
      {/* Export Menu Modal */}
      <Modal
        visible={showExportMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowExportMenu(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowExportMenu(false)}
        >
          <View style={styles.exportMenuContent}>
            <Text style={styles.exportMenuTitle}>{t('exportYear')} {selectedYear}</Text>
            
            <TouchableOpacity style={styles.exportMenuItem} onPress={handleExportCSV}>
              <Ionicons name="document-text-outline" size={24} color="#1a5f2a" />
              <Text style={styles.exportMenuItemText}>{t('exportCsv')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.exportMenuItem} onPress={handleExportPDF}>
              <Ionicons name="document-outline" size={24} color="#dc3545" />
              <Text style={styles.exportMenuItemText}>{t('exportPdf')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.exportMenuCancel}
              onPress={() => setShowExportMenu(false)}
            >
              <Text style={styles.exportMenuCancelText}>{t('cancel')}</Text>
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
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 12,
  },
  exportButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  activeTab: {
    backgroundColor: '#f5f5f5',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
  },
  activeTabTextExpense: {
    color: '#dc3545',
  },
  activeTabTextIncome: {
    color: '#28a745',
  },
  listContent: {
    paddingBottom: 100,
  },
  emptyList: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#888',
    marginTop: 8,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a5f2a',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    marginTop: 24,
    gap: 8,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  exportMenuContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  exportMenuTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  exportMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    marginBottom: 12,
    gap: 16,
  },
  exportMenuItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  exportMenuCancel: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  exportMenuCancelText: {
    fontSize: 16,
    color: '#666',
  },
});
