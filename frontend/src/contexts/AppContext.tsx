import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language } from '../types';
import { getLanguage, setLanguage as saveLanguage } from '../services/database';
import { isPinEnabled, verifyPin, setPin, resetPin, changePin } from '../services/auth';
import { getTranslation } from '../i18n';

interface AppContextType {
  // Language
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  t: (key: string) => string;
  
  // Auth
  isAuthenticated: boolean;
  isPinSetup: boolean;
  authenticate: (pin: string) => Promise<boolean>;
  setupPin: (pin: string) => Promise<boolean>;
  changeUserPin: (currentPin: string, newPin: string) => Promise<boolean>;
  resetUserPin: () => Promise<boolean>;
  logout: () => void;
  
  // Loading state
  isLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('es');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPinSetup, setIsPinSetup] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Translation function
  const t = (key: string): string => getTranslation(language, key);
  
  // Initialize app state
  useEffect(() => {
    const initialize = async () => {
      try {
        // Load saved language
        const savedLang = await getLanguage();
        setLanguageState(savedLang);
        
        // Check PIN status
        const pinEnabled = await isPinEnabled();
        setIsPinSetup(pinEnabled);
        
        // If no PIN is set, user is automatically authenticated
        if (!pinEnabled) {
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    initialize();
  }, []);
  
  // Set language and persist
  const setLanguage = async (lang: Language): Promise<void> => {
    setLanguageState(lang);
    await saveLanguage(lang);
  };
  
  // Authenticate with PIN
  const authenticate = async (pin: string): Promise<boolean> => {
    const isValid = await verifyPin(pin);
    if (isValid) {
      setIsAuthenticated(true);
    }
    return isValid;
  };
  
  // Setup new PIN
  const setupPin = async (pin: string): Promise<boolean> => {
    const success = await setPin(pin);
    if (success) {
      setIsPinSetup(true);
      setIsAuthenticated(true);
    }
    return success;
  };
  
  // Change PIN
  const changeUserPin = async (currentPin: string, newPin: string): Promise<boolean> => {
    return await changePin(currentPin, newPin);
  };
  
  // Reset PIN
  const resetUserPin = async (): Promise<boolean> => {
    const success = await resetPin();
    if (success) {
      setIsPinSetup(false);
    }
    return success;
  };
  
  // Logout (for testing, but PIN only required on app launch)
  const logout = () => {
    setIsAuthenticated(false);
  };
  
  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t,
        isAuthenticated,
        isPinSetup,
        authenticate,
        setupPin,
        changeUserPin,
        resetUserPin,
        logout,
        isLoading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
