import type { CrudAction } from '@/lib/route-permissions';

/** Create pages require `.create`; every other mapped page requires `.view`. */
export function requiredActionForPath(pathname: string): CrudAction {
  const path = (pathname || '/').split('?')[0].replace(/\/$/, '') || '/';
  if (path.endsWith('/create') || path.endsWith('/new')) return 'create';
  return 'view';
}

/** Map a button key/label to the CRUD action that should unlock it. */
export function crudActionForControl(
  key: string,
  label: string,
  danger?: boolean
): CrudAction {
  const text = `${key} ${label}`.toLowerCase();
  if (danger || /\b(delete|remove|trash|revoke|destroy|unlink)\b/.test(text)) {
    return 'delete';
  }
  if (/\b(add|create|new|invite|compose|upload|import|seed)\b/.test(text)) {
    return 'create';
  }
  if (
    /\b(edit|update|assign|save|approve|reject|restore|mark|issue|return|reset|enable|set)\b/.test(
      text
    )
  ) {
    return 'edit';
  }
  return 'view';
}
