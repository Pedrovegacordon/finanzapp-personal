import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BarChart, PieChart } from 'react-native-gifted-charts';
import { useApp } from '../../src/contexts/AppContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';
import { cardStyles } from '../../src/theme/components';
import { formatCHF, getYearsArray } from '../../src/utils/formatting';
import {
  getMonthlySummary,
  getCategorySummary,
  formatBarChartData,
  formatPieChartData,
} from '../../src/features/charts/chartService';
import { MonthlySummary, CategorySummary } from '../../src/types';

const screenWidth = Dimensions.get('window').width;

export default function ChartsScreen() {
  const { t } = useApp();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [monthlySummary, setMonthlySummary] = useState<MonthlySummary[]>([]);
  const [expenseCategories, setExpenseCategories] = useState<CategorySummary[]>([]);
  const [incomeCategories, setIncomeCategories] = useState<CategorySummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeChart, setActiveChart] = useState<'monthly' | 'expenses' | 'income'>('monthly');
  
  const years = getYearsArray();
  
  useEffect(() => {
    loadData();
  }, [selectedYear]);
  
  const loadData = async () => {
    setIsLoading(true);
    try {
      const [monthly, expenses, income] = await Promise.all([
        getMonthlySummary(selectedYear),
        getCategorySummary(selectedYear, 'expense'),
        getCategorySummary(selectedYear, 'income'),
      ]);
      setMonthlySummary(monthly);
      setExpenseCategories(expenses);
      setIncomeCategories(income);
    } catch (error) {
      console.error('Error loading chart data:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const totalExpenses = monthlySummary.reduce((sum, m) => sum + m.expenses, 0);
  const totalIncome = monthlySummary.reduce((sum, m) => sum + m.income, 0);
  const netBalance = totalIncome - totalExpenses;
  
  const renderMonthlyChart = () => {
    const maxValue = Math.max(
      ...monthlySummary.map(m => Math.max(m.income, m.expenses)),
      100
    );
    
    const barData = monthlySummary.flatMap((m, i) => [
      {
        value: m.income,
        label: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][i],
        spacing: 2,
        labelWidth: 20,
        labelTextStyle: { color: colors.text.tertiary, fontSize: 9 },
        frontColor: colors.success.main,
      },
      {
        value: m.expenses,
        frontColor: colors.danger.main,
      },
    ]);
    
    return (
      <View style={styles.chartContainer}>
        <BarChart
          data={barData}
          barWidth={12}
          spacing={16}
          roundedTop
          roundedBottom
          hideRules
          xAxisThickness={1}
          yAxisThickness={0}
          xAxisColor={colors.border.light}
          yAxisTextStyle={{ color: colors.text.tertiary, fontSize: 10 }}
          noOfSections={4}
          maxValue={maxValue * 1.2}
          width={screenWidth - 80}
          height={180}
          isAnimated
        />
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.success.main }]} />
            <Text style={styles.legendText}>Income</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.danger.main }]} />
            <Text style={styles.legendText}>Expenses</Text>
          </View>
        </View>
      </View>
    );
  };
  
  const renderPieChart = (data: CategorySummary[], title: string) => {
    if (data.length === 0) {
      return (
        <View style={styles.emptyChart}>
          <Ionicons name="pie-chart-outline" size={48} color={colors.neutral.light} />
          <Text style={styles.emptyText}>No data for {title.toLowerCase()}</Text>
        </View>
      );
    }
    
    const pieData = data.slice(0, 6).map(item => ({
      value: item.total,
      color: item.categoryColor,
      text: `${item.percentage.toFixed(0)}%`,
    }));
    
    return (
      <View style={styles.pieContainer}>
        <PieChart
          data={pieData}
          donut
          radius={80}
          innerRadius={50}
          centerLabelComponent={() => (
            <View style={styles.pieCenter}>
              <Text style={styles.pieCenterAmount}>
                {formatCHF(data.reduce((s, c) => s + c.total, 0))}
              </Text>
              <Text style={styles.pieCenterLabel}>Total</Text>
            </View>
          )}
        />
        <View style={styles.categoryList}>
          {data.slice(0, 5).map(item => (
            <View key={item.categoryId} style={styles.categoryItem}>
              <View style={[styles.categoryDot, { backgroundColor: item.categoryColor }]} />
              <Text style={styles.categoryName} numberOfLines={1}>{item.categoryName}</Text>
              <Text style={styles.categoryAmount}>{formatCHF(item.total)}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };
  
  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.accent.gold} />
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Year Selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.yearSelector}
          contentContainerStyle={styles.yearSelectorContent}
        >
          {years.map(year => (
            <TouchableOpacity
              key={year}
              style={[styles.yearChip, year === selectedYear && styles.yearChipActive]}
              onPress={() => setSelectedYear(year)}
            >
              <Text style={[styles.yearChipText, year === selectedYear && styles.yearChipTextActive]}>
                {year}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        
        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: colors.success.light }]}>
            <Ionicons name="arrow-up-circle" size={24} color={colors.success.main} />
            <Text style={styles.summaryLabel}>Income</Text>
            <Text style={[styles.summaryValue, { color: colors.success.main }]}>
              {formatCHF(totalIncome)}
            </Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: colors.danger.light }]}>
            <Ionicons name="arrow-down-circle" size={24} color={colors.danger.main} />
            <Text style={styles.summaryLabel}>Expenses</Text>
            <Text style={[styles.summaryValue, { color: colors.danger.main }]}>
              {formatCHF(totalExpenses)}
            </Text>
          </View>
        </View>
        
        {/* Net Balance */}
        <View style={styles.netBalanceCard}>
          <Text style={styles.netBalanceLabel}>Net Balance {selectedYear}</Text>
          <Text style={[
            styles.netBalanceValue,
            { color: netBalance >= 0 ? colors.success.main : colors.danger.main }
          ]}>
            {netBalance >= 0 ? '+' : ''}{formatCHF(netBalance)}
          </Text>
        </View>
        
        {/* Chart Tabs */}
        <View style={styles.chartTabs}>
          <TouchableOpacity
            style={[styles.chartTab, activeChart === 'monthly' && styles.chartTabActive]}
            onPress={() => setActiveChart('monthly')}
          >
            <Ionicons
              name="bar-chart"
              size={18}
              color={activeChart === 'monthly' ? colors.accent.gold : colors.neutral.medium}
            />
            <Text style={[styles.chartTabText, activeChart === 'monthly' && styles.chartTabTextActive]}>
              Monthly
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.chartTab, activeChart === 'expenses' && styles.chartTabActive]}
            onPress={() => setActiveChart('expenses')}
          >
            <Ionicons
              name="pie-chart"
              size={18}
              color={activeChart === 'expenses' ? colors.danger.main : colors.neutral.medium}
            />
            <Text style={[styles.chartTabText, activeChart === 'expenses' && styles.chartTabTextActive]}>
              Expenses
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.chartTab, activeChart === 'income' && styles.chartTabActive]}
            onPress={() => setActiveChart('income')}
          >
            <Ionicons
              name="pie-chart"
              size={18}
              color={activeChart === 'income' ? colors.success.main : colors.neutral.medium}
            />
            <Text style={[styles.chartTabText, activeChart === 'income' && styles.chartTabTextActive]}>
              Income
            </Text>
          </TouchableOpacity>
        </View>
        
        {/* Chart Content */}
        <View style={styles.chartCard}>
          {activeChart === 'monthly' && renderMonthlyChart()}
          {activeChart === 'expenses' && renderPieChart(expenseCategories, 'Expenses')}
          {activeChart === 'income' && renderPieChart(incomeCategories, 'Income')}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
  },
  yearSelector: {
    marginTop: spacing.base,
    marginBottom: spacing.base,
  },
  yearSelectorContent: {
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
  },
  yearChip: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.card,
    marginRight: spacing.sm,
  },
  yearChipActive: {
    backgroundColor: colors.primary.main,
  },
  yearChipText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
  },
  yearChipTextActive: {
    color: colors.primary.contrast,
  },
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
  },
  summaryCard: {
    flex: 1,
    padding: spacing.base,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  summaryValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    marginTop: spacing.xs,
  },
  netBalanceCard: {
    margin: spacing.base,
    padding: spacing.lg,
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    ...shadows.md,
  },
  netBalanceLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  netBalanceValue: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    marginTop: spacing.xs,
  },
  chartTabs: {
    flexDirection: 'row',
    marginHorizontal: spacing.base,
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.xs,
    marginBottom: spacing.base,
  },
  chartTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.base,
    gap: spacing.xs,
  },
  chartTabActive: {
    backgroundColor: colors.neutral.lightest,
  },
  chartTabText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral.medium,
  },
  chartTabTextActive: {
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  chartCard: {
    marginHorizontal: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    marginBottom: spacing['2xl'],
    ...shadows.sm,
  },
  chartContainer: {
    alignItems: 'center',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
    marginTop: spacing.base,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  pieContainer: {
    alignItems: 'center',
  },
  pieCenter: {
    alignItems: 'center',
  },
  pieCenterAmount: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  pieCenterLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  categoryList: {
    width: '100%',
    marginTop: spacing.lg,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: spacing.sm,
  },
  categoryName: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
  },
  categoryAmount: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  emptyChart: {
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: spacing.sm,
  },
});
