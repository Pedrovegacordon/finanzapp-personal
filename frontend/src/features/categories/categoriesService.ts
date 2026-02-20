import AsyncStorage from '@react-native-async-storage/async-storage';
import { Category } from '../../types';
import { v4 as uuidv4 } from 'uuid';
import { colors } from '../../theme';

const CATEGORIES_KEY = '@finanzapp_categories';

// Default categories
const DEFAULT_CATEGORIES: Omit<Category, 'id' | 'createdAt'>[] = [
  { name: 'Food & Dining', icon: 'restaurant', color: '#E67E22', type: 'expense' },
  { name: 'Transportation', icon: 'car', color: '#3498DB', type: 'expense' },
  { name: 'Shopping', icon: 'cart', color: '#9B59B6', type: 'expense' },
  { name: 'Entertainment', icon: 'game-controller', color: '#E74C3C', type: 'expense' },
  { name: 'Healthcare', icon: 'medical', color: '#1ABC9C', type: 'expense' },
  { name: 'Utilities', icon: 'flash', color: '#F39C12', type: 'expense' },
  { name: 'Rent & Housing', icon: 'home', color: '#34495E', type: 'expense' },
  { name: 'Insurance', icon: 'shield-checkmark', color: '#16A085', type: 'expense' },
  { name: 'Education', icon: 'school', color: '#2980B9', type: 'expense' },
  { name: 'Travel', icon: 'airplane', color: '#8E44AD', type: 'expense' },
  { name: 'Salary', icon: 'wallet', color: '#27AE60', type: 'income' },
  { name: 'Freelance', icon: 'briefcase', color: '#2ECC71', type: 'income' },
  { name: 'Investments', icon: 'trending-up', color: '#00BCD4', type: 'income' },
  { name: 'Gifts', icon: 'gift', color: '#FF6B6B', type: 'both' },
  { name: 'Other', icon: 'ellipsis-horizontal', color: '#95A5A6', type: 'both' },
];

/**
 * Get all categories
 */
export const getCategories = async (): Promise<Category[]> => {
  try {
    const data = await AsyncStorage.getItem(CATEGORIES_KEY);
    if (data) {
      return JSON.parse(data);
    }
    // Initialize with defaults
    const defaults = await initializeDefaultCategories();
    return defaults;
  } catch (error) {
    console.error('Error getting categories:', error);
    return [];
  }
};

/**
 * Initialize default categories
 */
export const initializeDefaultCategories = async (): Promise<Category[]> => {
  const now = new Date().toISOString();
  const categories: Category[] = DEFAULT_CATEGORIES.map(cat => ({
    ...cat,
    id: uuidv4(),
    createdAt: now,
  }));
  
  await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  return categories;
};

/**
 * Get categories by type
 */
export const getCategoriesByType = async (type: 'expense' | 'income'): Promise<Category[]> => {
  const categories = await getCategories();
  return categories.filter(c => c.type === type || c.type === 'both');
};

/**
 * Get category by ID
 */
export const getCategoryById = async (id: string): Promise<Category | null> => {
  const categories = await getCategories();
  return categories.find(c => c.id === id) || null;
};

/**
 * Create a new category
 */
export const createCategory = async (category: Omit<Category, 'id' | 'createdAt'>): Promise<Category> => {
  const categories = await getCategories();
  const newCategory: Category = {
    ...category,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  categories.push(newCategory);
  await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  return newCategory;
};

/**
 * Update a category
 */
export const updateCategory = async (id: string, updates: Partial<Category>): Promise<void> => {
  const categories = await getCategories();
  const index = categories.findIndex(c => c.id === id);
  if (index !== -1) {
    categories[index] = { ...categories[index], ...updates };
    await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  }
};

/**
 * Delete a category
 */
export const deleteCategory = async (id: string): Promise<void> => {
  const categories = await getCategories();
  const filtered = categories.filter(c => c.id !== id);
  await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(filtered));
};

/**
 * Reset to default categories
 */
export const resetCategories = async (): Promise<Category[]> => {
  await AsyncStorage.removeItem(CATEGORIES_KEY);
  return await initializeDefaultCategories();
};
