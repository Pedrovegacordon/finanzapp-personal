import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FinanceRecord, Language } from '../types';
import { formatCHF, formatDate } from '../utils/formatting';

interface RecordItemProps {
  record: FinanceRecord;
  language: Language;
  onPress: () => void;
  onLongPress: () => void;
}

const RecordItem: React.FC<RecordItemProps> = ({ record, language, onPress, onLongPress }) => {
  const isExpense = record.type === 'expense';
  
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <View style={styles.leftSection}>
        <View style={[styles.typeIndicator, isExpense ? styles.expenseIndicator : styles.incomeIndicator]}>
          <Ionicons
            name={isExpense ? 'arrow-down' : 'arrow-up'}
            size={16}
            color="white"
          />
        </View>
        <View style={styles.details}>
          <Text style={styles.merchant} numberOfLines={1}>{record.merchant}</Text>
          <Text style={styles.date}>{formatDate(record.date, language)}</Text>
          {record.note && (
            <Text style={styles.note} numberOfLines={1}>{record.note}</Text>
          )}
        </View>
      </View>
      
      <View style={styles.rightSection}>
        <Text style={[styles.amount, isExpense ? styles.expenseAmount : styles.incomeAmount]}>
          {isExpense ? '-' : '+'}{formatCHF(record.gross)}
        </Text>
        {record.vatRate > 0 && (
          <Text style={styles.vat}>IVA: {record.vatRate.toFixed(1)}%</Text>
        )}
        {record.receiptImageBase64 && (
          <Ionicons name="image-outline" size={14} color="#888" style={styles.imageIcon} />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  typeIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  expenseIndicator: {
    backgroundColor: '#dc3545',
  },
  incomeIndicator: {
    backgroundColor: '#28a745',
  },
  details: {
    flex: 1,
  },
  merchant: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  date: {
    fontSize: 13,
    color: '#666',
  },
  note: {
    fontSize: 12,
    color: '#888',
    fontStyle: 'italic',
    marginTop: 2,
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
  },
  expenseAmount: {
    color: '#dc3545',
  },
  incomeAmount: {
    color: '#28a745',
  },
  vat: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  imageIcon: {
    marginTop: 4,
  },
});

export default RecordItem;
