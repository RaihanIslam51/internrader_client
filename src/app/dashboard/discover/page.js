'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Radar, Search, Play, Loader2, SlidersHorizontal, Terminal,
  Sparkles, Building2, CheckCircle2, XCircle, AlertTriangle, Zap,
  MinusCircle, Layers, Check, ChevronDown, ChevronUp, X,
  Landmark, Smartphone, Wifi, ShoppingBag, Pill, Scissors,
  Megaphone, Store, Truck, Heart, HardHat, Home, Newspaper,
  GraduationCap, UtensilsCrossed, Briefcase, Zap as ZapIcon,
  Code2, BarChart3
} from 'lucide-react';
import Link from 'next/link';
import { companiesApi } from '../../../lib/api/companies';
import { categoriesApi } from '../../../lib/api/categories';
import { useEngineRun } from '../../../hooks/useEngineRun';

/* ─── Category icon map ─────────────────────────────────────────────────── */
const CATEGORY_ICONS = {
  'Software & IT':                        Code2,
  'Banking & Financial Services':         Landmark,
  'Fintech & Mobile Financial Services':  Smartphone,
  'Telecommunications & Networking':      Wifi,
  'FMCG & Consumer Goods':               ShoppingBag,
  'Pharmaceuticals & Healthcare Products': Pill,
  'Garments & Textile':                   Scissors,
  'Digital Marketing & Advertising':      Megaphone,
  'E-commerce & Online Marketplace':      Store,
  'Logistics & Supply Chain':             Truck,
  'NGO & Development Organizations':      Heart,
  'Engineering & Construction':           HardHat,
  'Real Estate & Property Development':   Home,
  'Media & Journalism':                   Newspaper,
  'Education & EdTech':                   GraduationCap,
  'Hospitality & Tourism':                UtensilsCrossed,
  'Consulting & Professional Services':   Briefcase,
  'Energy, Power & Industrial Manufacturing': ZapIcon,
};

const CATEGORY_COLORS = {
  'Software & IT':                        'from-violet-500 to-indigo-600',
  'Banking & Financial Services':         'from-blue-500 to-blue-700',
  'Fintech & Mobile Financial Services':  'from-cyan-500 to-blue-600',
  'Telecommunications & Networking':      'from-sky-500 to-cyan-600',
  'FMCG & Consumer Goods':               'from-orange-500 to-amber-600',
  'Pharmaceuticals & Healthcare Products': 'from-emerald-500 to-green-700',
  'Garments & Textile':                   'from-pink-500 to-rose-600',
  'Digital Marketing & Advertising':      'from-fuchsia-500 to-purple-600',
  'E-commerce & Online Marketplace':      'from-amber-500 to-orange-600',
  'Logistics & Supply Chain':             'from-teal-500 to-emerald-600',
  'NGO & Development Organizations':      'from-red-500 to-rose-600',
  'Engineering & Construction':           'from-yellow-600 to-amber-700',
  'Real Estate & Property Development':   'from-lime-600 to-green-700',
  'Media & Journalism':                   'from-slate-600 to-slate-800',
  'Education & EdTech':                   'from-indigo-500 to-violet-600',
  'Hospitality & Tourism':                'from-rose-400 to-pink-600',
  'Consulting & Professional Services':   'from-blue-600 to-indigo-700',
  'Energy, Power & Industrial Manufacturing': 'from-amber-600 to-red-600',
};

/* ─── Log level colours ─────────────────────────────────────────────────── */
const LEVEL_STYLE = {
  info:    'text-slate-300',
  success: 'text-emerald-400',
  warn:    'text-amber-400',
  error:   'text-rose-400',
  plain:   'text-slate-200',
};

const SCOPES = [
  { value: 'all',       label: 'All active'  },
  { value: 'selected',  label: 'Selected'    },
  { value: 'requested', label: 'Requested'   },
];

