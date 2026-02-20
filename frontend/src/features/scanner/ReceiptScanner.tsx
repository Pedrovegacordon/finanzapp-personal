import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { colors, typography, spacing, borderRadius, shadows } from '../../theme';
import { buttonStyles } from '../../theme/components';
import { processReceiptImage, parseReceiptText, validateOCRData } from './ocrService';
import { OCRResult } from '../../types';

interface ReceiptScannerProps {
  onScanComplete: (data: OCRResult['extractedData']) => void;
  onCancel: () => void;
}

const ReceiptScanner: React.FC<ReceiptScannerProps> = ({ onScanComplete, onCancel }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  
  const requestCameraPermission = async (): Promise<boolean> => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Camera permission is needed to scan receipts.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };
  
  const takePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;
    
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
      base64: true,
    });
    
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64 || null);
    }
  };
  
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
      base64: true,
    });
    
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64 || null);
    }
  };
  
  const processImage = async () => {
    if (!imageBase64) {
      Alert.alert('Error', 'No image selected');
      return;
    }
    
    setIsProcessing(true);
    
    try {
      const result = await processReceiptImage(imageBase64);
      
      if (result.success && result.extractedData) {
        const validatedData = validateOCRData(result.extractedData);
        onScanComplete(validatedData);
      } else {
        // Even if OCR fails, provide default data
        Alert.alert(
          'Manual Entry Required',
          result.error || 'Could not extract data from receipt. Please enter details manually.',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'Continue', 
              onPress: () => onScanComplete({ 
                currency: 'CHF',
                date: new Date().toISOString().split('T')[0],
              })
            },
          ]
        );
      }
    } catch (error) {
      console.error('Processing error:', error);
      Alert.alert('Error', 'Failed to process receipt');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const clearImage = () => {
    setImageUri(null);
    setImageBase64(null);
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel} style={styles.closeButton}>
          <Ionicons name="close" size={28} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Scan Receipt</Text>
        <View style={styles.placeholder} />
      </View>
      
      <View style={styles.content}>
        {imageUri ? (
          <View style={styles.previewContainer}>
            <Image source={{ uri: imageUri }} style={styles.preview} resizeMode="contain" />
            <TouchableOpacity style={styles.clearButton} onPress={clearImage}>
              <Ionicons name="close-circle" size={32} color={colors.danger.main} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.captureArea}>
            <Ionicons name="receipt-outline" size={80} color={colors.neutral.light} />
            <Text style={styles.captureText}>Capture or select a receipt image</Text>
            <Text style={styles.captureSubtext}>
              Position the receipt clearly within the frame
            </Text>
          </View>
        )}
        
        <View style={styles.actions}>
          {!imageUri ? (
            <>
              <TouchableOpacity style={[buttonStyles.primary, styles.actionButton]} onPress={takePhoto}>
                <Ionicons name="camera" size={24} color={colors.primary.contrast} />
                <Text style={buttonStyles.primaryText}>Take Photo</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={[buttonStyles.secondary, styles.actionButton]} onPress={pickImage}>
                <Ionicons name="images" size={24} color={colors.primary.main} />
                <Text style={buttonStyles.secondaryText}>Choose from Gallery</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity 
                style={[buttonStyles.gold, styles.actionButton, isProcessing && styles.disabled]} 
                onPress={processImage}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator color={colors.primary.dark} />
                ) : (
                  <>
                    <Ionicons name="scan" size={24} color={colors.primary.dark} />
                    <Text style={buttonStyles.goldText}>Process Receipt</Text>
                  </>
                )}
              </TouchableOpacity>
              
              <TouchableOpacity style={[buttonStyles.secondary, styles.actionButton]} onPress={takePhoto}>
                <Ionicons name="camera" size={24} color={colors.primary.main} />
                <Text style={buttonStyles.secondaryText}>Retake Photo</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
        
        <View style={styles.tips}>
          <Text style={styles.tipsTitle}>Tips for best results:</Text>
          <Text style={styles.tipItem}>• Good lighting, avoid shadows</Text>
          <Text style={styles.tipItem}>• Keep receipt flat and straight</Text>
          <Text style={styles.tipItem}>• Include total amount clearly</Text>
        </View>
      </View>
    </View>
  );
};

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
  closeButton: {
    padding: spacing.xs,
  },
  title: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  placeholder: {
    width: 36,
  },
  content: {
    flex: 1,
    padding: spacing.base,
  },
  captureArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.neutral.lightest,
    borderRadius: borderRadius.xl,
    borderWidth: 2,
    borderColor: colors.border.light,
    borderStyle: 'dashed',
    marginBottom: spacing.lg,
  },
  captureText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  captureSubtext: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  previewContainer: {
    flex: 1,
    position: 'relative',
    marginBottom: spacing.lg,
  },
  preview: {
    flex: 1,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.neutral.lightest,
  },
  clearButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.full,
  },
  actions: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  actionButton: {
    width: '100%',
  },
  disabled: {
    opacity: 0.6,
  },
  tips: {
    backgroundColor: colors.neutral.lightest,
    padding: spacing.md,
    borderRadius: borderRadius.base,
  },
  tipsTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  tipItem: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    lineHeight: typography.fontSize.sm * 1.6,
  },
});

export default ReceiptScanner;
