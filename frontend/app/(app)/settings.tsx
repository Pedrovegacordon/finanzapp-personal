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
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../src/contexts/AppContext';
import { Language } from '../../src/types';
import PinInput from '../../src/components/PinInput';

export default function SettingsScreen() {
  const { t, language, setLanguage, isPinSetup, changeUserPin, resetUserPin, setupPin } = useApp();
  
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinMode, setPinMode] = useState<'current' | 'new' | 'confirm' | 'setup'>('current');
  const [currentPinInput, setCurrentPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  
  const handleLanguageSelect = async (lang: Language) => {
    await setLanguage(lang);
    setShowLanguageModal(false);
  };
  
  const handleOpenPinChange = () => {
    setCurrentPinInput('');
    setNewPinInput('');
    setPinError('');
    if (isPinSetup) {
      setPinMode('current');
    } else {
      setPinMode('setup');
    }
    setShowPinModal(true);
  };
  
  const handlePinInput = async (pin: string) => {
    if (pinMode === 'current') {
      setCurrentPinInput(pin);
      setPinMode('new');
      setPinError('');
    } else if (pinMode === 'new' || pinMode === 'setup') {
      setNewPinInput(pin);
      setPinMode('confirm');
      setPinError('');
    } else if (pinMode === 'confirm') {
      if (pin === newPinInput) {
        let success = false;
        if (isPinSetup) {
          success = await changeUserPin(currentPinInput, newPinInput);
        } else {
          success = await setupPin(newPinInput);
        }
        if (success) {
          setShowPinModal(false);
          Alert.alert(t('success'), t('pinChanged'));
        } else {
          setPinError(t('wrongPin'));
          setPinMode('current');
          setCurrentPinInput('');
          setNewPinInput('');
        }
      } else {
        setPinError(t('pinMismatch'));
        setPinMode(isPinSetup ? 'new' : 'setup');
        setNewPinInput('');
      }
    }
  };
  
  const handleResetPin = () => {
    Alert.alert(
      t('resetPin'),
      t('deleteConfirmMessage'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('confirm'),
          style: 'destructive',
          onPress: async () => {
            await resetUserPin();
            Alert.alert(t('success'), t('pinChanged'));
          },
        },
      ]
    );
  };
  
  const getPinTitle = () => {
    switch (pinMode) {
      case 'current':
        return t('currentPin');
      case 'new':
      case 'setup':
        return t('newPin');
      case 'confirm':
        return t('confirmPin');
    }
  };
  
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Language Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('language')}</Text>
          
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => setShowLanguageModal(true)}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="language" size={24} color="#1a5f2a" />
              <Text style={styles.settingLabel}>{t('language')}</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={styles.settingValue}>
                {language === 'es' ? t('spanish') : t('german')}
              </Text>
              <Ionicons name="chevron-forward" size={20} color="#888" />
            </View>
          </TouchableOpacity>
        </View>
        
        {/* Security Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('security')}</Text>
          
          <TouchableOpacity
            style={styles.settingItem}
            onPress={handleOpenPinChange}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="lock-closed" size={24} color="#1a5f2a" />
              <Text style={styles.settingLabel}>
                {isPinSetup ? t('changePin') : t('createPin')}
              </Text>
            </View>
            <View style={styles.settingRight}>
              <Ionicons name="chevron-forward" size={20} color="#888" />
            </View>
          </TouchableOpacity>
          
          {isPinSetup && (
            <TouchableOpacity
              style={[styles.settingItem, styles.dangerItem]}
              onPress={handleResetPin}
            >
              <View style={styles.settingLeft}>
                <Ionicons name="trash" size={24} color="#dc3545" />
                <Text style={[styles.settingLabel, styles.dangerLabel]}>{t('resetPin')}</Text>
              </View>
              <View style={styles.settingRight}>
                <Ionicons name="chevron-forward" size={20} color="#888" />
              </View>
            </TouchableOpacity>
          )}
        </View>
        
        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appName}>FinanzApp</Text>
          <Text style={styles.appVersion}>v1.0.0</Text>
          <Text style={styles.appDescription}>
            {language === 'es'
              ? 'Aplicaci\u00f3n de finanzas personales para Suiza'
              : 'Pers\u00f6nliche Finanz-App f\u00fcr die Schweiz'}
          </Text>
        </View>
      </ScrollView>
      
      {/* Language Modal */}
      <Modal
        visible={showLanguageModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowLanguageModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t('selectYear').replace('a\u00f1o', 'idioma').replace('Jahr', 'Sprache')}</Text>
            
            <TouchableOpacity
              style={[styles.languageOption, language === 'es' && styles.languageOptionActive]}
              onPress={() => handleLanguageSelect('es')}
            >
              <Text style={styles.languageFlag}>\ud83c\uddea\ud83c\uddf8</Text>
              <Text style={[styles.languageText, language === 'es' && styles.languageTextActive]}>
                Espa\u00f1ol
              </Text>
              {language === 'es' && <Ionicons name="checkmark" size={20} color="#1a5f2a" />}
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.languageOption, language === 'de' && styles.languageOptionActive]}
              onPress={() => handleLanguageSelect('de')}
            >
              <Text style={styles.languageFlag}>\ud83c\udde9\ud83c\uddea</Text>
              <Text style={[styles.languageText, language === 'de' && styles.languageTextActive]}>
                Deutsch
              </Text>
              {language === 'de' && <Ionicons name="checkmark" size={20} color="#1a5f2a" />}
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
      
      {/* PIN Change Modal */}
      <Modal
        visible={showPinModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPinModal(false)}
      >
        <View style={styles.pinModalOverlay}>
          <View style={styles.pinModalContent}>
            <TouchableOpacity
              style={styles.pinModalClose}
              onPress={() => setShowPinModal(false)}
            >
              <Ionicons name="close" size={28} color="#666" />
            </TouchableOpacity>
            
            <PinInput
              title={getPinTitle()}
              onComplete={handlePinInput}
              error={pinError}
              onClear={() => setPinError('')}
            />
            
            {pinMode !== 'current' && (
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => {
                  if (pinMode === 'confirm') {
                    setPinMode(isPinSetup ? 'new' : 'setup');
                    setNewPinInput('');
                  } else {
                    setPinMode('current');
                  }
                  setPinError('');
                }}
              >
                <Text style={styles.backButtonText}>{t('cancel')}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  dangerItem: {
    backgroundColor: '#fff5f5',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
  },
  dangerLabel: {
    color: '#dc3545',
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingValue: {
    fontSize: 14,
    color: '#888',
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  appName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a5f2a',
  },
  appVersion: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  appDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 12,
    textAlign: 'center',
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
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  languageOptionActive: {
    backgroundColor: '#e8f5e9',
  },
  languageFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  languageText: {
    fontSize: 18,
    color: '#333',
    flex: 1,
  },
  languageTextActive: {
    fontWeight: '600',
    color: '#1a5f2a',
  },
  cancelButton: {
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
  },
  pinModalOverlay: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pinModalContent: {
    width: '100%',
    padding: 20,
    alignItems: 'center',
  },
  pinModalClose: {
    position: 'absolute',
    top: 0,
    right: 20,
    padding: 10,
  },
  backButton: {
    marginTop: 24,
    padding: 12,
  },
  backButtonText: {
    color: '#666',
    fontSize: 16,
  },
});
