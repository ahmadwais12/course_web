import type { SupabaseClient } from '@supabase/supabase-js';
import { clampTemplate, DEFAULT_ID_CARD_TEMPLATE } from '@/lib/id-card/defaults';
import type { IdCardTemplate } from '@/lib/id-card/types';

const SETTINGS_KEY = 'idCardTemplate';

export async function loadIdCardTemplate(
  admin: SupabaseClient,
  tenantId: string | null
): Promise<IdCardTemplate> {
  const fromTable = await readTemplateTable(admin, tenantId);
  if (fromTable) return fromTable;
  const fromSettings = await readSettingsTemplate(admin, tenantId);
  return fromSettings ?? DEFAULT_ID_CARD_TEMPLATE;
}

export async function saveIdCardTemplate(
  admin: SupabaseClient,
  tenantId: string | null,
  design: Partial<IdCardTemplate>
) {
  const template = clampTemplate(design);
  const saved = await writeTemplateTable(admin, tenantId, template);
  if (!saved) await writeSettingsTemplate(admin, tenantId, template);
  return template;
}

async function readTemplateTable(admin: SupabaseClient, tenantId: string | null) {
  let query = admin.from('id_card_templates').select('design').eq('is_default', true).limit(1);
  query = tenantId ? query.eq('tenant_id', tenantId) : query.is('tenant_id', null);
  const { data, error } = await query.maybeSingle();
  if (error || !data) return null;
  return clampTemplate((data as { design?: Partial<IdCardTemplate> }).design);
}

async function writeTemplateTable(admin: SupabaseClient, tenantId: string | null, template: IdCardTemplate) {
  const { data: existing, error: readError } = await admin
    .from('id_card_templates')
    .select('id')
    .eq('is_default', true)
    .limit(1)
    .maybeSingle();
  if (readError) return false;

  if (existing?.id) {
    const { error } = await admin
      .from('id_card_templates')
      .update({ design: template, name: template.preset, updated_at: new Date().toISOString() })
      .eq('id', existing.id);
    return !error;
  }

  const { error } = await admin.from('id_card_templates').insert({
    tenant_id: tenantId,
    name: 'Default',
    category: 'all',
    is_default: true,
    design: template,
  });
  return !error;
}

async function readSettingsTemplate(admin: SupabaseClient, tenantId: string | null) {
  if (tenantId) {
    const { data } = await admin.from('tenants').select('settings').eq('id', tenantId).maybeSingle();
    const settings = (data?.settings ?? {}) as Record<string, unknown>;
    if (settings[SETTINGS_KEY]) return clampTemplate(settings[SETTINGS_KEY] as Partial<IdCardTemplate>);
  }
  const { data: platform } = await admin.from('platforms').select('settings').limit(1).maybeSingle();
  const settings = (platform?.settings ?? {}) as Record<string, unknown>;
  if (settings[SETTINGS_KEY]) return clampTemplate(settings[SETTINGS_KEY] as Partial<IdCardTemplate>);
  return null;
}

async function writeSettingsTemplate(admin: SupabaseClient, tenantId: string | null, template: IdCardTemplate) {
  if (tenantId) {
    const { data } = await admin.from('tenants').select('settings').eq('id', tenantId).maybeSingle();
    const settings = { ...((data?.settings ?? {}) as Record<string, unknown>), [SETTINGS_KEY]: template };
    const { error } = await admin.from('tenants').update({ settings }).eq('id', tenantId);
    if (!error) return;
  }
  const { data: platform } = await admin.from('platforms').select('id, settings').limit(1).maybeSingle();
  if (!platform?.id) return;
  const settings = { ...((platform.settings ?? {}) as Record<string, unknown>), [SETTINGS_KEY]: template };
  await admin.from('platforms').update({ settings }).eq('id', platform.id);
}
