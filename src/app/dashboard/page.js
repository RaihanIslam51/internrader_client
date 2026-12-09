'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  Building2, Briefcase, Clock, Activity, ArrowUpRight, Plus,
  AlertTriangle, TrendingUp, Layers,
  Landmark, Smartphone, Wifi, ShoppingBag, Pill, Scissors,
  Megaphone, Store, Truck, Heart, HardHat, Home, Newspaper,
  GraduationCap, UtensilsCrossed, Code2, Zap as ZapIcon
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { companiesApi } from '../../lib/api/companies';
import { categoriesApi } from '../../lib/api/categories';

/* ─── Category icon + gradient map ─────────────────────────────────────── */
const CAT_ICON = {
  'Software & IT':                          Code2,
  'Banking & Financial Services':           Landmark,
  'Fintech & Mobile Financial Services':    Smartphone,
  'Telecommunications & Networking':        Wifi,
  'FMCG & Consumer Goods':                 ShoppingBag,
  'Pharmaceuticals & Healthcare Products':  Pill,
  'Garments & Textile':                     Scissors,
  'Digital Marketing & Advertising':        Megaphone,
  'E-commerce & Online Marketplace':        Store,
  'Logistics & Supply Chain':               Truck,
  'NGO & Development Organizations':        Heart,
  'Engineering & Construction':             HardHat,
  'Real Estate & Property Development':     Home,
  'Media & Journalism':                     Newspaper,
  'Education & EdTech':                     GraduationCap,
  'Hospitality & Tourism':                  UtensilsCrossed,
  'Consulting & Professional Services':     Briefcase,
  'Energy, Power & Industrial Manufacturing': ZapIcon,
};

const CAT_GRADIENT = {
  'Software & IT':                          ['#7C3AED', '#4F46E5'],
  'Banking & Financial Services':           ['#2563EB', '#1D4ED8'],
  'Fintech & Mobile Financial Services':    ['#0891B2', '#2563EB'],
  'Telecommunications & Networking':        ['#0284C7', '#0891B2'],
  'FMCG & Consumer Goods':                 ['#F97316', '#D97706'],
  'Pharmaceuticals & Healthcare Products':  ['#059669', '#15803D'],
  'Garments & Textile':                     ['#EC4899', '#E11D48'],
  'Digital Marketing & Advertising':        ['#A21CAF', '#7C3AED'],
  'E-commerce & Online Marketplace':        ['#F59E0B', '#EA580C'],
  'Logistics & Supply Chain':               ['#0D9488', '#059669'],
  'NGO & Development Organizations':        ['#DC2626', '#E11D48'],
  'Engineering & Construction':             ['#CA8A04', '#B45309'],
  'Real Estate & Property Development':     ['#65A30D', '#15803D'],
  'Media & Journalism':                     ['#475569', '#1E293B'],
  'Education & EdTech':                     ['#6366F1', '#7C3AED'],
  'Hospitality & Tourism':                  ['#FB7185', '#EC4899'],
  'Consulting & Professional Services':     ['#2563EB', '#4F46E5'],
  'Energy, Power & Industrial Manufacturing': ['#D97706', '#DC2626'],
};

const RUN_TONE = {
  success: 'text-emerald-600 bg-emerald-50 border-emerald-200',
  empty:   'text-slate-600 bg-slate-100 border-slate-200',
  partial: 'text-amber-600 bg-amber-50 border-amber-200',
  failed:  'text-rose-600 bg-rose-50 border-rose-200',
  running: 'text-sky-600 bg-sky-50 border-sky-200',
};

