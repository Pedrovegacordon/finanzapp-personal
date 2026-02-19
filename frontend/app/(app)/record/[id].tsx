import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useApp } from '../../../src/contexts/AppContext';
import { FinanceRecord } from '../../../src/types';
import { updateRecord, getRecordById, deleteRecord } from '../../../src/services/database';
import { takePhoto, pickImage, saveReceiptImage, deleteReceiptImage } from '../../../src/services/imageStorage';
import { calculateVatValues } from '../../../src/utils/calculations';
import { parseDecimal, toISODateString, formatDate } from '../../../src/utils/formatting';

export default function RecordDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, language } = useApp();
  
  const [isLoading, setIsLoading] = useState(true);
  const [record, setRecord] = useState<FinanceRecord | null>(null);
  
  // Form state
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [merchant, setMerchant] = useState('');
  const [grossStr, setGrossStr] = useState('');
  const [vatRateStr, setVatRateStr] = useState('0');
  const [note, setNote] = useState('');
  const [receiptImagePath, setReceiptImagePath] = useState<string | undefined>();
  const [receiptImageBase64, setReceiptImageBase64] = useState<string | undefined>();
  const [showImageOptions, setShowImageOptions] = useState(false);
  
  // Calculated values
  const gross = parseDecimal(grossStr);
  const vatRate = parseDecimal(vatRateStr);
  const { vatAmount, net } = calculateVatValues(gross, vatRate);
  
  // Load record
  useEffect(() => {
    if (id) {
      loadRecord(id);
    }
  }, [id]);
  
  const loadRecord = async (recordId: string) => {
    try {
      const fetchedRecord = await getRecordById(recordId);
      if (fetchedRecord) {
        setRecord(fetchedRecord);
        setDate(new Date(fetchedRecord.date));
        setType(fetchedRecord.type);
        setMerchant(fetchedRecord.merchant);
        setGrossStr(fetchedRecord.gross.toString());
        setVatRateStr(fetchedRecord.vatRate.toString());
        setNote(fetchedRecord.note || '');
        setReceiptImagePath(fetchedRecord.receiptImagePath);
        setReceiptImageBase64(fetchedRecord.receiptImageBase64);
      }
    } catch (error) {
      console.error('Error loading record:', error);
      Alert.alert(t('error'), t('error'));
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };
  
  const handleTakePhoto = async () => {
    setShowImageOptions(false);
    const result = await takePhoto();
    if (result) {
      try {
        const savedPath = await saveReceiptImage(result.uri);
        setReceiptImagePath(savedPath);
        setReceiptImageBase64(result.base64);
      } catch (error) {
        console.error('Error saving photo:', error);
        Alert.alert(t('error'), t('error'));
      }
    }
  };
  
  const handlePickImage = async () => {
    setShowImageOptions(false);
    const result = await pickImage();
    if (result) {
      try {
        const savedPath = await saveReceiptImage(result.uri);
        setReceiptImagePath(savedPath);
        setReceiptImageBase64(result.base64);
      } catch (error) {
        console.error('Error saving image:', error);
        Alert.alert(t('error'), t('error'));
      }
    }
  };
  
  const handleRemoveImage = async () => {
    if (receiptImagePath) {
      await deleteReceiptImage(receiptImagePath);
    }
    setReceiptImagePath(undefined);
    setReceiptImageBase64(undefined);
  };
  
  const validateForm = (): boolean => {
    if (!merchant.trim()) {
      Alert.alert(t('error'), t('merchantRequired'));
      return false;
    }
    if (!grossStr || gross <= 0) {
      Alert.alert(t('error'), t('grossRequired'));
      return false;
    }
    if (isNaN(gross)) {
      Alert.alert(t('error'), t('invalidGross'));
      return false;
    }
    if (isNaN(vatRate) || vatRate < 0 || vatRate > 100) {
      Alert.alert(t('error'), t('invalidVatRate'));
      return false;
    }
    return true;
  };
  
  const handleSave = async () => {
    if (!validateForm() || !id) return;
    
    const recordData = {
      date: toISODateString(date),
      type,
      merchant: merchant.trim(),
      gross,
      vatRate,
      vatAmount,
      net,
      note: note.trim() || undefined,
      receiptImagePath,
      receiptImageBase64,
    };
    
    try {
      await updateRecord(id, recordData);
      router.back();
    } catch (error) {
      console.error('Error saving record:', error);
      Alert.alert(t('error'), t('error'));
    }
  };
  
  const handleDelete = () => {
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
              if (receiptImagePath) {
                await deleteReceiptImage(receiptImagePath);
              }
              if (id) {
                await deleteRecord(id);
              }
              router.back();
            } catch (error) {
              console.error('Error deleting record:', error);
              Alert.alert(t('error'), t('error'));
            }
          },
        },
      ]
    );
  };
  
  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1a5f2a" />
      </SafeAreaView>
    );
  }
  
  if (!record) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text style={styles.errorText}>{t('error')}</Text>
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Date Picker */}
          <View style={styles.section}>
            <Text style={styles.label}>{t('date')}</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Ionicons name="calendar-outline" size={20} color="#1a5f2a" />
              <Text style={styles.dateText}>{formatDate(toISODateString(date), language)}</Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                maximumDate={new Date()}
              />
            )}
          </View>
          
          {/* Type Toggle */}
          <View style={styles.section}>
            <Text style={styles.label}>{t('type')}</Text>
            <View style={styles.typeToggle}>
              <TouchableOpacity
                style={[styles.typeButton, type === 'expense' && styles.typeButtonActiveExpense]}
                onPress={() => setType('expense')}
              >
                <Ionicons
                  name="arrow-down-circle"
                  size={20}
                  color={type === 'expense' ? 'white' : '#dc3545'}
                />
                <Text style={[styles.typeButtonText, type === 'expense' && styles.typeButtonTextActive]}>
                  {t('expense')}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.typeButton, type === 'income' && styles.typeButtonActiveIncome]}
                onPress={() => setType('income')}
              >
                <Ionicons
                  name="arrow-up-circle"
                  size={20}
                  color={type === 'income' ? 'white' : '#28a745'}
                />
                <Text style={[styles.typeButtonText, type === 'income' && styles.typeButtonTextActive]}>
                  {t('incomeType')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {/* Merchant */}
          <View style={styles.section}>
            <Text style={styles.label}>{t('merchant')}</Text>
            <TextInput
              style={styles.input}
              value={merchant}
              onChangeText={setMerchant}
              placeholder={t('merchantPlaceholder')}
              placeholderTextColor="#aaa"
            />
          </View>
          
          {/* Gross Amount */}
          <View style={styles.section}>
            <Text style={styles.label}>{t('gross')}</Text>
            <TextInput
              style={styles.input}
              value={grossStr}
              onChangeText={setGrossStr}
              placeholder={t('grossPlaceholder')}
              placeholderTextColor="#aaa"
              keyboardType="decimal-pad"
            />
          </View>
          
          {/* VAT Rate */}
          <View style={styles.section}>
            <Text style={styles.label}>{t('vatRate')}</Text>
            <TextInput
              style={styles.input}
              value={vatRateStr}
              onChangeText={setVatRateStr}
              placeholder={t('vatRatePlaceholder')}
              placeholderTextColor="#aaa"
              keyboardType="decimal-pad"
            />
          </View>
          
          {/* Calculated VAT Amount (read-only) */}
          <View style={styles.section}>
            <Text style={styles.label}>{t('vatAmount')}</Text>
            <View style={styles.readOnlyField}>
              <Text style={styles.readOnlyText}>CHF {vatAmount.toFixed(2)}</Text>
            </View>
          </View>
          
          {/* Calculated Net (read-only) */}
          <View style={styles.section}>
            <Text style={styles.label}>{t('net')}</Text>
            <View style={styles.readOnlyField}>
              <Text style={styles.readOnlyText}>CHF {net.toFixed(2)}</Text>
            </View>
          </View>
          
          {/* Note */}
          <View style={styles.section}>
            <Text style={styles.label}>{t('note')}</Text>
            <TextInput
              style={[styles.input, styles.noteInput]}
              value={note}
              onChangeText={setNote}
              placeholder={t('notePlaceholder')}
              placeholderTextColor="#aaa"
              multiline
              numberOfLines={3}
            />
          </View>
          
          {/* Receipt Photo */}
          <View style={styles.section}>
            <Text style={styles.label}>{t('receipt')}</Text>
            {receiptImageBase64 ? (
              <View style={styles.imagePreviewContainer}>
                <Image
                  source={{ uri: `data:image/jpeg;base64,${receiptImageBase64}` }}
                  style={styles.imagePreview}
                  resizeMode="cover"
                />
                <TouchableOpacity style={styles.removeImageButton} onPress={handleRemoveImage}>
                  <Ionicons name="close-circle" size={28} color="#dc3545" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.attachButton}
                onPress={() => setShowImageOptions(true)}
              >
                <Ionicons name="camera-outline" size={24} color="#1a5f2a" />
                <Text style={styles.attachButtonText}>{t('attachReceipt')}</Text>
              </TouchableOpacity>
            )}
          </View>
          
          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Ionicons name="checkmark" size={24} color="white" />
              <Text style={styles.saveButtonText}>{t('save')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <Ionicons name="trash" size={24} color="white" />
              <Text style={styles.deleteButtonText}>{t('delete')}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      
      {/* Image Options Modal */}
      <Modal
        visible={showImageOptions}
        transparent
        animationType="fade"
        onRequestClose={() => setShowImageOptions(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowImageOptions(false)}
        >
          <View style={styles.imageOptionsContent}>
            <TouchableOpacity style={styles.imageOption} onPress={handleTakePhoto}>
              <Ionicons name="camera" size={28} color="#1a5f2a" />
              <Text style={styles.imageOptionText}>{t('takePhoto')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.imageOption} onPress={handlePickImage}>
              <Ionicons name="images" size={28} color="#1a5f2a" />
              <Text style={styles.imageOptionText}>{t('chooseFromGallery')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.cancelOption}
              onPress={() => setShowImageOptions(false)}
            >
              <Text style={styles.cancelOptionText}>{t('cancel')}</Text>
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
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  errorText: {
    fontSize: 16,
    color: '#dc3545',
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  noteInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    gap: 12,
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  typeToggle: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    gap: 8,
  },
  typeButtonActiveExpense: {
    backgroundColor: '#dc3545',
    borderColor: '#dc3545',
  },
  typeButtonActiveIncome: {
    backgroundColor: '#28a745',
    borderColor: '#28a745',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  typeButtonTextActive: {
    color: 'white',
  },
  readOnlyField: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  readOnlyText: {
    fontSize: 16,
    color: '#666',
  },
  attachButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: '#1a5f2a',
    borderStyle: 'dashed',
    gap: 12,
  },
  attachButtonText: {
    fontSize: 16,
    color: '#1a5f2a',
    fontWeight: '500',
  },
  imagePreviewContainer: {
    position: 'relative',
    alignItems: 'center',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'white',
    borderRadius: 14,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  saveButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a5f2a',
    borderRadius: 12,
    paddingVertical: 16,
    gap: 8,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dc3545',
    borderRadius: 12,
    paddingVertical: 16,
    gap: 8,
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  imageOptionsContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  imageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    marginBottom: 12,
    gap: 16,
  },
  imageOptionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  cancelOption: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  cancelOptionText: {
    fontSize: 16,
    color: '#666',
  },
});
