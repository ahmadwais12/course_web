/**
 * shadcn/ui floating sidebar chrome — https://ui.shadcn.com/docs/components/sidebar
 * Uses `--sidebar*` tokens from globals.css (brand blue as sidebar-primary).
 */
export const SIDEBAR = {
  /** Outer fixed shell — floating padding = margin on all 4 sides */
  shell: [
    'fixed inset-y-0 z-40 flex h-svh transition-[width,transform] duration-200 ease-linear',
    'p-2',
  ].join(' '),
  /** Inner panel — shadcn floating variant */
  aside: [
    'flex h-full w-full flex-col overflow-hidden rounded-lg border border-sidebar-border',
    'bg-sidebar text-sidebar-foreground shadow-sm',
  ].join(' '),
  header: 'flex flex-col gap-2 p-2',
  content: 'flex min-h-0 flex-1 flex-col gap-2 overflow-auto',
  footer: 'flex flex-col gap-2 p-2',
  group: 'relative flex w-full min-w-0 flex-col p-2',
  groupLabel: [
    'flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium',
    'text-sidebar-foreground/70 outline-none ring-sidebar-ring',
    '[&>svg]:size-4 [&>svg]:shrink-0',
  ].join(' '),
  groupLabelBtn: [
    'flex h-8 w-full shrink-0 items-center gap-2 rounded-md px-2 text-xs font-medium',
    'text-sidebar-foreground/70 outline-none ring-sidebar-ring transition-colors',
    'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
    'focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0',
  ].join(' '),
  menu: 'flex w-full min-w-0 flex-col gap-1',
  menuItem: 'group/menu-item relative',
  /** SidebarMenuButton — default size */
  link: [
    'peer/menu-button flex h-8 w-full items-center gap-2 overflow-hidden rounded-md p-2',
    'text-left text-sm outline-none ring-sidebar-ring',
    'transition-[width,height,padding]',
    'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
    'focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground',
    '[&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0',
  ].join(' '),
  linkActive:
    'bg-sidebar-accent font-medium text-sidebar-accent-foreground',
  linkIdle: 'text-sidebar-foreground',
  /** Collapsed icon-only button */
  linkCollapsed: '!size-8 !p-2 justify-center',
  menuSub: [
    'mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-s border-sidebar-border',
    'px-2.5 py-0.5',
  ].join(' '),
  menuSubButton: [
    'flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-2',
    'text-sm text-sidebar-foreground outline-none ring-sidebar-ring',
    'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
    'focus-visible:ring-2 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0',
  ].join(' '),
  menuSubActive: 'bg-sidebar-accent font-medium text-sidebar-accent-foreground',
  tooltip: [
    'pointer-events-none absolute start-full top-1/2 z-[60] ms-2 -translate-y-1/2 whitespace-nowrap',
    'rounded-md border border-sidebar-border bg-sidebar px-2 py-1.5 text-xs font-medium',
    'text-sidebar-foreground opacity-0 shadow-md transition-opacity group-hover/menu-item:opacity-100',
  ].join(' '),
  collapseBtn: [
    'flex h-8 w-full items-center gap-2 overflow-hidden rounded-md p-2 text-sm',
    'text-sidebar-foreground outline-none ring-sidebar-ring',
    'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2',
    '[&>svg]:size-4 [&>svg]:shrink-0',
  ].join(' '),
  social: [
    'flex size-8 items-center justify-center rounded-md text-sidebar-foreground/70',
    'outline-none ring-sidebar-ring transition-colors',
    'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2',
  ].join(' '),
  mutedLabel: 'text-sidebar-foreground/60',
  portalChip: [
    'flex items-center gap-2 rounded-md px-2 py-1.5',
    'bg-sidebar-accent text-sidebar-accent-foreground',
  ].join(' '),
  portalChipIcon: [
    'flex size-7 items-center justify-center rounded-md',
    'bg-sidebar-primary text-sidebar-primary-foreground',
  ].join(' '),
  mobileToggle: [
    'rounded-md border border-sidebar-border bg-sidebar p-2 text-sidebar-foreground shadow-sm',
    'outline-none ring-sidebar-ring hover:bg-sidebar-accent focus-visible:ring-2',
  ].join(' '),
  brandPlate: 'flex flex-col gap-1 px-1',
  /** Kept for PortalShell group labels */
  groupBtn: [
    'flex h-7 w-full items-center gap-2 rounded-md px-2 text-xs font-medium',
    'text-sidebar-foreground/70 transition-colors',
    'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
  ].join(' '),
  groupLabelActive: 'text-sidebar-accent-foreground',
  groupLabelIdle: 'text-sidebar-foreground/70',
  sectionBtn: [
    'flex h-8 w-full shrink-0 items-center gap-2 rounded-md px-2 text-xs font-medium',
    'text-sidebar-foreground/70 outline-none ring-sidebar-ring transition-colors',
    'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
    'focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0',
  ].join(' '),
  sectionBtnActive: 'bg-sidebar-accent text-sidebar-accent-foreground',
  sectionBtnIdle: '',
  sectionIconAccent: 'text-sidebar-primary',
  sectionIconMuted: 'text-sidebar-foreground/70',
} as const;
