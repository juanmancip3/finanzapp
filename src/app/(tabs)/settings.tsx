import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFinanceStore } from '../../store/financeStore';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight } from '../../constants/theme';
import { formatCurrency } from '../../utils/calculations';

const CURRENCIES = [
  { code: 'COP', symbol: '$', name: 'Peso Colombiano' },
  { code: 'USD', symbol: '$', name: 'Dólar Estadounidense' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'MXN', symbol: '$', name: 'Peso Mexicano' },
  { code: 'ARS', symbol: '$', name: 'Peso Argentino' },
  { code: 'CLP', symbol: '$', name: 'Peso Chileno' },
  { code: 'PEN', symbol: 'S/', name: 'Sol Peruano' },
  { code: 'BRL', symbol: 'R$', name: 'Real Brasileño' },
];

export default function SettingsScreen() {
  const { settings, updateSettings, clearTransactions, transactions } = useFinanceStore();
  const [salaryInput, setSalaryInput] = useState(settings.monthlySalary.toString());
  const [apiKeyInput, setApiKeyInput] = useState(settings.geminiApiKey);
  const [showApiKey, setShowApiKey] = useState(false);
  const [showCurrencies, setShowCurrencies] = useState(false);

  const handleSalaryChange = (text: string) => {
    const numbers = text.replace(/[^0-9]/g, '');
    setSalaryInput(numbers);
    if (numbers) {
      updateSettings({ monthlySalary: parseInt(numbers) });
    }
  };

  const handleApiKeySave = () => {
    updateSettings({ geminiApiKey: apiKeyInput.trim() });
    Alert.alert('✅ Guardado', 'Tu API key ha sido guardada correctamente.');
  };

  const handleClearData = () => {
    Alert.alert(
      '⚠️ Borrar Datos',
      '¿Estás seguro? Se eliminarán todas las transacciones. Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar Todo',
          style: 'destructive',
          onPress: () => {
            clearTransactions();
            Alert.alert('Listo', 'Todos los datos han sido borrados.');
          },
        },
      ]
    );
  };

  const selectCurrency = (currency: typeof CURRENCIES[0]) => {
    updateSettings({
      currency: currency.code,
      currencySymbol: currency.symbol,
    });
    setShowCurrencies(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.title}>⚙️ Ajustes</Text>

        {/* Salary Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Salario Mensual</Text>
          <View style={styles.inputRow}>
            <Text style={styles.currencyLabel}>{settings.currencySymbol}</Text>
            <TextInput
              style={styles.salaryInput}
              value={salaryInput}
              onChangeText={handleSalaryChange}
              keyboardType="numeric"
              placeholder="2000000"
              placeholderTextColor={Colors.textTertiary}
            />
          </View>
          <Text style={styles.hint}>
            Esto se usa para calcular cuánto tiempo de tu vida cuesta cada compra
          </Text>
        </View>

        {/* Currency Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Moneda</Text>
          <TouchableOpacity
            style={styles.selectButton}
            onPress={() => setShowCurrencies(!showCurrencies)}
          >
            <Text style={styles.selectText}>
              {settings.currencySymbol} {settings.currency}
            </Text>
            <Ionicons
              name={showCurrencies ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>
          {showCurrencies && (
            <View style={styles.currencyList}>
              {CURRENCIES.map((c) => (
                <TouchableOpacity
                  key={c.code}
                  style={[
                    styles.currencyItem,
                    c.code === settings.currency && styles.currencyItemActive,
                  ]}
                  onPress={() => selectCurrency(c)}
                >
                  <Text style={styles.currencySymbol}>{c.symbol}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.currencyName}>{c.name}</Text>
                    <Text style={styles.currencyCode}>{c.code}</Text>
                  </View>
                  {c.code === settings.currency && (
                    <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* AI Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="sparkles" size={20} color={Colors.primaryLight} />
            <Text style={styles.sectionTitle}>Inteligencia Artificial</Text>
          </View>
          <Text style={styles.hint}>
            Agrega tu API key de Google Gemini para obtener análisis enriquecidos con IA.
            Puedes obtener una gratis en aistudio.google.com
          </Text>
          <View style={styles.apiKeyContainer}>
            <TextInput
              style={styles.apiKeyInput}
              value={apiKeyInput}
              onChangeText={setApiKeyInput}
              placeholder="AIza..."
              placeholderTextColor={Colors.textTertiary}
              secureTextEntry={!showApiKey}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              onPress={() => setShowApiKey(!showApiKey)}
              style={styles.eyeButton}
            >
              <Ionicons
                name={showApiKey ? 'eye-off' : 'eye'}
                size={20}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.saveButton} onPress={handleApiKeySave}>
            <Ionicons name="save" size={18} color="#FFF" />
            <Text style={styles.saveButtonText}>Guardar API Key</Text>
          </TouchableOpacity>
          {settings.geminiApiKey ? (
            <View style={styles.statusBadge}>
              <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
              <Text style={styles.statusText}>API Key configurada</Text>
            </View>
          ) : (
            <View style={styles.statusBadge}>
              <Ionicons name="information-circle" size={16} color={Colors.warning} />
              <Text style={styles.statusText}>Sin API Key - se usará cálculo básico</Text>
            </View>
          )}
        </View>

        {/* Data Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Datos</Text>
          <View style={styles.dataInfo}>
            <Ionicons name="document-text" size={20} color={Colors.textSecondary} />
            <Text style={styles.dataText}>
              {transactions.length} transacciones registradas
            </Text>
          </View>
          <TouchableOpacity style={styles.dangerButton} onPress={handleClearData}>
            <Ionicons name="trash" size={18} color={Colors.danger} />
            <Text style={styles.dangerButtonText}>Borrar todos los datos</Text>
          </TouchableOpacity>
        </View>

        {/* About */}
        <View style={styles.aboutSection}>
          <Text style={styles.aboutTitle}>FinanzApp</Text>
          <Text style={styles.aboutVersion}>Versión 1.0.0</Text>
          <Text style={styles.aboutDescription}>
            Tu asistente financiero personal con análisis inteligente
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: 100,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.lg,
  },
  // Section
  section: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  // Salary Input
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  currencyLabel: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    marginRight: Spacing.sm,
  },
  salaryInput: {
    flex: 1,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    paddingVertical: Spacing.md,
  },
  hint: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    lineHeight: 18,
  },
  // Select Button
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.sm,
  },
  selectText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.text,
  },
  // Currency List
  currencyList: {
    marginTop: Spacing.sm,
  },
  currencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginBottom: 2,
    gap: Spacing.sm,
  },
  currencyItemActive: {
    backgroundColor: Colors.surfaceLight,
  },
  currencySymbol: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    width: 32,
    textAlign: 'center',
  },
  currencyName: {
    fontSize: FontSize.md,
    color: Colors.text,
    fontWeight: FontWeight.medium,
  },
  currencyCode: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  // API Key
  apiKeyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  apiKeyInput: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.text,
    paddingVertical: Spacing.md,
  },
  eyeButton: {
    padding: Spacing.xs,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  saveButtonText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: '#FFF',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  statusText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  // Data Section
  dataInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  dataText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
  },
  dangerButtonText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.danger,
  },
  // About
  aboutSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    marginTop: Spacing.md,
  },
  aboutTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  aboutVersion: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    marginTop: 4,
  },
  aboutDescription: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
});