function timeAgo(value) {
  if (!value) return '—';
  const diff = Date.now() - new Date(value).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function StatCard({ label, value, hint, icon: Icon, tone, href }) {
  const inner = (
    <div className={`bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 hover:shadow-sm transition-all ${href ? 'cursor-pointer' : ''}`}>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium text-slate-500">{label}</p>
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${tone}`}>
          <Icon className="w-4 h-4" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-bold text-slate-900 tracking-tight tabular-nums">
        {Number(value || 0).toLocaleString()}
      </p>
      <p className="mt-1 text-xs text-slate-400">{hint}</p>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

function CategoryOverviewCard({ cat, totalCompanies }) {
  const Icon     = CAT_ICON[cat.name]     || Layers;
  const [c1, c2] = CAT_GRADIENT[cat.name] || ['#6366F1', '#4F46E5'];
  const count   = cat.stats?.companies ?? 0;
  const pct     = totalCompanies > 0 ? Math.round((count / totalCompanies) * 100) : 0;

  return (
    <Link
      href={`/dashboard/companies?category=${encodeURIComponent(cat.name)}`}
      className="group bg-white border border-slate-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-md transition-all duration-150"
    >
      <div className="flex items-center gap-3 mb-3">
        <span
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
          style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
        >
          <Icon className="w-4.5 h-4.5 text-white" strokeWidth={1.8} style={{ width: 18, height: 18 }} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-bold text-slate-800 leading-tight line-clamp-1 group-hover:text-indigo-700 transition-colors">
            {cat.name}
          </p>
          <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">{count} companies</p>
        </div>
        <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-500 transition-colors shrink-0" />
      </div>
      {/* Progress bar */}
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${c1}, ${c2})` }}
        />
      </div>
      <p className="text-[10px] text-slate-400 mt-1 text-right tabular-nums">{pct}%</p>
    </Link>
  );
}

