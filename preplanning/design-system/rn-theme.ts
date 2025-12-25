// Umesh-standard RN theme tokens (TypeScript)
// Low-literacy safe, semantic-first, Android-friendly

export type StatusKey = 'ok' | 'checking' | 'danger' | 'verified';

export const theme = {
  color: {
    base: { indigo: '#1E2A3A' },
    background: { offWhite: '#F6F7F8' },
    text: { charcoal: '#2B2E34' },
    status: {
      ok: '#2E7D32',
      checking: '#F9A825',
      danger: '#C62828',
      verified: '#6A1B9A',
    },
    border: { neutral: '#CCD2D9' },
  },
  spacing: {
    scale: { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 7: 32, 8: 40, 9: 48, 10: 56 },
    cardPadding: 12,
    gridGap: 12,
    safeEdge: 16,
  },
  size: {
    tap: { min: 48, primary: 56 },
    icon: { md: 24, lg: 32 },
    borderWidth: { thin: 1, thick: 2 },
    radius: { sm: 6, md: 8, lg: 12 },
  },
  typography: {
    fontFamily: ['Inter', 'Noto Sans', 'system-ui', 'sans-serif'],
    size: { xs: 12, sm: 14, md: 16, lg: 18, xl: 20 },
    weight: { regular: 400, medium: 500, bold: 700 },
    lineHeight: { tight: 1.2, normal: 1.4, relaxed: 1.6 },
  },
  elevation: {
    none: 'none',
    card: '0 1px 1px rgba(0,0,0,0.04)',
    overlay: '0 2px 8px rgba(0,0,0,0.12)',
  },
} as const;

export const statusLabel: Record<StatusKey, string> = {
  ok: 'Resolved',
  checking: 'Under Review',
  danger: 'Danger',
  verified: 'Verified',
};

export const components = {
  evidenceCard: {
    imageAspect: 16 / 9,
    padding: theme.spacing.cardPadding,
    radius: theme.size.radius.md,
    borderColor: theme.color.border.neutral,
  },
  statusBar: {
    height: 28,
    textColor: '#FFFFFF',
  },
  button: {
    height: theme.size.tap.primary,
    radius: theme.size.radius.md,
    iconSize: theme.size.icon.lg,
    gap: theme.spacing.scale[2],
  },
  badgeAuthority: {
    outline: theme.color.status.verified,
    icon: 'shield',
  },
} as const;

export function statusColor(key: StatusKey): string {
  return theme.color.status[key];
}
