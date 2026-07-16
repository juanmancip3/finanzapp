import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFinanceStore } from '../../store/financeStore';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadows } from '../../constants/theme';
import { formatCurrency } from '../../utils/calculations';
import { calculateLifetimeWithAI } from '../../services/geminiService';
import { LifetimeResult } from '../../store/types';

export default function LifetimeScreen() {
  const { settings } = useFinanceStore();
  const [product, setProduct] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LifetimeResult | null>(null);
  const [error, setError] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const handleCalculate = async () => {
    if (!product.trim()) {
      setError('Escribe qué quieres comprar');
      return;
    }
    const priceNum = parseFloat(price.replace(/[^0-9]/g, ''));
    if (!priceNum || priceNum <= 0) {
      setError('Ingresa un precio válido');
      return;
    }

    setError('');
    setLoading(true);
    setResult(null);

    try {
      const calcResult = await calculateLifetimeWithAI(
        product,
        priceNum,
        settings.monthlySalary,
        settings.currencySymbol,
        settings.geminiApiKey
      );
      setResult(calcResult);
      
      // Animate result in
      fadeAnim.setValue(0);
      slideAnim.setValue(50);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]).start();
    } catch (err) {
      setError('Error al calcular. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const formatPriceInput = (text: string) => {
    const numbers = text.replace(/[^0-9]/g, '');
    if (numbers) {
      const formatted = parseInt(numbers).toLocaleString('es-CO');
      setPrice(formatted);
    } else {
      setPrice('');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>⏳ Tu Tiempo de Vida</Text>
            <Text style={styles.subtitle}>
              Descubre cuántas horas de trabajo te cuesta lo que quieres comprar
            </Text>
          </View>

          {/* Salary indicator */}
          <View style={styles.salaryBadge}>
            <Ionicons name="briefcase" size={16} color={Colors.primaryLight} />
            <Text style={styles.salaryText}>
              Tu salario: {formatCurrency(settings.monthlySalary, settings.currencySymbol)}/mes
            </Text>
          </View>

          {/* Input Section */}
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>¿Qué quieres comprar?</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="search" size={20} color={Colors.textTertiary} />
              <TextInput
                style={styles.input}
                placeholder="iPhone 16, PlayStation 5, Viaje..."
                placeholderTextColor={Colors.textTertiary}
                value={product}
                onChangeText={setProduct}
                returnKeyType="next"
              />
            </View>

            <Text style={[styles.inputLabel, { marginTop: Spacing.md }]}>¿Cuánto cuesta?</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.currencyPrefix}>{settings.currencySymbol}</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor={Colors.textTertiary}
                value={price}
                onChangeText={formatPriceInput}
                keyboardType="numeric"
                returnKeyType="done"
              />
            </View>
          </View>

          {error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={16} color={Colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Calculate Button */}
          <TouchableOpacity
            onPress={handleCalculate}
            disabled={loading}
            activeOpacity={0.8}
            style={styles.calculateButtonWrapper}
          >
            <LinearGradient
              colors={loading ? [Colors.surfaceLight, Colors.surface] : [Colors.primary, Colors.primaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.calculateButton}
            >
              {loading ? (
                <>
                  <ActivityIndicator color={Colors.text} size="small" />
                  <Text style={styles.calculateText}>
                    {settings.geminiApiKey ? 'Analizando con IA...' : 'Calculando...'}
                  </Text>
                </>
              ) : (
                <>
                  <Ionicons name="sparkles" size={20} color="#FFF" />
                  <Text style={styles.calculateText}>
                    {settings.geminiApiKey ? 'Calcular con IA' : 'Calcular'}
                  </Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

          {!settings.geminiApiKey && (
            <Text style={styles.aiHint}>
              💡 Agrega tu API key de Gemini en Ajustes para obtener análisis con IA
            </Text>
          )}

          {/* Result */}
          {result && (
            <Animated.View
              style={[
                styles.resultSection,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              {/* Time Card */}
              <LinearGradient
                colors={['#1a1a35', '#252550']}
                style={styles.resultCard}
              >
                <Text style={styles.resultLabel}>Comprar "{result.product}" te costará</Text>
                <View style={styles.timeDisplay}>
                  {result.days > 0 && (
                    <View style={styles.timeUnit}>
                      <Text style={styles.timeNumber}>{result.days}</Text>
                      <Text style={styles.timeLabel}>{result.days === 1 ? 'día' : 'días'}</Text>
                    </View>
                  )}
                  {result.hours > 0 && (
                    <View style={styles.timeUnit}>
                      <Text style={styles.timeNumber}>{result.hours}</Text>
                      <Text style={styles.timeLabel}>{result.hours === 1 ? 'hora' : 'horas'}</Text>
                    </View>
                  )}
                  <View style={styles.timeUnit}>
                    <Text style={styles.timeNumber}>{result.minutes}</Text>
                    <Text style={styles.timeLabel}>min</Text>
                  </View>
                </View>
                <Text style={styles.totalHours}>
                  {result.totalHours} horas de tu vida laboral
                </Text>

                {/* Progress bar */}
                <View style={styles.percentageSection}>
                  <View style={styles.percentageBar}>
                    <LinearGradient
                      colors={[Colors.primary, Colors.secondary]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={[
                        styles.percentageFill,
                        { width: `${Math.min(result.percentage, 100)}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.percentageText}>
                    {result.percentage}% de tu salario mensual
                  </Text>
                </View>
              </LinearGradient>

              {/* AI Insight Card */}
              <View style={styles.insightCard}>
                <View style={styles.insightHeader}>
                  <Ionicons name="sparkles" size={18} color={Colors.primaryLight} />
                  <Text style={styles.insightTitle}>
                    {settings.geminiApiKey ? 'Análisis IA' : 'Análisis'}
                  </Text>
                </View>
                <Text style={styles.insightText}>{result.aiInsight}</Text>
              </View>

              {/* Reflection */}
              {result.aiReflection ? (
                <View style={[styles.insightCard, { borderLeftColor: Colors.warning, borderLeftWidth: 3 }]}>
                  <View style={styles.insightHeader}>
                    <Ionicons name="bulb" size={18} color={Colors.warning} />
                    <Text style={styles.insightTitle}>Reflexión</Text>
                  </View>
                  <Text style={styles.insightText}>{result.aiReflection}</Text>
                </View>
              ) : null}

              {/* Alternatives */}
              {result.aiAlternatives.length > 0 && (
                <View style={styles.alternativesCard}>
                  <View style={styles.insightHeader}>
                    <Ionicons name="swap-horizontal" size={18} color={Colors.secondary} />
                    <Text style={styles.insightTitle}>Alternativas</Text>
                  </View>
                  {result.aiAlternatives.map((alt, index) => (
                    <View key={index} style={styles.alternativeItem}>
                      <View style={styles.alternativeBullet} />
                      <Text style={styles.alternativeText}>{alt}</Text>
                    </View>
                  ))}
                </View>
              )}
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingBottom: 120,
  },
  header: {
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginTop: 6,
    lineHeight: 22,
  },
  salaryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.surface,
    alignSelf: 'flex-start',
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.lg,
  },
  salaryText: {
    fontSize: FontSize.sm,
    color: Colors.primaryLight,
    fontWeight: FontWeight.medium,
  },
  // Inputs
  inputSection: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: FontSize.lg,
    color: Colors.text,
    paddingVertical: Spacing.md,
    fontWeight: FontWeight.medium,
  },
  currencyPrefix: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
    fontWeight: FontWeight.bold,
  },
  // Error
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  errorText: {
    fontSize: FontSize.sm,
    color: Colors.danger,
  },
  // Calculate Button
  calculateButtonWrapper: {
    marginBottom: Spacing.sm,
    ...Shadows.md,
  },
  calculateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  calculateText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: '#FFF',
  },
  aiHint: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  // Result
  resultSection: {
    marginTop: Spacing.md,
  },
  resultCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  resultLabel: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  timeDisplay: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'baseline',
    gap: Spacing.lg,
    marginBottom: Spacing.md,
  },
  timeUnit: {
    alignItems: 'center',
  },
  timeNumber: {
    fontSize: 52,
    fontWeight: FontWeight.heavy,
    color: Colors.primaryLight,
  },
  timeLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: -4,
  },
  totalHours: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  percentageSection: {
    marginTop: Spacing.sm,
  },
  percentageBar: {
    height: 8,
    backgroundColor: Colors.surfaceLight,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: Spacing.xs,
  },
  percentageFill: {
    height: '100%',
    borderRadius: 4,
  },
  percentageText: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  // Insight Cards
  insightCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  insightTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
  },
  insightText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  // Alternatives
  alternativesCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  alternativeItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  alternativeBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.secondary,
    marginTop: 8,
  },
  alternativeText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});
