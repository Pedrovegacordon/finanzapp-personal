import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';

interface YearSelectorProps {
  selectedYear: number;
  years: number[];
  onSelectYear: (year: number) => void;
}

const YearSelector: React.FC<YearSelectorProps> = ({ selectedYear, years, onSelectYear }) => {
  const { t } = useApp();
  const [isOpen, setIsOpen] = React.useState(false);
  
  const handleSelect = (year: number) => {
    onSelectYear(year);
    setIsOpen(false);
  };
  
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.selector} onPress={() => setIsOpen(true)}>
        <View style={styles.labelContainer}>
          <Text style={styles.label}>{t('year')}</Text>
          <Text style={styles.selectedYear}>{selectedYear}</Text>
        </View>
        <Ionicons name="chevron-down" size={20} color="#666" />
      </TouchableOpacity>
      
      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsOpen(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t('selectYear')}</Text>
            <FlatList
              data={years}
              keyExtractor={(item) => item.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.yearItem,
                    item === selectedYear && styles.selectedYearItem,
                  ]}
                  onPress={() => handleSelect(item)}
                >
                  <Text
                    style={[
                      styles.yearItemText,
                      item === selectedYear && styles.selectedYearItemText,
                    ]}
                  >
                    {item}
                  </Text>
                  {item === selectedYear && (
                    <Ionicons name="checkmark" size={20} color="#1a5f2a" />
                  )}
                </TouchableOpacity>
              )}
              style={styles.yearList}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 14,
    color: '#666',
  },
  selectedYear: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a5f2a',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    width: '80%',
    maxHeight: '60%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
  },
  yearList: {
    maxHeight: 300,
  },
  yearItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  selectedYearItem: {
    backgroundColor: '#e8f5e9',
  },
  yearItemText: {
    fontSize: 18,
    color: '#333',
  },
  selectedYearItemText: {
    fontWeight: '700',
    color: '#1a5f2a',
  },
});

export default YearSelector;
