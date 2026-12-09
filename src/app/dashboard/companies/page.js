'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus, Search, Building2, RefreshCw, ExternalLink, Pencil, Trash2,
  PlayCircle, Power, X, Loader2, FlaskConical, PauseCircle, ListChecks,
  Layers, Check,
  Landmark, Smartphone, Wifi, ShoppingBag, Pill, Scissors,
  Megaphone, Store, Truck, Heart, HardHat, Home, Newspaper,
  GraduationCap, UtensilsCrossed, Briefcase, Code2,
  Zap as ZapIcon, ChevronDown, ChevronUp
} from 'lucide-react';
import { companiesApi } from '../../../lib/api/companies';
import { categoriesApi } from '../../../lib/api/categories';
import { showSwal } from '../../../lib/swal';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import Pagination from '../../../components/common/Pagination';

/* ─── Constants ──────────────────────────────────────────────────────────── */
const STRATEGIES  = ['auto', 'jsonld', 'static', 'playwright', 'greenhouse', 'lever', 'easyjobs', 'custom'];
const STATUSES    = ['Active', 'Inactive'];
const PAGE_SIZES  = [20, 50, 100, 500, 1000];

const EMPTY_FORM = {
  companyName:       '',
  companyWebsite:    '',
  careerPageUrl:     '',
  country:           'Bangladesh',
  category:          'Software & IT',
  status:            'Active',
  scrapingStrategy:  'auto',
};

const STATUS_TONE = {
  Active:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  Inactive: 'bg-slate-100 text-slate-500 border-slate-200',
};

const LAST_TONE = {
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  empty:   'bg-slate-100 text-slate-600 border-slate-200',
  partial: 'bg-amber-50 text-amber-700 border-amber-200',
  failed:  'bg-rose-50 text-rose-700 border-rose-200',
  running: 'bg-sky-50 text-sky-700 border-sky-200',
  never:   'bg-slate-100 text-slate-500 border-slate-200',
};
const LAST_LABEL = { empty: 'no postings' };

const AVATAR_TONES = [
  'bg-indigo-500', 'bg-violet-500', 'bg-emerald-500', 'bg-sky-500',
  'bg-amber-500',  'bg-rose-500',   'bg-cyan-600',    'bg-fuchsia-500',
];

/* ─── Category icon + color map ──────────────────────────────────────────── */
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

const CAT_COLOR = {
  'Software & IT':                          'from-violet-500 to-indigo-600',
  'Banking & Financial Services':           'from-blue-500 to-blue-700',
  'Fintech & Mobile Financial Services':    'from-cyan-500 to-blue-600',
  'Telecommunications & Networking':        'from-sky-500 to-cyan-600',
  'FMCG & Consumer Goods':                 'from-orange-500 to-amber-600',
  'Pharmaceuticals & Healthcare Products':  'from-emerald-500 to-green-700',
  'Garments & Textile':                     'from-pink-500 to-rose-600',
  'Digital Marketing & Advertising':        'from-fuchsia-500 to-purple-600',
  'E-commerce & Online Marketplace':        'from-amber-500 to-orange-600',
  'Logistics & Supply Chain':               'from-teal-500 to-emerald-600',
  'NGO & Development Organizations':        'from-red-500 to-rose-600',
  'Engineering & Construction':             'from-yellow-600 to-amber-700',
  'Real Estate & Property Development':     'from-lime-600 to-green-700',
  'Media & Journalism':                     'from-slate-600 to-slate-800',
  'Education & EdTech':                     'from-indigo-500 to-violet-600',
  'Hospitality & Tourism':                  'from-rose-400 to-pink-600',
  'Consulting & Professional Services':     'from-blue-600 to-indigo-700',
  'Energy, Power & Industrial Manufacturing': 'from-amber-600 to-red-600',
};

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const inputCls = 'w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none transition-all';

const hostOf = (url) => {
  try { return new URL(url).hostname.replace(/^www\./, ''); }
  catch { return String(url || '').replace(/^https?:\/\//, '').split('/')[0]; }
};

const initialsOf = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase();
};

const toneOf = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return AVATAR_TONES[hash % AVATAR_TONES.length];
};

