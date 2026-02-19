import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TotalsSummary } from '../types';
import { formatCHF } from '../utils/formatting';
import { useApp } from '../contexts/AppContext';

interface TotalsSummaryCardProps {
  totals: TotalsSummary;
  type: 'expense' | 'income';
}

const TotalsSummaryCard: React.FC<TotalsSummaryCardProps> = ({ totals, type }) => {
  const { t } = useApp();
  const isExpense = type === 'expense';
  
  return (
    <View style={[styles.container, isExpense ? styles.expenseContainer : styles.incomeContainer]}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('totals')}</Text>
        <Text style={styles.count}>{totals.count} {t('records')}</Text>
      </View>
      
      <View style={styles.totalsGrid}>
        <View style={styles.totalItem}>
          <Text style={styles.totalLabel}>{t('totalGross')}</Text>
          <Text style={[styles.totalValue, isExpense ? styles.expenseValue : styles.incomeValue]}>
            {formatCHF(totals.totalGross)}
          </Text>
        </View>
        
        <View style={styles.totalItem}>
          <Text style={styles.totalLabel}>{t('totalVat')}</Text>
          <Text style={[styles.totalValue, styles.vatValue]}>
            {formatCHF(totals.totalVat)}
          </Text>
        </View>
        
        <View style={styles.totalItem}>
          <Text style={styles.totalLabel}>{t('totalNet')}</Text>
          <Text style={[styles.totalValue, isExpense ? styles.expenseValue : styles.incomeValue]}>
            {formatCHF(totals.totalNet)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  expenseContainer: {
    backgroundColor: '#ffeef0',
  },
  incomeContainer: {
    backgroundColor: '#e8f5e9',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  count: {
    fontSize: 14,
    color: '#666',
  },
  totalsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  totalItem: {
    alignItems: 'center',
    flex: 1,
  },
  totalLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    textAlign: 'center',
  },
  totalValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  expenseValue: {
    color: '#dc3545',
  },
  incomeValue: {
    color: '#28a745',
  },
  vatValue: {
    color: '#666',
  },
});

export default TotalsSummaryCard;