export default function DashboardPage() {
  const { data: statsData, isLoading } = useQuery({
    queryKey:       ['company-stats'],
    queryFn:        () => companiesApi.getStats(),
    refetchInterval: 15000,
  });

  const { data: categoriesData } = useQuery({
    queryKey:  ['dashboard-categories'],
    queryFn:   () => categoriesApi.getAll(),
    staleTime: 60000,
  });

  const stats          = statsData?.data || {};
  const totalCompanies = Number(stats.totalCompanies || 0);
  const activeCompanies= Number(stats.activeCompanies || 0);
  const totalJobs      = Number(stats.totalJobs || 0);
  const pendingJobs    = Number(stats.pendingJobs || 0);
  const activeJobs     = Number(stats.activeJobs || 0);
  const failedRuns     = Number(stats.failedRuns || 0);

  const activity = Array.isArray(stats.activity) && stats.activity.length
    ? stats.activity
    : [{ date: '—', jobs: 0, runs: 0 }];

  const jobsByType = Array.isArray(stats.jobsByType) ? stats.jobsByType.filter((t) => t._id) : [];
  const typeTotal  = jobsByType.reduce((sum, t) => sum + t.count, 0) || 1;

  const categories = (categoriesData?.data || [])
    .filter((c) => (c.stats?.companies ?? 0) > 0)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

  const TYPE_COLORS = ['#4F46E5', '#7C3AED', '#0891B2', '#059669', '#F59E0B', '#EC4899'];

  return (
    <div className="space-y-6 container mx-auto text-slate-800">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            A live snapshot of your companies, scraped jobs and scraping activity.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 mr-1">
            <span className={`w-1.5 h-1.5 rounded-full ${isLoading ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500'}`} />
            {isLoading ? 'Syncing…' : 'Live'}
          </span>
          <Link
            href="/dashboard/companies"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-[13px] font-semibold text-white shadow-sm shadow-indigo-600/20 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Add company
          </Link>
        </div>
      </div>

      {/* ── Metric cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Companies"      value={totalCompanies}  hint={`${activeCompanies} active`}   icon={Building2}    tone="bg-indigo-50 text-indigo-600"  href="/dashboard/companies" />
        <StatCard label="Total jobs"     value={totalJobs}       hint={`${activeJobs} active`}         icon={Briefcase}    tone="bg-violet-50 text-violet-600"  href="/dashboard/jobs" />
        <StatCard label="Pending review" value={pendingJobs}     hint="Awaiting approval"              icon={Clock}        tone="bg-amber-50 text-amber-600"    href="/dashboard/jobs?status=Pending+Review" />
        <StatCard label="Failed runs"    value={failedRuns}      hint="Needs attention"                icon={AlertTriangle} tone="bg-rose-50 text-rose-600"     href="/dashboard/scraping" />
      </div>

      {/* ── Industry Categories grid ── */}
      {categories.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-500" />
              <h2 className="text-base font-semibold text-slate-900">Companies by Industry</h2>
              <span className="text-xs text-slate-400 ml-1">{categories.length} categories · {totalCompanies.toLocaleString()} total</span>
            </div>
            <Link href="/dashboard/companies" className="text-[13px] font-semibold text-indigo-600 hover:text-indigo-700">
              View all
            </Link>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3">
              {categories.map((cat) => (
                <CategoryOverviewCard key={cat.name} cat={cat} totalCompanies={totalCompanies} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Activity chart + Job type breakdown ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Bar chart */}
        <div className="bg-white border border-slate-200 rounded-xl lg:col-span-2 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Scraping activity</h2>
              <p className="text-xs text-slate-500 mt-0.5">Jobs found & runs over the last 7 days</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-indigo-600" /> Jobs</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-indigo-200" /> Runs</span>
            </div>
          </div>
          <div className="h-60 w-full mt-5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activity} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: 10, borderColor: '#E2E8F0', boxShadow: '0 10px 15px -3px rgba(15,23,42,.08)', fontSize: 12 }}
                  labelStyle={{ color: '#64748B', fontSize: 11, fontWeight: 600 }}
                />
                <Bar dataKey="jobs" name="Jobs" fill="#4F46E5" radius={[4, 4, 0, 0]} maxBarSize={32} />
                <Bar dataKey="runs" name="Runs" fill="#C7D2FE" radius={[4, 4, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Job type breakdown */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Jobs by type</h2>
              <p className="text-xs text-slate-500 mt-0.5">Distribution across all companies</p>
            </div>
            <span className="w-8 h-8 rounded-lg bg-violet-50 text-violet-500 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>

          <div className="mt-5 space-y-3.5 flex-1">
            {jobsByType.length === 0 && (
              <p className="text-sm text-slate-400">No jobs yet. Run the discovery engine to collect listings.</p>
            )}
            {jobsByType.slice(0, 6).map(({ _id, count }, i) => {
              const percent = Math.round((count / typeTotal) * 100);
              const color   = TYPE_COLORS[i % TYPE_COLORS.length];
              return (
                <div key={_id}>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium text-slate-700">{_id}</span>
                    <span className="text-slate-500 tabular-nums">
                      <span className="font-semibold text-slate-900">{count.toLocaleString()}</span> · {percent}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${percent}%`, backgroundColor: color }} />
                  </div>
                </div>
              );
            })}
          </div>

          <Link
            href="/dashboard/jobs"
            className="mt-5 inline-flex items-center justify-between h-10 px-3.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 transition-colors"
          >
            Open jobs
            <ArrowUpRight className="w-4 h-4 text-slate-400" />
          </Link>
        </div>
      </div>

      {/* ── Recent scraping runs ── */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-slate-400" />
            <h2 className="text-base font-semibold text-slate-900">Recent scraping runs</h2>
          </div>
          <Link href="/dashboard/scraping" className="text-[13px] font-semibold text-indigo-600 hover:text-indigo-700">
            View all
          </Link>
        </div>

        {(stats.recentRuns || []).length === 0 ? (
          <p className="px-5 py-8 text-sm text-slate-400 text-center">No scraping runs recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {stats.recentRuns.map((run) => (
              <div key={run._id} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50/60 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">{run.companyName}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {run.strategy} · {timeAgo(run.startedAt)} · {run.jobsFound || 0} found
                  </p>
                </div>
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border capitalize ${RUN_TONE[run.status] || 'text-slate-500 bg-slate-50 border-slate-200'}`}>
                  {run.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
