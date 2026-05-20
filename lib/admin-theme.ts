/**
 * Admin Panel Color Theme
 * ─────────────────────────────────────────────────────────────────────────────
 * All admin UI classes are defined here as typed constants.
 *
 * To change the admin panel color:
 *   1. Open  tailwind.config.ts
 *   2. Find the `admin:` line inside `extend.colors`
 *   3. Change `colors.emerald` to any Tailwind palette:
 *        colors.teal | colors.indigo | colors.violet | colors.sky | colors.blue
 *   4. Done — the entire admin panel repaints automatically.
 *
 * Never hard-code purple-* / emerald-* / teal-* etc. in admin files.
 * Always import and use these tokens instead.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const at = {
  // ── Sidebar ────────────────────────────────────────────────────────────────
  sidebarGradient:  'bg-gradient-to-b from-admin-900 to-admin-800',
  sidebarBorder:    'border-admin-800',
  sidebarActiveItem:'bg-admin-800 text-white',
  sidebarHoverItem: 'hover:bg-admin-800/50',
  sidebarText:      'text-admin-200',
  sidebarIcon:      'text-admin-300',
  sidebarDot:       'bg-admin-600 rounded-full',

  // ── Buttons ─────────────────────────────────────────────────────────────────
  btnPrimary:       'bg-admin-600 hover:bg-admin-700 text-white',
  btnPrimaryLight:  'text-admin-700 bg-admin-50 hover:bg-admin-100 border border-admin-200',
  btnPrimaryOutline:'border border-admin-600 text-admin-600 hover:bg-admin-50',

  // ── Text ────────────────────────────────────────────────────────────────────
  textPrimary:      'text-admin-600',
  textBold:         'font-semibold text-admin-600',
  textMuted:        'text-admin-300',

  // ── Backgrounds ─────────────────────────────────────────────────────────────
  bgIcon:           'bg-admin-600',
  bgIconLight:      'bg-admin-50',
  bgStat:           'bg-admin-500',
  bgLight:          'bg-admin-50',
  bgMedium:         'bg-admin-100',

  // ── Borders & Rings ─────────────────────────────────────────────────────────
  borderLight:      'border-admin-100',
  borderMedium:     'border-admin-200',
  ring:             'focus:ring-admin-500',

  // ── Loading / Spinners ───────────────────────────────────────────────────────
  spinner:          'border-admin-600 border-t-transparent',

  // ── Badges / Tags ────────────────────────────────────────────────────────────
  badge:            'bg-admin-50 text-admin-700 border border-admin-100',
  badgeSolid:       'bg-admin-600 text-white',
  tag:              'bg-admin-50 text-admin-700 border-admin-100',

  // ── Misc ─────────────────────────────────────────────────────────────────────
  dotIndicator:     'bg-admin-600',
  expandedBorder:   'border-admin-100',
  fileIconBg:       'bg-admin-50 border-admin-100 text-admin-600',
} as const;

export type AdminTheme = typeof at;
