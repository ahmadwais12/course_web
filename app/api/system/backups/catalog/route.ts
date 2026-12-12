import { NextResponse } from 'next/server';
import { requireSystemAdmin } from '@/lib/system-access';

export const runtime = 'nodejs';

export async function GET() {
  const access = await requireSystemAdmin();
  if ('status' in access) return NextResponse.json({ error: access.error }, { status: access.status });

  const [{ data: tables, error: tableError }, { data: approvedBuckets, error: approvedBucketError }, { data: buckets, error: bucketError }, { data: dependencies, error: dependencyError }] = await Promise.all([
    access.admin
      .from('backup_table_registry')
      .select('table_name, module, description, enabled')
      .eq('enabled', true)
      .order('module')
      .order('table_name'),
    access.admin.from('backup_bucket_registry').select('bucket_name').eq('enabled', true),
    access.admin.storage.listBuckets(),
    access.admin.rpc('backup_table_dependencies'),
  ]);

  if (tableError) return NextResponse.json({ error: tableError.message }, { status: 500 });
  if (approvedBucketError) return NextResponse.json({ error: approvedBucketError.message }, { status: 500 });
  if (bucketError) return NextResponse.json({ error: bucketError.message }, { status: 500 });
  if (dependencyError) return NextResponse.json({ error: dependencyError.message }, { status: 500 });

  return NextResponse.json({
    tables: tables ?? [],
    dependencies: dependencies ?? [],
    buckets: (buckets ?? [])
      .filter((bucket) => (approvedBuckets ?? []).some((approved) => approved.bucket_name === bucket.name))
      .map(({ id, name, public: isPublic }) => ({ id, name, public: isPublic })),
  });
}
