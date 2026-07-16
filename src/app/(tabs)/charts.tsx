import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { PieChart, BarChart, LineChart } from 'react-native-gifted-charts';
import { useFinanceStore } from '../../store/financeStore';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight } from '../../constants/theme';
import {
  filterTransactionsByPeriod,
  getSpendingByCategory,
  getSpendingByDayOfWeek,
  getDailySpendingTrend,
  getTotalByType,
  formatCurrency,
  formatCurrencyShort,
} from '../../utils/calculations';
import { getCategoryById, getCategoryColor } from '../../utils/categories';
import { TimePeriod } from '../../store/types';

const screenWidth = Dimensions.get('window').width;

export default function ChartsScreen() {
  const [period, setPeriod] = useState<TimePeriod>('month');
  const { transactions, settings } = useFinanceStore();

  const filteredTransactions = filterTransactionsByPeriod(transactions, period);
  const totalExpenses = getTotalByType(filteredTransactions, 'expense');
  const totalIncome = getTotalByType(filteredTransactions, 'income');
  const spendingByCategory = getSpendingByCategory(filteredTransactions);
  const spendingByDay = getSpendingByDayOfWeek(filteredTransactions);
  const dailyTrend = getDailySpendingTrend(
    filteredTransactions,
    period === 'week' ? 7 : period === 'month' ? 30 : 365
  );

  // Pie chart data
  const pieData = spendingByCategory.slice(0, 6).map((item) => {
    const color = getCategoryColor(item.category);
    return {
      value: item.total,
      color: color,
      text: `${Math.round((item.total / totalExpenses) * 100)}%`,
      textColor: Colors.text,
      focused: false,
    };
  });

  // Bar chart data
  const barData = spendingByDay.map((item) => ({
    value: item.total,
    label: item.day,
    frontColor: Colors.primary,
    gradientColor: Colors.primaryLight,
    topLabelComponent: () => (
      <Text style={{ fontSize: 9, color: Colors.textTertiary, marginBottom: 2 }}>
        {item.total > 0 ? formatCurrencyShort(item.total, '') : ''}
      </Text>
    ),
  }));

  // Line chart data
  const lineData = dailyTrend
    .filter((_, i) => {
      if (period === 'week') return true;
      if (period === 'month') return i % 3 === 0;
      return i % 30 === 0;
    })
    .map((item) => ({
      value: item.total,
      dataPointText: '',
    }));

  const periods: { key: TimePeriod; label: string }[] = [
    { key: 'week', label: 'Semana' },
    { key: 'month', label: 'Mes' },
    { key: 'year', label: 'Año' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <Text style={styles.title}>📊 Gráficos</Text>

        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {periods.map((p) => (
            <TouchableOpacity
              key={p.key}
              style={[
                styles.periodButton,
                period === p.key && styles.periodButtonActive,
              ]}
              onPress={() => setPeriod(p.key)}
            >
              <Text
                style={[
                  styles.periodText,
                  period === p.key && styles.periodTextActive,
                ]}
              >
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Summary */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Ingresos</Text>
            <Text style={[styles.summaryValue, { color: Colors.success }]}>
              {formatCurrency(totalIncome, settings.currencySymbol)}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Gastos</Text>
            <Text style={[styles.summaryValue, { color: Colors.danger }]}>
              {formatCurrency(totalExpenses, settings.currencySymbol)}
            </Text>
          </View>
        </View>

        {filteredTransactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="analytics-outline" size={64} color={Colors.textTertiary} />
            <Text style={styles.emptyText}>Sin datos para este periodo</Text>
            <Text style={styles.emptySubtext}>Agrega transacciones para ver tus gráficos</Text>
          </View>
        ) : (
          <>
            {/* Pie Chart - Category Distribution */}
            {pieData.length > 0 && (
              <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Gastos por Categoría</Text>
                <View style={styles.pieContainer}>
                  <PieChart
                    data={pieData}
                    donut
                    radius={90}
                    innerRadius={55}
                    innerCircleColor={Colors.surface}
                    centerLabelComponent={() => (
                      <View style={{ alignItems: 'center' }}>
                        <Text style={{ color: Colors.textSecondary, fontSize: 11 }}>Total</Text>
                        <Text style={{ color: Colors.text, fontSize: 16, fontWeight: '700' }}>
                          {formatCurrencyShort(totalExpenses, settings.currencySymbol)}
                        </Text>
                      </View>
                    )}
                    textColor={Colors.text}
                    textSize={11}
                    fontWeight="600"
                  />
                </View>
                {/* Legend */}
                <View style={styles.legend}>
                  {spendingByCategory.slice(0, 6).map((item) => {
                    const cat = getCategoryById(item.category);
                    return (
                      <View key={item.category} style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: cat.color }]} />
                        <Text style={styles.legendText}>{cat.name}</Text>
                        <Text style={styles.legendValue}>
                          {formatCurrencyShort(item.total, settings.currencySymbol)}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Bar Chart - Spending by Day */}
            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>Gastos por Día</Text>
              <View style={styles.barContainer}>
                <BarChart
                  data={barData}
                  barWidth={28}
                  spacing={16}
                  roundedTop
                  roundedBottom
                  xAxisThickness={0}
                  yAxisThickness={0}
                  yAxisTextStyle={{ color: Colors.textTertiary, fontSize: 10 }}
                  xAxisLabelTextStyle={{ color: Colors.textSecondary, fontSize: 11 }}
                  noOfSections={4}
                  maxValue={Math.max(...spendingByDay.map(d => d.total), 1) * 1.2}
                  isAnimated
                  animationDuration={500}
                  barBorderRadius={4}
                  backgroundColor={Colors.surface}
                  rulesColor={Colors.border}
                  rulesType="dashed"
                  hideRules={false}
                  width={screenWidth - 100}
                />
              </View>
            </View>

            {/* Line Chart - Trend */}
            {lineData.length > 1 && (
              <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Tendencia de Gastos</Text>
                <View style={styles.lineContainer}>
                  <LineChart
                    data={lineData}
                    curved
                    thickness={2}
                    color={Colors.primary}
                    dataPointsColor={Colors.primaryLight}
                    startFillColor={Colors.primary}
                    endFillColor={Colors.background}
                    startOpacity={0.3}
                    endOpacity={0.05}
                    areaChart
                    hideRules
                    xAxisThickness={0}
                    yAxisThickness={0}
                    yAxisTextStyle={{ color: Colors.textTertiary, fontSize: 10 }}
                    noOfSections={3}
                    isAnimated
                    animationDuration={800}
                    backgroundColor={Colors.surface}
                    width={screenWidth - 100}
                    height={150}
                  />
                </View>
              </View>
            )}
          </>
        )}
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
    marginBottom: Spacing.md,
  },
  // Period Selector
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: 3,
    marginBottom: Spacing.lg,
  },
  periodButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: BorderRadius.sm,
  },
  periodButtonActive: {
    backgroundColor: Colors.primary,
  },
  periodText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
  },
  periodTextActive: {
    color: '#FFF',
    fontWeight: FontWeight.bold,
  },
  // Summary
  summaryRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  summaryItem: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  // Chart Cards
  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  chartTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  pieContainer: {
    alignItems: 'center',
    marginVertical: Spacing.md,
  },
  barContainer: {
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  lineContainer: {
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  // Legend
  legend: {
    marginTop: Spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
    paddingVertical: 4,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.sm,
  },
  legendText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  legendValue: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
  },
  // Empty State
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl * 2,
  },
  emptyText: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
    fontWeight: FontWeight.medium,
  },
  emptySubtext: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
  },
});
