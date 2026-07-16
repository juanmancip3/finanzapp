import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFinanceStore } from '../store/financeStore';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight } from '../constants/theme';
import { CATEGORIES, INCOME_CATEGORIES } from '../utils/categories';
import { TransactionType } from '../store/types';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function AddTransactionModal({ visible, onClose }: Props) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const { addTransaction, settings } = useFinanceStore();

  const categories = type === 'expense' ? CATEGORIES : INCOME_CATEGORIES;

  const handleSave = () => {
    const amountNum = parseFloat(amount.replace(/[^0-9]/g, ''));
    if (!amountNum || amountNum <= 0 || !category) return;

    addTransaction({
      type,
      amount: amountNum,
      category,
      description: description.trim(),
      date: new Date().toISOString(),
    });

    // Reset
    setAmount('');
    setCategory('');
    setDescription('');
    onClose();
  };

  const formatAmountInput = (text: string) => {
    const numbers = text.replace(/[^0-9]/g, '');
    if (numbers) {
      const formatted = parseInt(numbers).toLocaleString('es-CO');
      setAmount(formatted);
    } else {
      setAmount('');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />
        <View style={styles.sheet}>
          {/* Handle */}
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.sheetTitle}>Nueva Transacción</Text>
            <TouchableOpacity
              onPress={handleSave}
              disabled={!amount || !category}
            >
              <Text style={[
                styles.saveText,
                (!amount || !category) && { opacity: 0.3 }
              ]}>
                Guardar
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Type Selector */}
            <View style={styles.typeSelector}>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  type === 'expense' && styles.typeButtonActiveExpense,
                ]}
                onPress={() => { setType('expense'); setCategory(''); }}
              >
                <Ionicons
                  name="trending-down"
                  size={18}
                  color={type === 'expense' ? '#FFF' : Colors.textSecondary}
                />
                <Text style={[
                  styles.typeText,
                  type === 'expense' && styles.typeTextActive,
                ]}>
                  Gasto
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  type === 'income' && styles.typeButtonActiveIncome,
                ]}
                onPress={() => { setType('income'); setCategory(''); }}
              >
                <Ionicons
                  name="trending-up"
                  size={18}
                  color={type === 'income' ? '#FFF' : Colors.textSecondary}
                />
                <Text style={[
                  styles.typeText,
                  type === 'income' && styles.typeTextActive,
                ]}>
                  Ingreso
                </Text>
              </TouchableOpacity>
            </View>

            {/* Amount Input */}
            <View style={styles.amountSection}>
              <Text style={styles.amountCurrency}>{settings.currencySymbol}</Text>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={formatAmountInput}
                placeholder="0"
                placeholderTextColor={Colors.textTertiary}
                keyboardType="numeric"
                autoFocus
              />
            </View>

            {/* Category Grid */}
            <Text style={styles.sectionLabel}>Categoría</Text>
            <View style={styles.categoryGrid}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryItem,
                    category === cat.id && { backgroundColor: cat.color + '30', borderColor: cat.color },
                  ]}
                  onPress={() => setCategory(cat.id)}
                >
                  <View style={[
                    styles.categoryIcon,
                    { backgroundColor: cat.color + '20' },
                    category === cat.id && { backgroundColor: cat.color + '40' },
                  ]}>
                    <Ionicons name={cat.icon as any} size={22} color={cat.color} />
                  </View>
                  <Text style={[
                    styles.categoryName,
                    category === cat.id && { color: Colors.text },
                  ]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Description */}
            <Text style={styles.sectionLabel}>Descripción (opcional)</Text>
            <TextInput
              style={styles.descriptionInput}
              value={description}
              onChangeText={setDescription}
              placeholder="Ej: Almuerzo con amigos"
              placeholderTextColor={Colors.textTertiary}
              multiline
              maxLength={100}
            />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    maxHeight: SCREEN_HEIGHT * 0.85,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  handle: {
    width: 36,
    height: 5,
    backgroundColor: Colors.textTertiary,
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  cancelText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  sheetTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  saveText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  // Type Selector
  typeSelector: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: 3,
    marginBottom: Spacing.lg,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  typeButtonActiveExpense: {
    backgroundColor: Colors.danger,
  },
  typeButtonActiveIncome: {
    backgroundColor: Colors.success,
  },
  typeText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
  },
  typeTextActive: {
    color: '#FFF',
  },
  // Amount
  amountSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  amountCurrency: {
    fontSize: 36,
    fontWeight: FontWeight.bold,
    color: Colors.textSecondary,
    marginRight: Spacing.xs,
  },
  amountInput: {
    fontSize: 48,
    fontWeight: FontWeight.heavy,
    color: Colors.text,
    minWidth: 100,
    textAlign: 'center',
  },
  // Categories
  sectionLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  categoryItem: {
    width: '30%',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  categoryName: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  // Description
  descriptionInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.text,
    minHeight: 60,
    textAlignVertical: 'top',
    marginBottom: Spacing.lg,
  },
});
