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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useApp } from '../../src/contexts/AppContext';
import { FinanceRecord, Category, OCRResult } from '../../src/types';
import { createRecord } from '../../src/services/database';
import { takePhoto, pickImage, saveReceiptImage, deleteReceiptImage } from '../../src/services/imageStorage';
import { calculateVatValues } from '../../src/utils/calculations';
import { parseDecimal, toISODateString, formatDate } from '../../src/utils/formatting';
import { getCategoriesByType } from '../../src/features/categories/categoriesService';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';
import { buttonStyles, inputStyles } from '../../src/theme/components';
import ReceiptScanner from '../../src/features/scanner/ReceiptScanner';

export default function AddRecordScreen() {
  const router = useRouter();
  const { t, language } = useApp();
  
  // Form state
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [merchant, setMerchant] = useState('');
  const [grossStr, setGrossStr] = useState('');
  const [vatRateStr, setVatRateStr] = useState('8.1');
  const [note, setNote] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [receiptImagePath, setReceiptImagePath] = useState<string | undefined>();
  const [receiptImageBase64, setReceiptImageBase64] = useState<string | undefined>();
  
  // UI state
  const [showImageOptions, setShowImageOptions] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Calculated values
  const gross = parseDecimal(grossStr);
  const vatRate = parseDecimal(vatRateStr);
  const { vatAmount, net } = calculateVatValues(gross, vatRate);
  
  useEffect(() => {
    loadCategories();
  }, [type]);
  
  const loadCategories = async () => {
    const cats = await getCategoriesByType(type);
    setCategories(cats);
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
  
  const handleScanComplete = (data: OCRResult['extractedData']) => {
    setShowScanner(false);
    
    if (data) {
      if (data.amount) {
        setGrossStr(data.amount.toFixed(2));
      }
      if (data.date) {
        setDate(new Date(data.date));
      }
      if (data.vendor) {
        setMerchant(data.vendor);
      }
      if (data.vatRate) {
        setVatRateStr(data.vatRate.toString());
      }
    }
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
    if (!validateForm()) return;
    
    const recordData = {
      date: toISODateString(date),
      type,
      merchant: merchant.trim(),
      gross,
      vatRate,
      vatAmount,
      net,
      categoryId,
      note: note.trim() || undefined,
      receiptImagePath,
      receiptImageBase64,
      ocrText: undefined,
      ocrExtractedData: undefined,
    };
    
    try {
      await createRecord(recordData);
      router.back();
    } catch (error) {
      console.error('Error saving record:', error);
      Alert.alert(t('error'), t('error'));
    }
  };
  
  const selectedCategory = categories.find(c => c.id === categoryId);
  
  if (showScanner) {
    return (
      <ReceiptScanner
        onScanComplete={handleScanComplete}
        onCancel={() => setShowScanner(false)}
      />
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
          {/* Scan Receipt Button */}
          <TouchableOpacity
            style={styles.scanButton}
            onPress={() => setShowScanner(true)}
          >
            <Ionicons name="scan" size={24} color={colors.accent.gold} />
            <View style={styles.scanButtonContent}>
              <Text style={styles.scanButtonTitle}>Scan Receipt</Text>
              <Text style={styles.scanButtonDesc}>Auto-fill from photo</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.neutral.medium} />
          </TouchableOpacity>
          
          {/* Type Toggle */}
          <View style={styles.section}>
            <Text style={inputStyles.label}>{t('type')}</Text>
            <View style={styles.typeToggle}>
              <TouchableOpacity
                style={[styles.typeButton, type === 'expense' && styles.typeButtonActiveExpense]}
                onPress={() => setType('expense')}
              >
                <Ionicons
                  name="arrow-down-circle"
                  size={20}
                  color={type === 'expense' ? 'white' : colors.danger.main}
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
                  color={type === 'income' ? 'white' : colors.success.main}
                />
                <Text style={[styles.typeButtonText, type === 'income' && styles.typeButtonTextActive]}>
                  {t('incomeType')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {/* Date Picker */}
          <View style={styles.section}>
            <Text style={inputStyles.label}>{t('date')}</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Ionicons name="calendar" size={20} color={colors.primary.main} />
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
          
          {/* Merchant */}
          <View style={styles.section}>
            <Text style={inputStyles.label}>{t('merchant')}</Text>
            <TextInput
              style={inputStyles.field}
              value={merchant}
              onChangeText={setMerchant}
              placeholder={t('merchantPlaceholder')}
              placeholderTextColor={colors.text.tertiary}
            />
          </View>
          
          {/* Category */}
          <View style={styles.section}>
            <Text style={inputStyles.label}>Category</Text>
            <TouchableOpacity
              style={styles.categoryButton}
              onPress={() => setShowCategoryPicker(true)}
            >
              {selectedCategory ? (
                <>
                  <View style={[styles.categoryDot, { backgroundColor: selectedCategory.color }]} />
                  <Text style={styles.categoryText}>{selectedCategory.name}</Text>
                </>
              ) : (
                <>
                  <Ionicons name="pricetag" size={20} color={colors.neutral.medium} />
                  <Text style={styles.categoryPlaceholder}>Select category</Text>
                </>
              )}
              <Ionicons name="chevron-forward" size={20} color={colors.neutral.medium} />
            </TouchableOpacity>
          </View>
          
          {/* Amount Fields */}
          <View style={styles.amountRow}>
            <View style={[styles.section, { flex: 2 }]}>
              <Text style={inputStyles.label}>{t('gross')}</Text>
              <TextInput
                style={inputStyles.field}
                value={grossStr}
                onChangeText={setGrossStr}
                placeholder="0.00"
                placeholderTextColor={colors.text.tertiary}
                keyboardType="decimal-pad"
              />
            </View>
            
            <View style={[styles.section, { flex: 1 }]}>
              <Text style={inputStyles.label}>{t('vatRate')}</Text>
              <TextInput
                style={inputStyles.field}
                value={vatRateStr}
                onChangeText={setVatRateStr}
                placeholder="8.1"
                placeholderTextColor={colors.text.tertiary}
                keyboardType="decimal-pad"
              />
            </View>
          </View>
          
          {/* Calculated Values */}
          <View style={styles.calculatedRow}>
            <View style={styles.calculatedItem}>
              <Text style={styles.calculatedLabel}>{t('vatAmount')}</Text>
              <Text style={styles.calculatedValue}>CHF {vatAmount.toFixed(2)}</Text>
            </View>
            <View style={styles.calculatedItem}>
              <Text style={styles.calculatedLabel}>{t('net')}</Text>
              <Text style={styles.calculatedValue}>CHF {net.toFixed(2)}</Text>
            </View>
          </View>
          
          {/* Note */}
          <View style={styles.section}>
            <Text style={inputStyles.label}>{t('note')}</Text>
            <TextInput
              style={[inputStyles.field, styles.noteInput]}
              value={note}
              onChangeText={setNote}
              placeholder={t('notePlaceholder')}
              placeholderTextColor={colors.text.tertiary}
              multiline
              numberOfLines={3}
            />
          </View>
          
          {/* Receipt Photo */}
          <View style={styles.section}>
            <Text style={inputStyles.label}>{t('receipt')}</Text>
            {receiptImageBase64 ? (
              <View style={styles.imagePreviewContainer}>
                <Image
                  source={{ uri: `data:image/jpeg;base64,${receiptImageBase64}` }}
                  style={styles.imagePreview}
                  resizeMode="cover"
                />
                <TouchableOpacity style={styles.removeImageButton} onPress={handleRemoveImage}>
                  <Ionicons name="close-circle" size={28} color={colors.danger.main} />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.attachButton}
                onPress={() => setShowImageOptions(true)}
              >
                <Ionicons name="camera" size={24} color={colors.primary.main} />
                <Text style={styles.attachButtonText}>{t('attachReceipt')}</Text>
              </TouchableOpacity>
            )}
          </View>
          
          {/* Save Button */}
          <TouchableOpacity style={[buttonStyles.gold, styles.saveButton]} onPress={handleSave}>
            <Ionicons name="checkmark" size={24} color={colors.primary.dark} />
            <Text style={buttonStyles.goldText}>{t('save')}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
      
      {/* Category Picker Modal */}
      <Modal visible={showCategoryPicker} transparent animationType="slide">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowCategoryPicker(false)}
        >
          <View style={styles.categoryPickerContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Select Category</Text>
            <ScrollView style={styles.categoryList}>
              <TouchableOpacity
                style={styles.categoryOption}
                onPress={() => {
                  setCategoryId(undefined);
                  setShowCategoryPicker(false);
                }}
              >
                <Ionicons name="close-circle" size={24} color={colors.neutral.medium} />
                <Text style={styles.categoryOptionText}>No category</Text>
              </TouchableOpacity>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryOption, categoryId === cat.id && styles.categoryOptionActive]}
                  onPress={() => {
                    setCategoryId(cat.id);
                    setShowCategoryPicker(false);
                  }}
                >
                  <View style={[styles.categoryIcon, { backgroundColor: cat.color + '20' }]}>
                    <Ionicons name={cat.icon as any} size={20} color={cat.color} />
                  </View>
                  <Text style={styles.categoryOptionText}>{cat.name}</Text>
                  {categoryId === cat.id && (
                    <Ionicons name="checkmark" size={20} color={colors.accent.gold} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
      
      {/* Image Options Modal */}
      <Modal visible={showImageOptions} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowImageOptions(false)}
        >
          <View style={styles.imageOptionsContent}>
            <TouchableOpacity style={styles.imageOption} onPress={handleTakePhoto}>
              <Ionicons name="camera" size={28} color={colors.primary.main} />
              <Text style={styles.imageOptionText}>{t('takePhoto')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.imageOption} onPress={handlePickImage}>
              <Ionicons name="images" size={28} color={colors.primary.main} />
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
    backgroundColor: colors.background.primary,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.base,
    paddingBottom: spacing['3xl'],
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent.gold + '15',
    padding: spacing.base,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.accent.gold,
  },
  scanButtonContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  scanButtonTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  scanButtonDesc: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  section: {
    marginBottom: spacing.base,
  },
  typeToggle: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.base,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing.sm,
  },
  typeButtonActiveExpense: {
    backgroundColor: colors.danger.main,
    borderColor: colors.danger.main,
  },
  typeButtonActiveIncome: {
    backgroundColor: colors.success.main,
    borderColor: colors.success.main,
  },
  typeButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
  },
  typeButtonTextActive: {
    color: 'white',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.base,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing.md,
  },
  dateText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.base,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing.sm,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  categoryText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  categoryPlaceholder: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.tertiary,
  },
  amountRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  calculatedRow: {
    flexDirection: 'row',
    backgroundColor: colors.neutral.lightest,
    borderRadius: borderRadius.base,
    padding: spacing.md,
    marginBottom: spacing.base,
  },
  calculatedItem: {
    flex: 1,
    alignItems: 'center',
  },
  calculatedLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
  },
  calculatedValue: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginTop: spacing.xxs,
  },
  noteInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  attachButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.base,
    paddingVertical: spacing.lg,
    borderWidth: 2,
    borderColor: colors.primary.main,
    borderStyle: 'dashed',
    gap: spacing.sm,
  },
  attachButtonText: {
    fontSize: typography.fontSize.base,
    color: colors.primary.main,
    fontWeight: typography.fontWeight.medium,
  },
  imagePreviewContainer: {
    position: 'relative',
    alignItems: 'center',
  },
  imagePreview: {
    width: '100%',
    height: 180,
    borderRadius: borderRadius.base,
  },
  removeImageButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.full,
  },
  saveButton: {
    marginTop: spacing.lg,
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
    marginBottom: spacing.md,
  },
  categoryPickerContent: {
    backgroundColor: colors.background.card,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
    maxHeight: '70%',
  },
  categoryList: {
    maxHeight: 400,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    gap: spacing.md,
  },
  categoryOptionActive: {
    backgroundColor: colors.accent.gold + '10',
    marginHorizontal: -spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.base,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryOptionText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  imageOptionsContent: {
    backgroundColor: colors.background.card,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  imageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.base,
    borderRadius: borderRadius.base,
    backgroundColor: colors.neutral.lightest,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  imageOptionText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  cancelOption: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  cancelOptionText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
});
