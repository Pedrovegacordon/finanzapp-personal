import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';
import { buttonStyles, inputStyles } from '../../src/theme/components';
import { Category } from '../../src/types';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../src/features/categories/categoriesService';

const ICON_OPTIONS = [
  'restaurant', 'car', 'cart', 'game-controller', 'medical', 'flash',
  'home', 'shield-checkmark', 'school', 'airplane', 'wallet', 'briefcase',
  'trending-up', 'gift', 'fitness', 'cafe', 'beer', 'bus', 'bicycle',
  'boat', 'build', 'camera', 'card', 'cash', 'desktop', 'film',
  'globe', 'heart', 'key', 'laptop', 'library', 'musical-notes',
  'newspaper', 'paw', 'phone-portrait', 'pizza', 'shirt', 'storefront',
];

const COLOR_OPTIONS = [
  '#E67E22', '#3498DB', '#9B59B6', '#E74C3C', '#1ABC9C', '#F39C12',
  '#34495E', '#16A085', '#2980B9', '#8E44AD', '#27AE60', '#2ECC71',
  '#00BCD4', '#FF6B6B', '#95A5A6', '#D35400', '#C0392B', '#7F8C8D',
];

export default function CategoriesScreen() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('ellipsis-horizontal');
  const [color, setColor] = useState('#95A5A6');
  const [type, setType] = useState<'expense' | 'income' | 'both'>('expense');
  
  useEffect(() => {
    loadCategories();
  }, []);
  
  const loadCategories = async () => {
    const cats = await getCategories();
    setCategories(cats);
  };
  
  const openAddModal = () => {
    setEditingCategory(null);
    setName('');
    setIcon('ellipsis-horizontal');
    setColor('#95A5A6');
    setType('expense');
    setShowModal(true);
  };
  
  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setName(category.name);
    setIcon(category.icon);
    setColor(category.color);
    setType(category.type);
    setShowModal(true);
  };
  
  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Category name is required');
      return;
    }
    
    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, { name, icon, color, type });
      } else {
        await createCategory({ name, icon, color, type });
      }
      setShowModal(false);
      loadCategories();
    } catch (error) {
      Alert.alert('Error', 'Failed to save category');
    }
  };
  
  const handleDelete = (category: Category) => {
    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${category.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteCategory(category.id);
            loadCategories();
          },
        },
      ]
    );
  };
  
  const renderCategory = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={styles.categoryItem}
      onPress={() => openEditModal(item)}
      onLongPress={() => handleDelete(item)}
    >
      <View style={[styles.categoryIcon, { backgroundColor: item.color + '20' }]}>
        <Ionicons name={item.icon as any} size={24} color={item.color} />
      </View>
      <View style={styles.categoryInfo}>
        <Text style={styles.categoryName}>{item.name}</Text>
        <Text style={styles.categoryType}>
          {item.type === 'both' ? 'Income & Expense' : item.type === 'income' ? 'Income' : 'Expense'}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.neutral.medium} />
    </TouchableOpacity>
  );
  
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Categories</Text>
        <TouchableOpacity onPress={openAddModal} style={styles.addButton}>
          <Ionicons name="add" size={24} color={colors.primary.main} />
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        renderItem={renderCategory}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
      
      {/* Add/Edit Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingCategory ? 'Edit Category' : 'New Category'}
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            
            {/* Preview */}
            <View style={styles.preview}>
              <View style={[styles.previewIcon, { backgroundColor: color + '20' }]}>
                <Ionicons name={icon as any} size={32} color={color} />
              </View>
              <Text style={styles.previewName}>{name || 'Category Name'}</Text>
            </View>
            
            {/* Name Input */}
            <View style={inputStyles.container}>
              <Text style={inputStyles.label}>Name</Text>
              <TextInput
                style={inputStyles.field}
                value={name}
                onChangeText={setName}
                placeholder="Enter category name"
                placeholderTextColor={colors.text.tertiary}
              />
            </View>
            
            {/* Type Selector */}
            <View style={inputStyles.container}>
              <Text style={inputStyles.label}>Type</Text>
              <View style={styles.typeSelector}>
                {(['expense', 'income', 'both'] as const).map(t => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.typeOption, type === t && styles.typeOptionActive]}
                    onPress={() => setType(t)}
                  >
                    <Text style={[styles.typeText, type === t && styles.typeTextActive]}>
                      {t === 'both' ? 'Both' : t === 'income' ? 'Income' : 'Expense'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            {/* Color Picker */}
            <View style={inputStyles.container}>
              <Text style={inputStyles.label}>Color</Text>
              <View style={styles.colorGrid}>
                {COLOR_OPTIONS.map(c => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.colorOption, { backgroundColor: c }, color === c && styles.colorOptionActive]}
                    onPress={() => setColor(c)}
                  >
                    {color === c && <Ionicons name="checkmark" size={16} color="white" />}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            {/* Icon Picker */}
            <View style={inputStyles.container}>
              <Text style={inputStyles.label}>Icon</Text>
              <View style={styles.iconGrid}>
                {ICON_OPTIONS.map(i => (
                  <TouchableOpacity
                    key={i}
                    style={[styles.iconOption, icon === i && styles.iconOptionActive]}
                    onPress={() => setIcon(i)}
                  >
                    <Ionicons name={i as any} size={20} color={icon === i ? colors.primary.main : colors.neutral.medium} />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            {/* Actions */}
            <TouchableOpacity style={buttonStyles.primary} onPress={handleSave}>
              <Text style={buttonStyles.primaryText}>Save Category</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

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
  backButton: {
    padding: spacing.xs,
  },
  title: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  addButton: {
    padding: spacing.xs,
  },
  list: {
    padding: spacing.base,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    padding: spacing.base,
    borderRadius: borderRadius.base,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.base,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.base,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  categoryType: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: spacing.xxs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.card,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  preview: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  previewIcon: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  previewName: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  typeOption: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.base,
    backgroundColor: colors.neutral.lightest,
    alignItems: 'center',
  },
  typeOptionActive: {
    backgroundColor: colors.primary.main,
  },
  typeText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  typeTextActive: {
    color: colors.primary.contrast,
    fontWeight: typography.fontWeight.semibold,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  colorOption: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.base,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorOptionActive: {
    borderWidth: 3,
    borderColor: colors.primary.main,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    maxHeight: 150,
  },
  iconOption: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.base,
    backgroundColor: colors.neutral.lightest,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconOptionActive: {
    backgroundColor: colors.primary.main + '20',
    borderWidth: 2,
    borderColor: colors.primary.main,
  },
});
