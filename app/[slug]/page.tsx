import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarDays,
  Clock,
  Globe,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  Users,
} from 'lucide-react';
import JsonLd from '@/components/seo/JsonLd';
import BrandLogo from '@/components/BrandLogo';
import MarketingNav from '@/components/landing/MarketingNav';
import MarketingFooter from '@/components/landing/MarketingFooter';
import { APP_NAME } from '@/lib/branding';
import { coverUrlFromRow } from '@/lib/business';
import { publicBusinessPath } from '@/lib/business-url';
import { DAY_NAMES, getPublicBusinessProfile, getPublicBusinessProfileForPreview } from '@/lib/public-business-profile';
import { createClient } from '@/lib/supabase/server';
import { absoluteUrl } from '@/lib/seo';
import SignInAction from './SignInAction';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
};

function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('') || '·'
  );
}

function SectionHeading({
  eyebrow,
  title,
  aside,
}: {
  eyebrow: string;
  title: string;
  aside?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#2f7be0] dark:text-[#88b6ff]">
          {eyebrow}
        </p>
        <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">{title}</h2>
      </div>
      {aside}
    </div>
  );
}

function CountPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-border bg-card px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
      {children}
    </span>
  );
}

export default async function PublicBusinessPage({ params }: Props) {
  const { slug } = await params;
  let profile = await getPublicBusinessProfile(slug);
  let preview = false;

  if (!profile) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) notFound();
    profile = await getPublicBusinessProfileForPreview(slug);
    if (!profile) notFound();
    preview = true;
  }

  const { business, branches, gallery, counts, programs, classes, timetable, staff } = profile;
  const path = publicBusinessPath(business.slug);
  const cover = coverUrlFromRow(business);

  const stats = [
    { label: 'Branches', value: counts.branches, icon: Building2 },
    { label: 'Programs', value: counts.programs, icon: GraduationCap },
    { label: 'Classes', value: counts.classes, icon: BookOpen },
    { label: 'Subjects', value: counts.subjects, icon: Layers },
    { label: 'Students', value: counts.students, icon: Users },
    { label: 'Staff', value: counts.staff, icon: Users },
  ].filter((item) => item.value > 0);

  const timetableByDay = DAY_NAMES.map((label, index) => ({
    day: index + 1,
    label,
    slots: timetable.filter((slot) => slot.day === index + 1),
  })).filter((group) => group.slots.length > 0);

  const typeLabel = business.business_type_name || business.business_type_slug || null;
  const place = [business.city, business.country].filter(Boolean).join(', ');
  const contactLine = [business.address, place].filter(Boolean).join(', ');
  const description = business.bio || business.description;
  const services = business.services || [];

  const anchors = [
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
    programs.length ? { id: 'programs', label: 'Programs' } : null,
    classes.length ? { id: 'classes', label: 'Classes' } : null,
    timetableByDay.length ? { id: 'timetable', label: 'Timetable' } : null,
    gallery.length ? { id: 'gallery', label: 'Gallery' } : null,
    staff.length ? { id: 'team', label: 'Team' } : null,
    branches.length ? { id: 'branches', label: 'Branches' } : null,
  ].filter((item): item is { id: string; label: string } => Boolean(item));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'EducationalOrganization',
          name: business.name,
          url: absoluteUrl(path),
          description: description || undefined,
          email: business.email || undefined,
          telephone: business.phone || undefined,
          address: business.address || undefined,
          logo: business.logo_url || undefined,
          image: cover || gallery[0] || undefined,
        }}
      />

      <MarketingNav />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-24 sm:px-6">
        {preview && (
          <div className="mb-4 rounded-2xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200">
            Unpublished preview — this business is not live. Only signed-in platform users can open
            this page.
          </div>
        )}

        {/* Hero */}
        <section className="relative overflow-hidden rounded-[2rem] bg-[#142033] text-white shadow-float ring-1 ring-[#142033]/20">
          {cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
          )}
          <div
            aria-hidden
            className={`absolute inset-0 bg-gradient-to-tr from-[#0a1422] via-[#142033]/95 to-[#1d3350]/75 ${
              cover ? 'opacity-95' : ''
            }`}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.18]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
              maskImage: 'radial-gradient(ellipse at 20% 0%, black 20%, transparent 70%)',
              WebkitMaskImage: 'radial-gradient(ellipse at 20% 0%, black 20%, transparent 70%)',
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -end-24 -top-24 h-72 w-72 rounded-full bg-[#88b6ff]/25 blur-3xl"
          />

          <div className="relative p-6 sm:p-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex items-start gap-4 sm:gap-5">
                {business.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={business.logo_url}
                    alt={`${business.name} logo`}
                    className="h-16 w-16 shrink-0 rounded-2xl border border-white/20 bg-white/10 object-cover sm:h-20 sm:w-20"
                  />
                ) : (
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-xl font-black text-white sm:h-20 sm:w-20">
                    {initialsOf(business.name)}
                  </span>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white/80">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${preview ? 'bg-amber-400' : 'bg-emerald-400'}`}
                      />
                      {preview ? 'Preview' : 'Live'}
                    </span>
                    {typeLabel && (
                      <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white/70">
                        {typeLabel}
                      </span>
                    )}
                    {business.plan && (
                      <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white/70">
                        {business.plan}
                      </span>
                    )}
                  </div>
                  <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">
                    {business.name}
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm font-medium leading-relaxed text-white/70 sm:text-base">
                    {business.tagline || description || 'Institute profile on DreamFlow.'}
                  </p>
                  {place && (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white/60">
                      <MapPin size={14} />
                      {place}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {business.email && (
                  <a
                    href={`mailto:${business.email}`}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    <Mail size={15} />
                    Email
                  </a>
                )}
                {business.phone && (
                  <a
                    href={`tel:${business.phone}`}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    <Phone size={15} />
                    Call
                  </a>
                )}
                <SignInAction variant="primary" className="h-10 rounded-xl px-5" />
              </div>
            </div>

            {stats.length > 0 && (
              <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3 lg:grid-cols-6">
                {stats.map(({ label, value, icon: Icon }) => (
                  <div key={label} className="bg-[#142033]/80 px-4 py-3.5 backdrop-blur">
                    <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-white/50">
                      <Icon size={13} />
                      {label}
                    </dt>
                    <dd className="mt-1 text-2xl font-black tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>

        {/* Jump links */}
        {anchors.length > 1 && (
          <nav aria-label="Page sections" className="mt-5 flex flex-wrap gap-2">
            {anchors.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-bold text-foreground/75 shadow-sm transition-colors hover:border-[#88b6ff] hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}

        {/* About + contact */}
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <section id="about" className="scroll-mt-24 rounded-3xl border border-border bg-card p-6 sm:p-8">
            <SectionHeading eyebrow="About" title="Who we are" />
            <p className="whitespace-pre-wrap text-sm leading-7 text-foreground/85">
              {description || 'No description has been published yet.'}
            </p>
            {services.length > 0 && (
              <div className="mt-6 border-t border-border pt-5">
                <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Services
                </p>
                <div className="flex flex-wrap gap-2">
                  {services.map((service) => (
                    <span
                      key={service}
                      className="rounded-full border border-border bg-muted/40 px-3 py-1 text-xs font-semibold"
                    >
                      {service}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {business.working_hours_display && (
              <p className="mt-6 inline-flex items-center gap-2 rounded-xl border border-border bg-muted/30 px-3.5 py-2 text-xs font-bold text-foreground/80">
                <Clock size={14} className="text-[#2f7be0] dark:text-[#88b6ff]" />
                {business.working_hours_display}
              </p>
            )}
          </section>

          <section
            id="contact"
            className="relative scroll-mt-24 overflow-hidden rounded-3xl bg-[#142033] p-6 text-white sm:p-7"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -end-16 -top-16 h-44 w-44 rounded-full bg-[#88b6ff]/20 blur-3xl"
            />
            <div className="relative">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#88b6ff]">
                Contact
              </p>
              <h2 className="mt-1 text-2xl font-black tracking-tight">Get in touch</h2>
              <ul className="m-0 mt-5 grid list-none gap-3 p-0 text-sm">
                {[
                  { icon: Mail, value: business.email, href: business.email ? `mailto:${business.email}` : null },
                  { icon: Phone, value: business.phone, href: business.phone ? `tel:${business.phone}` : null },
                  { icon: MapPin, value: contactLine || null, href: null },
                  { icon: Globe, value: business.website || null, href: business.website || null, external: true },
                  { icon: Clock, value: business.working_hours_display || null, href: null },
                ].map(({ icon: Icon, value, href, external }, index) =>
                  value ? (
                    <li key={`${index}-${value}`} className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white/70">
                        <Icon size={15} />
                      </span>
                      {href ? (
                        <a
                          href={href}
                          target={external ? '_blank' : undefined}
                          rel={external ? 'noreferrer' : undefined}
                          className="min-w-0 break-all pt-1.5 font-semibold text-white/85 transition hover:text-white"
                        >
                          {value}
                        </a>
                      ) : (
                        <span className="min-w-0 break-all pt-1.5 font-semibold text-white/85">{value}</span>
                      )}
                    </li>
                  ) : null
                )}
                {!business.email && !business.phone && !contactLine && !business.website && (
                  <li className="text-sm font-medium text-white/60">
                    Contact details have not been published yet.
                  </li>
                )}
              </ul>
              {business.email && (
                <a
                  href={`mailto:${business.email}`}
                  className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-[#88b6ff] px-4 text-sm font-bold text-[#142033] transition hover:opacity-90"
                >
                  <Mail size={15} />
                  Send an email
                </a>
              )}
            </div>
          </section>
        </div>

        {/* Photos */}
        {gallery.length > 0 && (
          <section id="gallery" className="mt-12 scroll-mt-24">
            <SectionHeading
              eyebrow="Photos"
              title="Campus gallery"
              aside={<CountPill>{gallery.length} photo{gallery.length === 1 ? '' : 's'}</CountPill>}
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {gallery.map((src, index) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`${src}-${index}`}
                  src={src}
                  alt={`${business.name} photo ${index + 1}`}
                  className={`w-full rounded-2xl border border-border object-cover transition duration-300 hover:brightness-105 ${
                    index === 0 ? 'col-span-2 row-span-2 h-full min-h-56' : 'aspect-video'
                  }`}
                  loading="lazy"
                />
              ))}
            </div>
          </section>
        )}

        {/* Programs */}
        {programs.length > 0 && (
          <section id="programs" className="mt-12 scroll-mt-24">
            <SectionHeading
              eyebrow="Academics"
              title="Programs"
              aside={<CountPill>{programs.length} program{programs.length === 1 ? '' : 's'}</CountPill>}
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {programs.map((program, index) => (
                <article
                  key={program.id}
                  className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 transition hover:border-[#88b6ff] hover:shadow-card"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -end-3 -top-7 text-7xl font-black tabular-nums text-foreground/[0.04]"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-black tracking-tight">{program.name}</h3>
                    {program.status && (
                      <span className="shrink-0 rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                        {program.status}
                      </span>
                    )}
                  </div>
                  {program.code && (
                    <p className="mt-0.5 text-xs font-semibold text-muted-foreground">{program.code}</p>
                  )}
                  <p className="mt-3 flex-1 text-sm font-medium leading-relaxed text-muted-foreground">
                    {program.description || 'No description has been published yet.'}
                  </p>
                  {program.duration && (
                    <p className="mt-4 flex items-center gap-1.5 border-t border-border pt-3 text-xs font-bold">
                      <CalendarDays size={14} className="text-[#2f7be0] dark:text-[#88b6ff]" />
                      {program.duration}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Classes */}
        {classes.length > 0 && (
          <section id="classes" className="mt-12 scroll-mt-24">
            <SectionHeading
              eyebrow="Academics"
              title="Classes"
              aside={<CountPill>{classes.length} class{classes.length === 1 ? '' : 'es'}</CountPill>}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              {classes.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 transition hover:border-[#88b6ff]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/50 text-[#2f7be0] dark:text-[#88b6ff]">
                    <BookOpen size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black">{item.name}</p>
                    <p className="truncate text-xs font-semibold text-muted-foreground">
                      {[item.grade, item.year].filter(Boolean).join(' · ') || 'Class'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Timetable */}
        {timetableByDay.length > 0 && (
          <section id="timetable" className="mt-12 scroll-mt-24">
            <SectionHeading
              eyebrow="Schedule"
              title="Weekly timetable"
              aside={
                <CountPill>
                  {timetable.length} slot{timetable.length === 1 ? '' : 's'} · {timetableByDay.length}{' '}
                  day{timetableByDay.length === 1 ? '' : 's'}
                </CountPill>
              }
            />
            <div className="grid gap-4 lg:grid-cols-2">
              {timetableByDay.map((group) => (
                <div key={group.day} className="overflow-hidden rounded-2xl border border-border bg-card">
                  <div className="flex items-center gap-2 border-b border-border bg-muted/30 px-5 py-3">
                    <CalendarDays size={15} className="text-[#2f7be0] dark:text-[#88b6ff]" />
                    <p className="text-sm font-black">{group.label}</p>
                    <span className="ms-auto text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                      {group.slots.length} slot{group.slots.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div>
                    {group.slots.map((slot) => (
                      <div
                        key={slot.id}
                        className="flex flex-wrap items-start gap-3 border-b border-border px-4 py-3 last:border-b-0"
                      >
                        <span className="inline-flex w-[108px] shrink-0 flex-col items-center rounded-lg border border-border bg-muted/40 px-2 py-1 text-center">
                          <span className="text-xs font-black tabular-nums">{slot.start}</span>
                          <span className="text-[10px] font-semibold tabular-nums text-muted-foreground">
                            {slot.end}
                          </span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold">{slot.subject}</p>
                          <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
                            {slot.className}
                            {slot.teacher ? ` · ${slot.teacher}` : ''}
                          </p>
                        </div>
                        <span className="rounded-full border border-border bg-muted/40 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                          {slot.room || 'Room TBA'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Staff */}
        {staff.length > 0 && (
          <section id="team" className="mt-12 scroll-mt-24">
            <SectionHeading
              eyebrow="Team"
              title="Faculty & staff"
              aside={<CountPill>{staff.length} member{staff.length === 1 ? '' : 's'}</CountPill>}
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {staff.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition hover:border-[#88b6ff] hover:shadow-card"
                >
                  {member.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={member.photoUrl}
                      alt={member.name}
                      className="h-12 w-12 shrink-0 rounded-xl border border-border object-cover"
                    />
                  ) : (
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#88b6ff]/20 text-sm font-black text-[#142033] dark:text-[#88b6ff]">
                      {initialsOf(member.name)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black">{member.name}</p>
                    <p className="truncate text-xs font-semibold text-muted-foreground">
                      {[member.designation, member.department].filter(Boolean).join(' · ') || 'Staff'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Branches */}
        {branches.length > 0 && (
          <section id="branches" className="mt-12 scroll-mt-24">
            <SectionHeading
              eyebrow="Network"
              title="Branches"
              aside={<CountPill>{branches.length} branch{branches.length === 1 ? '' : 'es'}</CountPill>}
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {branches.map((branch) => (
                <div
                  key={branch.id}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/50 text-[#2f7be0] dark:text-[#88b6ff]">
                    <Building2 size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-black">{branch.name}</p>
                    <p className="text-xs font-semibold text-muted-foreground">
                      {branch.isActive ? 'Active branch' : 'Inactive branch'}
                    </p>
                  </div>
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${branch.isActive ? 'bg-emerald-500' : 'bg-muted-foreground/40'}`}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="relative mt-12 overflow-hidden rounded-3xl bg-[#142033] p-7 text-white sm:p-10">
          <div
            aria-hidden
            className="pointer-events-none absolute -end-20 -top-24 h-64 w-64 rounded-full bg-[#88b6ff]/20 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5">
                <BrandLogo size={34} showName={false} />
              </span>
              <div>
                <p className="text-lg font-black tracking-tight">Part of {APP_NAME}</p>
                <p className="text-sm font-medium text-white/60">
                  Sign in to manage students, staff, finance, and reports.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/businesses"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 text-sm font-bold text-white transition hover:bg-white/20"
              >
                All businesses
              </Link>
              <Link
                href="/login"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#88b6ff] px-5 text-sm font-bold text-[#142033] shadow-sm transition hover:opacity-90"
              >
                Go to login
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
