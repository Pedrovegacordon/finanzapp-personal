import { StyleSheet } from 'react-native';
import { colors, typography, spacing, borderRadius, shadows } from './index';

// ═══════════════════════════════════════════════════════════════════════════
// REUSABLE COMPONENT STYLES - Premium Swiss Bank Design
// ═══════════════════════════════════════════════════════════════════════════

export const buttonStyles = StyleSheet.create({
  // Primary button
  primary: {
    backgroundColor: colors.primary.main,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    ...shadows.md,
  },
  primaryText: {
    color: colors.primary.contrast,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    letterSpacing: typography.letterSpacing.wide,
  },
  primaryDisabled: {
    backgroundColor: colors.neutral.light,
  },
  
  // Secondary button
  secondary: {
    backgroundColor: 'transparent',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.base,
    borderWidth: 1.5,
    borderColor: colors.primary.main,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  secondaryText: {
    color: colors.primary.main,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  
  // Gold accent button
  gold: {
    backgroundColor: colors.accent.gold,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    ...shadows.md,
  },
  goldText: {
    color: colors.primary.dark,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  
  // Danger button
  danger: {
    backgroundColor: colors.danger.main,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  dangerText: {
    color: colors.neutral.white,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  
  // Small button
  small: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  smallText: {
    fontSize: typography.fontSize.sm,
  },
});

export const cardStyles = StyleSheet.create({
  // Base card
  base: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    ...shadows.md,
  },
  
  // Elevated card
  elevated: {
    backgroundColor: colors.background.elevated,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    ...shadows.lg,
  },
  
  // Flat card (no shadow)
  flat: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.base,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  
  // Summary card (for totals)
  summary: {
    backgroundColor: colors.primary.main,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    ...shadows.lg,
  },
  summaryText: {
    color: colors.primary.contrast,
  },
  
  // Income card
  income: {
    backgroundColor: colors.success.light,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    borderLeftWidth: 4,
    borderLeftColor: colors.success.main,
  },
  
  // Expense card
  expense: {
    backgroundColor: colors.danger.light,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    borderLeftWidth: 4,
    borderLeftColor: colors.danger.main,
  },
});

export const inputStyles = StyleSheet.create({
  // Container
  container: {
    marginBottom: spacing.base,
  },
  
  // Label
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
    letterSpacing: typography.letterSpacing.wide,
    textTransform: 'uppercase',
  },
  
  // Input field
  field: {
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.base,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  fieldFocused: {
    borderColor: colors.primary.main,
    borderWidth: 2,
  },
  fieldError: {
    borderColor: colors.danger.main,
    borderWidth: 1,
  },
  fieldDisabled: {
    backgroundColor: colors.neutral.lightest,
    color: colors.text.tertiary,
  },
  
  // Error text
  error: {
    fontSize: typography.fontSize.sm,
    color: colors.danger.main,
    marginTop: spacing.xs,
  },
  
  // Helper text
  helper: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
});

export const listStyles = StyleSheet.create({
  // List container
  container: {
    flex: 1,
  },
  
  // List item
  item: {
    backgroundColor: colors.background.card,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemFirst: {
    borderTopLeftRadius: borderRadius.base,
    borderTopRightRadius: borderRadius.base,
  },
  itemLast: {
    borderBottomLeftRadius: borderRadius.base,
    borderBottomRightRadius: borderRadius.base,
    borderBottomWidth: 0,
  },
  
  // Section header
  sectionHeader: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    backgroundColor: colors.background.tertiary,
  },
  sectionHeaderText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.tertiary,
    letterSpacing: typography.letterSpacing.wider,
    textTransform: 'uppercase',
  },
});

export const headerStyles = StyleSheet.create({
  // Main header
  container: {
    backgroundColor: colors.primary.main,
    paddingTop: spacing['3xl'],
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.base,
  },
  
  // Title
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.contrast,
    letterSpacing: typography.letterSpacing.tight,
  },
  
  // Subtitle
  subtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral.light,
    marginTop: spacing.xs,
  },
});

export const emptyStateStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing['4xl'],
  },
  icon: {
    marginBottom: spacing.lg,
    opacity: 0.3,
  },
  title: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: typography.fontSize.base * typography.lineHeight.relaxed,
  },
});