/* ─── Small helpers ─────────────────────────────────────────────────────── */
function StatusPill({ status }) {
  if (!status) return null;
  const running = status === 'running';
  const tone = running
    ? 'bg-sky-50 text-sky-700 border-sky-200'
    : status === 'completed'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : 'bg-rose-50 text-rose-700 border-rose-200';
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full border capitalize ${tone}`}>
      {running && <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />}
      {status}
    </span>
  );
}

/* ─── Category card ─────────────────────────────────────────────────────── */
function CategoryCard({ cat, on, running, onClick }) {
  const Icon = CATEGORY_ICONS[cat.name] || Layers;
  const gradient = CATEGORY_COLORS[cat.name] || 'from-slate-500 to-slate-700';
  const count = cat.stats?.companies ?? 0;

  return (
    <button
      id={`discover-category-${cat.slug || cat.name}`}
      onClick={onClick}
      disabled={running}
      aria-pressed={on}
      title={cat.description || cat.name}
      className={`
        relative group flex flex-col items-start gap-2 p-3 rounded-xl border text-left
        transition-all duration-150 disabled:opacity-60 select-none
        ${on
          ? 'border-indigo-500 bg-indigo-50 shadow-md shadow-indigo-100 ring-1 ring-indigo-400/40'
          : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/30 hover:shadow-sm'}
      `}
    >
      {/* Icon badge */}
      <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center shadow-sm shrink-0`}>
        <Icon className="w-4 h-4 text-white" strokeWidth={1.8} />
      </div>

      {/* Name + count */}
      <div className="min-w-0 w-full">
        <p className={`text-[11px] font-bold leading-tight truncate ${on ? 'text-indigo-700' : 'text-slate-700'}`}>
          {cat.name}
        </p>
        <p className={`text-[10px] tabular-nums mt-0.5 ${on ? 'text-indigo-500' : 'text-slate-400'}`}>
          {count} {count === 1 ? 'company' : 'companies'}
        </p>
      </div>

      {/* Check tick */}
      {on && (
        <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-indigo-600 flex items-center justify-center">
          <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Main page
══════════════════════════════════════════════════════════════════════════════ */
export default function DiscoverPage() {
  const [scope,            setScope]            = useState('all');
  const [search,           setSearch]           = useState('');
  const [max,              setMax]              = useState(0);
  const [honorRobots,      setHonorRobots]      = useState(true);
  const [showFilters,      setShowFilters]      = useState(false);
  const [selected,         setSelected]         = useState(() => new Set());
  const [activeCategories, setActiveCategories] = useState(() => new Set());
  const [notice,           setNotice]           = useState('');
  const [catExpanded,      setCatExpanded]      = useState(true);

  const { running, run, logs, error, start } = useEngineRun();

  /* ── Data fetching ── */
  const { data: companiesData, isLoading } = useQuery({
    queryKey:  ['discover-companies'],
    queryFn:   () => companiesApi.getAll({ limit: 1000, sort: 'name' }),
    staleTime: 15000,
  });

  const { data: categoriesData, isLoading: catsLoading } = useQuery({
    queryKey:  ['discover-categories'],
    queryFn:   () => categoriesApi.getAll(),
    staleTime: 30000,
  });

  /* ── Derived data ── */
  // ALL categories from config (not filtered by count) so we always show them
  const categories = useMemo(
    () => (categoriesData?.data || []).sort((a, b) => (a.order ?? 99) - (b.order ?? 99)),
    [categoriesData]
  );

  const canonicalOf = useMemo(() => {
    const map = new Map();
    (categoriesData?.data || []).forEach((c) => {
      map.set(c.name.toLowerCase(), c.name);
      (c.aliases || []).forEach((a) => map.set(a.toLowerCase(), c.name));
    });
    return (value) => map.get(String(value || '').trim().toLowerCase()) || String(value || '').trim();
  }, [categoriesData]);

  const companies = useMemo(() => companiesData?.data || [], [companiesData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return companies.filter((c) => {
      if (activeCategories.size && !activeCategories.has(canonicalOf(c.category))) return false;
      if (!q) return true;
      return (
        (c.companyName    || '').toLowerCase().includes(q) ||
        (c.careerPageUrl  || '').toLowerCase().includes(q)
      );
    });
  }, [companies, search, activeCategories, canonicalOf]);

  const scanCount = useMemo(() => {
    let count;
    if (scope === 'selected') {
      count = selected.size;
    } else if (scope === 'requested') {
      count = companies.filter(
        (c) => c.scrapeRequested && (!activeCategories.size || activeCategories.has(canonicalOf(c.category)))
      ).length;
    } else if (activeCategories.size) {
      count = categories
        .filter((c) => activeCategories.has(c.name))
        .reduce((sum, c) => sum + (c.stats?.active || 0), 0);
    } else {
      count = companiesData?.summary?.active ?? companies.length;
    }
    const limit = Number(max) || 0;
    return limit > 0 ? Math.min(count, limit) : count;
  }, [scope, selected, companies, categories, activeCategories, canonicalOf, companiesData, max]);

  const logBoxRef = useRef(null);
  useEffect(() => {
    if (logBoxRef.current) logBoxRef.current.scrollTop = logBoxRef.current.scrollHeight;
  }, [logs]);

  /* ── Handlers ── */
  const toggle = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });

  const toggleCategory = (name) =>
    setActiveCategories((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name); else next.add(name);
      return next;
    });

  const selectAllFiltered = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      filtered.forEach((c) => next.add(c._id));
      return next;
    });

  const handleStart = () => {
    setNotice('');
    if (running) return;
    if (scope === 'selected' && selected.size === 0) {
      setNotice('Select at least one company to scan.');
      return;
    }
    start({
      onlyRequested: scope === 'requested',
      companyIds:    scope === 'selected' ? Array.from(selected) : [],
      categories:    scope === 'selected' ? [] : Array.from(activeCategories),
      max:           Number(max) || 0,
      honorRobots,
    });
  };

  const totals          = run?.totals;
  const runCategories   = run?.options?.categories || [];
  const categoryLabel   = activeCategories.size
    ? activeCategories.size === 1
      ? Array.from(activeCategories)[0]
      : `${activeCategories.size} categories`
    : 'all categories';

  /* ─────────────────────────────────────────────────────────────────────── */
  return (
    <div className="space-y-4 container mx-auto text-slate-800">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Radar className="w-6 h-6 text-indigo-600" /> Discovery Engine
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Run the career-page scraping engine. Select industry categories, set scope, and press <strong>Start engine</strong>.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusPill status={run?.status} />
        </div>
      </div>

      {/* ── Control bar ────────────────────────────────────────────────── */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
        {/* Search + max + start */}
        <div className="flex flex-col lg:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Search companies, e.g. "BRAC Bank" or "Dhaka"'
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center h-10 rounded-xl border border-slate-200 bg-white px-3 gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <input
                type="number"
                min={0}
                value={max}
                onChange={(e) => setMax(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-14 text-sm font-semibold text-slate-800 focus:outline-none tabular-nums"
                aria-label="Max companies"
              />
              <span className="text-xs text-slate-400">max</span>
            </div>

            <button
              id="discover-start-engine"
              onClick={handleStart}
              disabled={running}
              className={`inline-flex items-center gap-2 h-10 px-5 rounded-xl text-sm font-bold text-white transition-colors ${
                running ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              {running ? 'Scanning…' : 'Start engine'}
            </button>
          </div>
        </div>

        {/* Scope chips */}
        <div className="flex flex-wrap items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="text-xs font-semibold text-slate-400 mr-1">Scope</span>
          {SCOPES.map((s) => (
            <button
              key={s.value}
              onClick={() => setScope(s.value)}
              className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                scope === s.value
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
              }`}
            >
              {s.label}
              {s.value === 'selected' && selected.size > 0 && (
                <span className="ml-1.5 opacity-80">{selected.size}</span>
              )}
            </button>
          ))}

          {/* Active category badges */}
          {activeCategories.size > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {Array.from(activeCategories).slice(0, 3).map((name) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 bg-indigo-100 text-indigo-700 rounded-full text-[10px] font-bold"
                >
                  {name.length > 20 ? name.slice(0, 18) + '…' : name}
                  <button
                    onClick={() => toggleCategory(name)}
                    className="w-3.5 h-3.5 rounded-full hover:bg-indigo-200 flex items-center justify-center"
                  >
                    <X className="w-2 h-2" />
                  </button>
                </span>
              ))}
              {activeCategories.size > 3 && (
                <span className="text-[10px] font-bold text-indigo-600">
                  +{activeCategories.size - 3} more
                </span>
              )}
            </div>
          )}

          <span className="text-xs text-slate-400 tabular-nums ml-auto">
            {scope === 'selected'
              ? `${scanCount} selected compan${scanCount === 1 ? 'y' : 'ies'} will be scanned`
              : `≈ ${scanCount} compan${scanCount === 1 ? 'y' : 'ies'} · ${categoryLabel}`}
          </span>

          <button
            onClick={() => setShowFilters((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>
        </div>

        {showFilters && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-sm">
            <label className="inline-flex items-center gap-2 text-slate-600">
              <input
                type="checkbox"
                checked={honorRobots}
                onChange={(e) => setHonorRobots(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Honour robots.txt
            </label>
            <span className="text-xs text-slate-400">
              Politeness delay, retries and concurrency are configured on the server.
            </span>
          </div>
        )}

        {(notice || error) && (
          <p className="text-xs font-semibold text-rose-600 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" /> {notice || error}
          </p>
        )}
      </div>

      {/* ── Industry Categories ─────────────────────────────────────────── */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {/* Header row */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-500" />
            <h2 className="text-sm font-bold text-slate-800">Industry Categories</h2>
            {catsLoading ? (
              <Loader2 className="w-3.5 h-3.5 text-slate-400 animate-spin" />
            ) : (
              <span className="text-xs text-slate-400">
                {categories.length} categories
                {activeCategories.size > 0
                  ? ` · ${activeCategories.size} selected`
                  : ' · none selected = all scraped'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {activeCategories.size > 0 && (
              <button
                onClick={() => setActiveCategories(new Set())}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors"
              >
                <X className="w-3 h-3" /> Clear all
              </button>
            )}
            <button
              onClick={() => setActiveCategories(new Set(categories.map((c) => c.name)))}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              Select all
            </button>
            <button
              onClick={() => setCatExpanded((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-slate-600 transition-colors"
            >
              {catExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Category grid */}
        {catExpanded && (
          <div className="p-4">
            {catsLoading ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-9 gap-2">
                {Array.from({ length: 18 }).map((_, i) => (
                  <div key={i} className="h-[88px] rounded-xl bg-slate-100 animate-pulse" />
                ))}
              </div>
            ) : categories.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">No categories found.</p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-9 gap-2">
                {categories.map((cat) => (
                  <CategoryCard
                    key={cat.name}
                    cat={cat}
                    on={activeCategories.has(cat.name)}
                    running={running}
                    onClick={() => toggleCategory(cat.name)}
                  />
                ))}
              </div>
            )}

            {/* Legend */}
            <p className="mt-3 text-[11px] text-slate-400 text-right">
              Click a category to filter scraping scope. Multiple selections are supported.
            </p>
          </div>
        )}
      </div>

      {/* ── Run result stats ────────────────────────────────────────────── */}
      {totals && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Companies',  value: totals.companies,   icon: Building2,    tone: '' },
            { label: 'Jobs found', value: totals.jobsFound,   icon: BarChart3,    tone: '' },
            { label: 'New jobs',   value: totals.newJobs,     icon: CheckCircle2, tone: 'text-emerald-600' },
            { label: 'Updated',    value: totals.updatedJobs, icon: Sparkles,     tone: '' },
          ].map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex items-center gap-3">
              <Icon className="w-5 h-5 text-slate-300 shrink-0" />
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{label}</p>
                <p className={`text-xl font-bold tabular-nums ${tone || 'text-slate-900'}`}>{value ?? 0}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Body: companies + live logs ─────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

        {/* Companies list */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-slate-400" />
              <h2 className="text-sm font-bold text-slate-800">Companies</h2>
              <span className="text-xs text-slate-400">({filtered.length})</span>
            </div>
            {scope === 'selected' && (
              <div className="flex items-center gap-2 text-xs font-semibold">
                <button onClick={selectAllFiltered} className="text-indigo-600 hover:text-indigo-700">Select all</button>
                <span className="text-slate-200">|</span>
                <button onClick={() => setSelected(new Set())} className="text-slate-500 hover:text-slate-700">Clear</button>
              </div>
            )}
          </div>

          <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-50">
            {isLoading && (
              <div className="px-4 py-10 text-center text-slate-400 text-sm">Loading companies…</div>
            )}
            {!isLoading && filtered.length === 0 && (
              <div className="px-4 py-10 text-center text-slate-400 text-sm">No companies match your filters.</div>
            )}
            {filtered.map((c) => {
              const isSelected = selected.has(c._id);
              return (
                <div
                  key={c._id}
                  className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
                    scope === 'selected' ? 'cursor-pointer hover:bg-slate-50' : ''
                  }`}
                  onClick={scope === 'selected' ? () => toggle(c._id) : undefined}
                >
                  {scope === 'selected' && (
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggle(c._id)}
                      onClick={(e) => e.stopPropagation()}
                      className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/dashboard/companies/${c._id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-sm font-semibold text-slate-800 hover:text-indigo-600 truncate block"
                    >
                      {c.companyName}
                    </Link>
                    <p className="text-xs text-slate-400 truncate">
                      <span className="text-slate-500 font-medium">{canonicalOf(c.category)}</span>
                      {' · '}
                      {c.careerPageUrl}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize shrink-0 ${
                      c.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}
                  >
                    {c.scrapingStrategy || 'auto'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live logs */}
        <div className="bg-slate-900 rounded-2xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
            <div className="flex items-center gap-2 min-w-0">
              <Terminal className="w-4 h-4 text-slate-400 shrink-0" />
              <h2 className="text-sm font-bold text-slate-100">Live logs</h2>
              {runCategories.length > 0 && (
                <span className="text-[11px] text-slate-400 truncate max-w-[200px]" title={runCategories.join(', ')}>
                  · {runCategories.join(', ')}
                </span>
              )}
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-300 shrink-0">
              <span className={`w-2 h-2 rounded-full ${running ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
              {running ? 'Running' : run ? 'Idle' : 'Ready'}
            </span>
          </div>

          <div
            ref={logBoxRef}
            className="flex-1 min-h-[360px] max-h-[420px] overflow-y-auto px-4 py-3 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap"
          >
            {logs.length === 0 && (
              <p className="text-slate-500">
                {running
                  ? 'Starting the engine…'
                  : 'Idle. Pick a category and scope, then press "Start engine". Logs stream here in real time.'}
              </p>
            )}
            {logs.map((line, i) => (
              <div key={i} className={LEVEL_STYLE[line.level] || 'text-slate-200'}>
                {line.message}
              </div>
            ))}
          </div>

          {run?.results?.length > 0 && (
            <div className="border-t border-slate-800 px-4 py-2 text-[11px] text-slate-400 flex items-center gap-4">
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" /> {run.totals?.success || 0}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-400">
                <MinusCircle className="w-3.5 h-3.5" /> {run.totals?.empty || 0}
              </span>
              <span className="inline-flex items-center gap-1 text-amber-400">
                <AlertTriangle className="w-3.5 h-3.5" /> {run.totals?.partial || 0}
              </span>
              <span className="inline-flex items-center gap-1 text-rose-400">
                <XCircle className="w-3.5 h-3.5" /> {run.totals?.failed || 0}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
