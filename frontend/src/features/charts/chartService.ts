import { FinanceRecord, MonthlySummary, CategorySummary, Category } from '../../types';
import { getRecordsByYear } from '../../services/database';
import { getCategories, getCategoryById } from '../categories/categoriesService';

/**
 * Get monthly summary for a year
 */
export const getMonthlySummary = async (year: number): Promise<MonthlySummary[]> => {
  const records = await getRecordsByYear(year);
  const summaries: MonthlySummary[] = [];
  
  for (let month = 1; month <= 12; month++) {
    const monthStr = month.toString().padStart(2, '0');
    const monthRecords = records.filter(r => r.date.startsWith(`${year}-${monthStr}`));
    
    const income = monthRecords
      .filter(r => r.type === 'income')
      .reduce((sum, r) => sum + r.gross, 0);
    
    const expenses = monthRecords
      .filter(r => r.type === 'expense')
      .reduce((sum, r) => sum + r.gross, 0);
    
    summaries.push({
      month,
      year,
      income,
      expenses,
      net: income - expenses,
    });
  }
  
  return summaries;
};

/**
 * Get category breakdown for expenses or income
 */
export const getCategorySummary = async (
  year: number,
  type: 'expense' | 'income'
): Promise<CategorySummary[]> => {
  const records = await getRecordsByYear(year);
  const categories = await getCategories();
  
  const filteredRecords = records.filter(r => r.type === type);
  const total = filteredRecords.reduce((sum, r) => sum + r.gross, 0);
  
  // Group by category
  const categoryMap = new Map<string, { total: number; count: number }>();
  
  filteredRecords.forEach(record => {
    const catId = record.categoryId || 'uncategorized';
    const current = categoryMap.get(catId) || { total: 0, count: 0 };
    categoryMap.set(catId, {
      total: current.total + record.gross,
      count: current.count + 1,
    });
  });
  
  // Convert to summary array
  const summaries: CategorySummary[] = [];
  
  for (const [catId, data] of categoryMap.entries()) {
    let categoryName = 'Uncategorized';
    let categoryColor = '#95A5A6';
    
    if (catId !== 'uncategorized') {
      const cat = categories.find(c => c.id === catId);
      if (cat) {
        categoryName = cat.name;
        categoryColor = cat.color;
      }
    }
    
    summaries.push({
      categoryId: catId,
      categoryName,
      categoryColor,
      total: data.total,
      count: data.count,
      percentage: total > 0 ? (data.total / total) * 100 : 0,
    });
  }
  
  // Sort by total descending
  return summaries.sort((a, b) => b.total - a.total);
};

/**
 * Get year-over-year comparison
 */
export const getYearComparison = async (year: number): Promise<{
  currentYear: { income: number; expenses: number };
  previousYear: { income: number; expenses: number };
  change: { income: number; expenses: number };
}> => {
  const currentRecords = await getRecordsByYear(year);
  const previousRecords = await getRecordsByYear(year - 1);
  
  const calcTotals = (records: FinanceRecord[]) => ({
    income: records.filter(r => r.type === 'income').reduce((s, r) => s + r.gross, 0),
    expenses: records.filter(r => r.type === 'expense').reduce((s, r) => s + r.gross, 0),
  });
  
  const current = calcTotals(currentRecords);
  const previous = calcTotals(previousRecords);
  
  return {
    currentYear: current,
    previousYear: previous,
    change: {
      income: previous.income > 0 ? ((current.income - previous.income) / previous.income) * 100 : 0,
      expenses: previous.expenses > 0 ? ((current.expenses - previous.expenses) / previous.expenses) * 100 : 0,
    },
  };
};

/**
 * Format chart data for bar chart (monthly income vs expenses)
 */
export const formatBarChartData = (summaries: MonthlySummary[]) => {
  const months = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  
  return summaries.map((s, index) => ({
    value: s.expenses,
    label: months[index],
    frontColor: '#B8383B',
    spacing: 2,
    labelWidth: 30,
    labelTextStyle: { color: '#5C6E7C', fontSize: 10 },
  }));
};

/**
 * Format chart data for income bars
 */
export const formatIncomeBarData = (summaries: MonthlySummary[]) => {
  return summaries.map(s => ({
    value: s.income,
    frontColor: '#1B7F4E',
  }));
};

/**
 * Format pie chart data
 */
export const formatPieChartData = (summaries: CategorySummary[]) => {
  return summaries.slice(0, 8).map((s, index) => ({
    value: s.total,
    color: s.categoryColor,
    text: `${s.percentage.toFixed(0)}%`,
    focused: index === 0,
  }));
};
