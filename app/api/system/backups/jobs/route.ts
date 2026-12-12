import { NextResponse } from 'next/server';
import { requireSystemAdmin } from '@/lib/system-access';

export const runtime = 'nodejs';

type JobRequest = {
  jobType?: 'full' | 'custom' | 'restore' | 'validate';
  tables?: string[];
  buckets?: string[];
  includeStorage?: boolean;
};

export async function GET() {
  const access = await requireSystemAdmin();
  if ('status' in access) return NextResponse.json({ error: access.error }, { status: access.status });

  const { data, error } = await access.admin
    .from('backup_jobs')
    .select('id, job_type, status, progress, created_at, started_at, completed_at, error_message')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data ?? []);
}

export async function POST(request: Request) {
  const access = await requireSystemAdmin();
  if ('status' in access) return NextResponse.json({ error: access.error }, { status: access.status });

  let body: JobRequest;
  try {
    body = (await request.json()) as JobRequest;
  } catch {
    return NextResponse.json({ error: 'Expected a JSON job request.' }, { status: 400 });
  }

  const jobType = body.jobType ?? 'full';
  if (!['full', 'custom', 'restore', 'validate'].includes(jobType)) {
    return NextResponse.json({ error: 'Unsupported job type.' }, { status: 400 });
  }
  if (jobType === 'restore' || jobType === 'validate') {
    return NextResponse.json(
      { error: 'Archive validation and restore are unavailable until the trusted backup worker is configured.' },
      { status: 503 }
    );
  }

  const { data: registry, error: registryError } = await access.admin
    .from('backup_table_registry')
    .select('table_name')
    .eq('enabled', true);
  if (registryError) return NextResponse.json({ error: registryError.message }, { status: 500 });
  const allowedTables = new Set((registry ?? []).map((row) => String(row.table_name)));
  const requestedTables = jobType === 'full'
    ? [...allowedTables]
    : [...new Set((body.tables ?? []).filter((name): name is string => typeof name === 'string'))];

  if (jobType === 'custom' && requestedTables.length === 0) {
    return NextResponse.json({ error: 'Select at least one approved table.' }, { status: 400 });
  }
  const unapproved = requestedTables.filter((name) => !allowedTables.has(name));
  if (unapproved.length) {
    return NextResponse.json({ error: 'The request contains tables outside the approved registry.', tables: unapproved }, { status: 400 });
  }

  const { data: dependencyRows, error: dependencyError } = await access.admin.rpc('backup_table_dependencies');
  if (dependencyError) return NextResponse.json({ error: dependencyError.message }, { status: 500 });
  const parents = new Map<string, string[]>();
  for (const row of dependencyRows ?? []) {
    const child = String(row.child_table);
    const parent = String(row.parent_table);
    parents.set(child, [...(parents.get(child) ?? []), parent]);
  }
  const included = new Set(requestedTables);
  const pending = [...requestedTables];
  while (pending.length) {
    for (const parent of parents.get(pending.pop()!) ?? []) {
      if (!included.has(parent)) {
        included.add(parent);
        pending.push(parent);
      }
    }
  }
  const includedTables = [...included];
  const automaticallyIncludedTables = includedTables.filter((name) => !requestedTables.includes(name));

  const [{ data: approvedBuckets, error: approvedBucketError }, knownBuckets] = await Promise.all([
    access.admin.from('backup_bucket_registry').select('bucket_name').eq('enabled', true),
    access.admin.storage.listBuckets(),
  ]);
  if (approvedBucketError) return NextResponse.json({ error: approvedBucketError.message }, { status: 500 });
  if (knownBuckets.error) return NextResponse.json({ error: knownBuckets.error.message }, { status: 500 });
  const liveBuckets = new Set((knownBuckets.data ?? []).map((bucket) => bucket.name));
  const allowedBuckets = new Set((approvedBuckets ?? []).map((bucket) => bucket.bucket_name).filter((name) => liveBuckets.has(name)));
  const buckets = [...new Set((body.buckets ?? []).filter((name): name is string => typeof name === 'string'))];
  const unapprovedBuckets = buckets.filter((name) => !allowedBuckets.has(name));
  if (unapprovedBuckets.length) {
    return NextResponse.json({ error: 'The request contains unknown storage buckets.', buckets: unapprovedBuckets }, { status: 400 });
  }

  const requestedScope = {
    tables: includedTables,
    explicitlySelectedTables: requestedTables,
    automaticallyIncludedTables,
    includeStorage: body.includeStorage === true,
    buckets: body.includeStorage === true ? buckets : [],
  };
  const { data: job, error } = await access.admin
    .from('backup_jobs')
    .insert({
      job_type: jobType,
      status: 'queued',
      requested_scope: requestedScope,
      created_by: access.user.id,
      tenant_id: access.tenantId,
    })
    .select('id, job_type, status, created_at')
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({
    job,
    automaticallyIncludedTables,
    message: 'Job queued. It will remain queued until the trusted backup worker is deployed and running.',
  }, { status: 202 });
}