function timeAgo(value) {
  if (!value) return 'never';
  const diff = Date.now() - new Date(value).getTime();
  if (diff < 60000) return 'just now';
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/* ─── Sub-components ─────────────────────────────────────────────────────── */
function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 sticky top-0 bg-white z-10">
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function StatCard({ label, value, hint, icon: Icon, tone }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 hover:border-slate-300 transition-colors">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium text-slate-500">{label}</p>
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${tone}`}>
          <Icon className="w-4 h-4" />
        </span>
      </div>
      <p className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight tabular-nums">
        {Number(value || 0).toLocaleString()}
      </p>
      <p className="mt-1 text-xs text-slate-400">{hint}</p>
    </div>
  );
}

/* Category chip for the filter bar */
function CategoryChip({ cat, active, onClick }) {
  const Icon     = CAT_ICON[cat.name]  || Layers;
  const gradient = CAT_COLOR[cat.name] || 'from-slate-500 to-slate-700';
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      title={cat.description || cat.name}
      className={`
        inline-flex items-center gap-1.5 pl-2 pr-3 py-1.5 rounded-full text-[11px] font-bold
        border transition-all select-none
        ${active
          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
          : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40'}
      `}
    >
      <span className={`w-5 h-5 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center shrink-0`}>
        <Icon className="w-3 h-3 text-white" strokeWidth={2} />
      </span>
      {cat.name}
      <span className={`tabular-nums text-[10px] ${active ? 'opacity-80' : 'text-slate-400'}`}>
        {cat.stats?.companies ?? 0}
      </span>
      {active && <Check className="w-3 h-3 ml-0.5" />}
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Main page
══════════════════════════════════════════════════════════════════════════════ */
export default function CompaniesPage() {
  const queryClient = useQueryClient();

  /* filters */
  const [page,               setPage]               = useState(1);
  const [limit,              setLimit]              = useState(1000);
  const [search,             setSearch]             = useState('');
  const [status,             setStatus]             = useState('');
  const [country,            setCountry]            = useState('');
  const [category,           setCategory]           = useState('');   // single canonical name
  const [lastScrapingStatus, setLastScrapingStatus] = useState('');
  const [sort,               setSort]               = useState('');
  const [catExpanded,        setCatExpanded]        = useState(true);

  /* modal */
  const [formOpen,      setFormOpen]      = useState(false);
  const [editing,       setEditing]       = useState(null);
  const [form,          setForm]          = useState(EMPTY_FORM);
  const [formError,     setFormError]     = useState('');
  const [deleteTarget,  setDeleteTarget]  = useState(null);

  /* ── Data ── */
  const { data: categoriesData, isLoading: catsLoading } = useQuery({
    queryKey:  ['companies-categories'],
    queryFn:   () => categoriesApi.getAll(),
    staleTime: 60000,
  });

  const categories = useMemo(
    () => (categoriesData?.data || []).sort((a, b) => (a.order ?? 99) - (b.order ?? 99)),
    [categoriesData]
  );

  const queryKey = ['companies', { page, limit, search, status, country, category, lastScrapingStatus, sort }];

  const { data, isLoading, isFetching } = useQuery({
    queryKey,
    queryFn: () => companiesApi.getAll({ page, limit, search, status, country, category, lastScrapingStatus, sort }),
    keepPreviousData: true,
  });

  const companies = data?.data || [];
  const countries = data?.countries || [];
  const summary   = data?.summary  || {};

  /* ── Mutations ── */
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['companies'] });
    queryClient.invalidateQueries({ queryKey: ['company-stats'] });
    queryClient.invalidateQueries({ queryKey: ['companies-categories'] });
  };

  const toast = (icon, title) =>
    showSwal({ toast: true, position: 'top-end', icon, title, showConfirmButton: false, timer: 2500 });

  const saveMutation = useMutation({
    mutationFn: (payload) => (editing ? companiesApi.update(editing._id, payload) : companiesApi.create(payload)),
    onSuccess: () => { toast('success', editing ? 'Company updated' : 'Company added'); setFormOpen(false); invalidate(); },
    onError:   (err) => setFormError(err.message),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, next }) => companiesApi.setStatus(id, next),
    onSuccess:  (res) => { toast('success', res.message || 'Status updated'); invalidate(); },
    onError:    (err) => toast('error', err.message),
  });

  const scrapeMutation = useMutation({
    mutationFn: (id) => companiesApi.requestScrape(id),
    onSuccess:  (res) => { toast('success', res.message || 'Queued'); invalidate(); },
    onError:    (err) => toast('error', err.message),
  });

  const testMutation = useMutation({
    mutationFn: (id) => companiesApi.test(id),
    onSuccess: (res) => {
      const d = res.data || {};
      showSwal({
        title: 'Career page test',
        html: `<div style="text-align:left;font-size:13px;line-height:1.6">
          <p><b>Reachable:</b> ${d.reachable ? 'Yes' : 'No'}</p>
          <p><b>Effective strategy:</b> ${d.effectiveStrategy || '—'}</p>
          <p><b>JSON-LD jobs found:</b> ${d.jsonLdJobs ?? 0}</p>
          <p><b>Static jobs found:</b> ${d.htmlJobs ?? 0}</p>
          ${d.note  ? `<p style="color:#b45309">${d.note}</p>`  : ''}
          ${d.error ? `<p style="color:#b91c1c">${d.error}</p>` : ''}
        </div>`,
        icon: d.reachable ? 'success' : 'warning',
      });
    },
    onError: (err) => toast('error', err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => companiesApi.deleteById(id),
    onSuccess: () => { toast('success', 'Company deleted'); setDeleteTarget(null); invalidate(); },
    onError:   (err) => { toast('error', err.message); setDeleteTarget(null); },
  });

  /* ── Handlers ── */
  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, category: category || 'Software & IT' });
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (company) => {
    setEditing(company);
    setForm({
      companyName:      company.companyName      || '',
      companyWebsite:   company.companyWebsite   || '',
      careerPageUrl:    company.careerPageUrl    || '',
      country:          company.country          || 'Bangladesh',
      category:         company.category         || 'Software & IT',
      status:           company.status           || 'Active',
      scrapingStrategy: company.scrapingStrategy || 'auto',
    });
    setFormError('');
    setFormOpen(true);
  };

  const submitForm = (e) => { e.preventDefault(); setFormError(''); saveMutation.mutate(form); };

  const resetFilters = () => {
    setSearch(''); setStatus(''); setCountry('');
    setCategory(''); setLastScrapingStatus(''); setSort(''); setPage(1);
  };

  /* ─────────────────────────────────────────────────────────────────────── */
  return (
    <div className="space-y-5 container mx-auto text-slate-800">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Companies</h1>
            {!!summary.total && (
              <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-indigo-50 border border-indigo-100 text-[11px] font-bold text-indigo-700 tabular-nums">
                {summary.total.toLocaleString()} total
              </span>
            )}
            {category && (
              <span className="inline-flex items-center gap-1 h-6 pl-2 pr-1.5 rounded-full bg-indigo-600 text-white text-[11px] font-bold">
                {category}
                <button onClick={() => { setCategory(''); setPage(1); }} className="ml-0.5 rounded-full hover:bg-white/20 p-0.5">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">Manage the career pages the local scraper reads.</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-[13px] font-semibold text-white shadow-sm shadow-indigo-600/20 transition-colors"
        >
          <Plus className="w-4 h-4" /> Add company
        </button>
      </div>

      {/* ── Summary cards ── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Total companies"  value={summary.total}    hint="All tracked career pages"        icon={Building2}   tone="bg-indigo-50 text-indigo-600" />
        <StatCard label="Active"           value={summary.active}   hint="Included in scraping runs"       icon={Power}       tone="bg-emerald-50 text-emerald-600" />
        <StatCard label="Inactive"         value={summary.inactive} hint="Skipped by the scraper"          icon={PauseCircle} tone="bg-slate-100 text-slate-500" />
        <StatCard label="Queued"           value={summary.queued}   hint="Waiting for the next run"        icon={ListChecks}  tone="bg-amber-50 text-amber-600" />
      </div>

      {/* ── Industry Category Filter ── */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-500" />
            <h2 className="text-sm font-bold text-slate-800">Industry Category</h2>
            {catsLoading ? (
              <Loader2 className="w-3.5 h-3.5 text-slate-400 animate-spin" />
            ) : (
              <span className="text-xs text-slate-400">
                {category ? `Showing: ${category}` : `${categories.length} categories · click to filter`}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {category && (
              <button
                onClick={() => { setCategory(''); setPage(1); }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500 hover:text-rose-700 transition-colors"
              >
                <X className="w-3 h-3" /> Clear filter
              </button>
            )}
            <button
              onClick={() => setCatExpanded((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-slate-600 transition-colors"
            >
              {catExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {catExpanded && (
          <div className="p-4">
            {catsLoading ? (
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: 18 }).map((_, i) => (
                  <div key={i} className="h-8 w-32 rounded-full bg-slate-100 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {/* "All" chip */}
                <button
                  onClick={() => { setCategory(''); setPage(1); }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all ${
                    !category
                      ? 'bg-slate-800 text-white border-slate-800'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  All categories
                  <span className={`tabular-nums text-[10px] ${!category ? 'opacity-70' : 'text-slate-400'}`}>
                    {summary.total ?? 0}
                  </span>
                </button>

                {categories.map((cat) => (
                  <CategoryChip
                    key={cat.name}
                    cat={cat}
                    active={category === cat.name}
                    onClick={() => { setCategory(category === cat.name ? '' : cat.name); setPage(1); }}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Search / secondary filters ── */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, URL, country…"
            className={`${inputCls} pl-9`}
          />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={`${inputCls} w-auto`}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={country} onChange={(e) => { setCountry(e.target.value); setPage(1); }} className={`${inputCls} w-auto`}>
          <option value="">All countries</option>
          {countries.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={lastScrapingStatus} onChange={(e) => { setLastScrapingStatus(e.target.value); setPage(1); }} className={`${inputCls} w-auto`}>
          <option value="">Any last run</option>
          {['success', 'empty', 'partial', 'failed', 'never'].map((s) => (
            <option key={s} value={s}>{s === 'empty' ? 'no postings' : s}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className={`${inputCls} w-auto`}>
          <option value="">Newest first</option>
          <option value="name">Name A–Z</option>
          <option value="oldest">Oldest first</option>
          <option value="lastScraped">Last scraped</option>
        </select>
        <select value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }} className={`${inputCls} w-auto`} title="Rows per page">
          {PAGE_SIZES.map((n) => <option key={n} value={n}>{n === 1000 ? 'Show all' : `${n} per page`}</option>)}
        </select>
        <button onClick={resetFilters} className="h-9 px-3 rounded-lg text-[13px] font-semibold text-slate-500 hover:bg-slate-100 transition-colors">
          Reset
        </button>
      </div>

      {/* ── Table ── */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Category section header (when filtered) */}
        {category && (
          <div className="flex items-center gap-3 px-4 py-3 bg-indigo-50 border-b border-indigo-100">
            {(() => {
              const Icon     = CAT_ICON[category]  || Layers;
              const gradient = CAT_COLOR[category] || 'from-slate-500 to-slate-700';
              return (
                <>
                  <span className={`w-7 h-7 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center shrink-0`}>
                    <Icon className="w-3.5 h-3.5 text-white" strokeWidth={2} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-indigo-900">{category}</p>
                    <p className="text-xs text-indigo-500">{companies.length} companies in this category</p>
                  </div>
                </>
              );
            })()}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-200">
                <th className="px-4 py-3 font-bold">Company</th>
                <th className="px-4 py-3 font-bold">Career page</th>
                <th className="px-4 py-3 font-bold">Strategy</th>
                <th className="px-4 py-3 font-bold">Jobs</th>
                <th className="px-4 py-3 font-bold">Last run</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading && Array.from({ length: 6 }, (_, i) => (
                <tr key={`sk-${i}`}>
                  <td colSpan={7} className="px-4 py-3.5">
                    <div className="h-8 rounded-lg bg-slate-100 animate-pulse" />
                  </td>
                </tr>
              ))}

              {!isLoading && companies.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-14 text-center">
                  <Building2 className="w-9 h-9 text-slate-300 mx-auto mb-2.5" />
                  <p className="text-sm font-semibold text-slate-600">No companies found</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {search || status || country || lastScrapingStatus || category
                      ? 'No company matches the current filters — try resetting them.'
                      : 'Add a company and point it at a career page.'}
                  </p>
                  {(search || status || country || lastScrapingStatus || category) ? (
                    <button onClick={resetFilters} className="mt-3 h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
                      Reset filters
                    </button>
                  ) : (
                    <button onClick={openCreate} className="mt-3 inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white transition-colors">
                      <Plus className="w-3.5 h-3.5" /> Add company
                    </button>
                  )}
                </td></tr>
              )}

              {companies.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-white text-xs font-bold ${toneOf(c.companyName)}`}>
                        {initialsOf(c.companyName)}
                      </span>
                      <div className="min-w-0">
                        <Link href={`/dashboard/companies/${c._id}`} className="block font-semibold text-slate-900 hover:text-indigo-600 truncate">
                          {c.companyName}
                        </Link>
                        <p className="text-xs text-slate-400 truncate">{hostOf(c.companyWebsite) || '—'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 max-w-[220px]">
                    <a
                      href={c.careerPageUrl} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 truncate max-w-full"
                    >
                      {hostOf(c.careerPageUrl)}
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                    <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {c.country}
                      {c.category && (
                        <button
                          onClick={() => { setCategory(c.category); setPage(1); }}
                          className="ml-1 text-indigo-500 hover:text-indigo-700 font-medium hover:underline"
                        >
                          · {c.category}
                        </button>
                      )}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md border bg-slate-50 text-slate-600 border-slate-200 capitalize">
                      {c.scrapingStrategy}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-bold text-slate-900 tabular-nums">{c.totalJobs || 0}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border capitalize ${LAST_TONE[c.lastScrapingStatus] || LAST_TONE.never}`}>
                      {LAST_LABEL[c.lastScrapingStatus] || c.lastScrapingStatus || 'never'}
                    </span>
                    <p className="text-[11px] text-slate-400 mt-1">{timeAgo(c.lastScrapedAt)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${STATUS_TONE[c.status]}`}>{c.status}</span>
                    {c.scrapeRequested && (
                      <span className="ml-1.5 inline-flex items-center gap-1 text-[10px] font-bold text-amber-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> queued
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        title="Test career page"
                        onClick={() => testMutation.mutate(c._id)}
                        disabled={testMutation.isPending}
                        className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors disabled:opacity-40"
                      >
                        <FlaskConical className="w-4 h-4" />
                      </button>
                      <button
                        title="Queue for scraping"
                        onClick={() => scrapeMutation.mutate(c._id)}
                        disabled={scrapeMutation.isPending}
                        className="p-2 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors disabled:opacity-40"
                      >
                        <PlayCircle className="w-4 h-4" />
                      </button>
                      <button
                        title={c.status === 'Active' ? 'Deactivate' : 'Activate'}
                        onClick={() => statusMutation.mutate({ id: c._id, next: c.status === 'Active' ? 'Inactive' : 'Active' })}
                        className="p-2 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                      >
                        <Power className="w-4 h-4" />
                      </button>
                      <button title="Edit" onClick={() => openEdit(c)} className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button title="Delete" onClick={() => setDeleteTarget(c)} className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-4">
          <Pagination
            page={data?.page || 1}
            pages={data?.pages || 1}
            total={data?.total || 0}
            limit={limit}
            onPageChange={setPage}
          />
        </div>
      </div>

      {isFetching && !isLoading && (
        <p className="text-xs text-slate-400 flex items-center gap-1.5">
          <RefreshCw className="w-3 h-3 animate-spin" /> Refreshing…
        </p>
      )}

      {/* ── Add / Edit Modal ── */}
      {formOpen && (
        <Modal title={editing ? 'Edit company' : 'Add company'} onClose={() => setFormOpen(false)}>
          <form onSubmit={submitForm} className="space-y-4">
            {formError && (
              <div className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">{formError}</div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Company name *</label>
              <input required value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className={inputCls} placeholder="Acme Ltd." />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Company website *</label>
              <input required type="url" value={form.companyWebsite} onChange={(e) => setForm({ ...form, companyWebsite: e.target.value })} className={inputCls} placeholder="https://acme.com" />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Career page URL *</label>
              <input required type="url" value={form.careerPageUrl} onChange={(e) => setForm({ ...form, careerPageUrl: e.target.value })} className={inputCls} placeholder="https://acme.com/careers" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Country</label>
                <input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className={inputCls} placeholder="Bangladesh" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Industry Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
                  {categories.length > 0
                    ? categories.map((cat) => <option key={cat.name} value={cat.name}>{cat.name}</option>)
                    : <option value="Software & IT">Software &amp; IT</option>
                  }
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Scraping strategy</label>
                <select value={form.scrapingStrategy} onChange={(e) => setForm({ ...form, scrapingStrategy: e.target.value })} className={inputCls}>
                  {STRATEGIES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputCls}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setFormOpen(false)} className="h-9 px-4 rounded-lg border border-slate-200 text-[13px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={saveMutation.isPending} className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-[13px] font-semibold text-white transition-colors">
                {saveMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {editing ? 'Save changes' : 'Add company'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        loading={deleteMutation.isPending}
        title="Delete company?"
        description={`This removes ${deleteTarget?.companyName} and all of its jobs, configuration and scraping logs. This cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
      />
    </div>
  );
}
