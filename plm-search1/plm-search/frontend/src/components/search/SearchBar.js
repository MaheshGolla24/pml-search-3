import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect, useMemo } from 'react';
import { Search, MapPin, Palmtree, ChevronDown, Globe2, Tag } from 'lucide-react';
import { useFilterOptions } from '@/hooks/useSearch';
import { SEARCH_PREFILL_KEY, LAST_SEARCH_KEY } from '@/hooks/useSearchFilters';

const DEAL_TYPES = [
  { value: '', label: 'All Deal Types' },
  { value: 'all-inclusive', label: 'All Inclusive' },
  { value: 'beach-holidays', label: 'Beach Holidays' },
  { value: 'city-breaks', label: 'City Breaks' },
];

function SearchDropdown({ testId, icon: Icon, label, placeholder, value, options, onChange, open, onToggle, onClose }) {
  const ref = useRef(null);
  const inputRef = useRef(null);
  const [filter, setFilter] = useState('');
  const selectedLabel = useMemo(
    () => options.find(o => o.value === value)?.label || placeholder,
    [options, value, placeholder]
  );

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose]);

  // Focus the filter input when opened and clear filter when closed
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 0);
    } else {
      setFilter('');
    }
  }, [open]);

  const filteredOptions = useMemo(() => {
    if (!filter) return options;
    const q = filter.trim().toLowerCase();
    return options.filter(o => (o.label || '').toLowerCase().includes(q) || (o.value || '').toLowerCase().includes(q));
  }, [options, filter]);

  return (
    <div ref={ref} className="relative flex-1 min-w-0 w-full" data-testid={testId}>
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center px-2 py-2 hover:bg-gray-50/80 rounded-3xl transition-all cursor-pointer group text-left border-none bg-transparent"
      >
        <div className={`p-2.5 rounded-full transition-colors mr-4 shadow-sm ${open ? 'bg-[#cb2187] text-white' : 'bg-[#f6eaf2] text-[#cb2187] group-hover:bg-[#cb2187] group-hover:text-white'}`}>
          <Icon size={20} />
        </div>
        
        <div className="flex-1 min-w-0">
          <label className="text-[10px] font-bold text-[#808080] uppercase tracking-widest block mb-0.5 cursor-pointer">
            {label}
          </label>
          <div className={`w-full bg-transparent border-none p-0 text-md truncate ${value ? 'text-black font-bold' : 'text-gray-400 font-medium'}`}>
            {selectedLabel}
          </div>
        </div>

        <ChevronDown className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform duration-200 ml-2 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-[calc(100%+8px)] left-0 right-0 bg-white rounded-[24px] shadow-[0_15px_40px_rgba(30,12,26,0.12)] border border-[#ececec] py-2 z-50 max-h-[280px] overflow-y-auto">
          <div className="px-4 pb-2">
            <input
              ref={inputRef}
              data-testid={`${testId}-search`}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={`Search ${label.toLowerCase()}...`}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md outline-none"
            />
          </div>
          {filteredOptions.map(opt => (
            <button
              key={opt.value}
              type="button"
              data-testid={`${testId}-opt-${opt.value || 'all'}`}
              onClick={() => { onChange(opt.value); onClose(); }}
              className={`w-full text-left px-6 py-3 text-[15px] border-none cursor-pointer transition-colors ${
                opt.value === value
                  ? 'bg-pml-bg-brand-tint text-[#cb2187] font-bold'
                  : 'bg-transparent text-gray-700 hover:bg-gray-50 hover:text-[#cb2187]'
              }`}
            >
              {opt.label}
              {opt.count != null && <span className="ml-1 text-[12px] text-gray-400">({opt.count})</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchBar({ initialQuery = '', initialDest = '', initialDealType = '', initialCheckin = null, initialCheckout = null, compact = false }) {
  const navigate = useNavigate();
  const { options } = useFilterOptions();
  const [query, setQuery] = useState(initialQuery);
  const [dest, setDest] = useState(initialDest);
  const [dealType, setDealType] = useState(initialDealType);
  const [checkin, setCheckin] = useState(initialCheckin);
  const [checkout, setCheckout] = useState(initialCheckout);
  const [openDropdown, setOpenDropdown] = useState(null);

  // Keep internal state in sync when parent passes new initial values
  useEffect(() => setQuery(initialQuery || ''), [initialQuery]);
  useEffect(() => setDest(initialDest || ''), [initialDest]);
  useEffect(() => setDealType(initialDealType || ''), [initialDealType]);
  useEffect(() => setCheckin(initialCheckin || null), [initialCheckin]);
  useEffect(() => setCheckout(initialCheckout || null), [initialCheckout]);

  // On mount, if parent didn't provide initial values, try restoring the last persistent search
  // Do not auto-restore the last persistent search when returning to the page.
  // This prevents previously-entered search values showing in the SearchBar after navigation.
  // If you need to re-enable this behavior selectively, add a prop like `restoreLastSearch`.

  const destinationOptions = useMemo(() => {
    const base = [{ value: '', label: 'All Destinations' }];
    if (options?.destinations) {
      return [...base, ...options.destinations.map(d => ({ value: d.value, label: d.label, count: d.count }))];
    }
    return base;
  }, [options]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const prefill = {
      q: query || initialQuery || '',
      destinations: dest ? [dest] : [],
      holiday_types: dealType ? [dealType] : [],
      checkin: checkin || null,
      checkout: checkout || null,
      rating: [],
      price_min: null,
      price_max: null,
      sort: 'best',
    };
    // Save both a transient prefill (consumed by search page) and a persistent last-search
    sessionStorage.setItem(SEARCH_PREFILL_KEY, JSON.stringify(prefill));
    try { sessionStorage.setItem(LAST_SEARCH_KEY, JSON.stringify(prefill)); } catch (e) { }
    navigate('/search');
  };

  return (
    <form onSubmit={handleSubmit} data-testid={`search-bar-${compact ? 'compact' : 'hero'}`} className="w-full">
      <div className="bg-white/90 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_30px_80px_-15px_rgba(0,0,0,0.2)] border border-white p-3 transform transition-all duration-500 hover:shadow-[0_40px_100px_-15px_rgba(203,33,135,0.15)] relative overflow-visible">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#f6eaf2] rounded-full mix-blend-multiply filter blur-3xl opacity-50 pointer-events-none"></div>
        <div className="flex flex-col md:flex-row items-center justify-between relative z-10 w-full">
         

          <div className="hidden md:block w-px h-12 bg-gray-200/60 mx-3"></div>

          <SearchDropdown
            testId="search-dest"
            icon={Globe2}
            label="Where to?"
            placeholder="All Destinations"
            value={dest}
            options={destinationOptions}
            onChange={setDest}
            open={openDropdown === 'dest'}
            onToggle={() => setOpenDropdown(openDropdown === 'dest' ? null : 'dest')}
            onClose={() => setOpenDropdown(null)}
          />

          <SearchDropdown
            testId="search-dealtype"
            icon={Tag}
            label="Looking for?"
            placeholder="All Deal Types"
            value={dealType}
            options={DEAL_TYPES}
            onChange={setDealType}
            open={openDropdown === 'deal'}
            onToggle={() => setOpenDropdown(openDropdown === 'deal' ? null : 'deal')}
            onClose={() => setOpenDropdown(null)}
          />

          <div className="p-2 w-full md:w-auto mt-3 md:mt-0">
            <button 
              data-testid="search-submit"
              type="submit"
              className="w-full md:w-auto relative overflow-hidden bg-gradient-to-r from-[#cb2187] to-[#9c1866] text-white rounded-full px-10 py-4 font-bold tracking-wide transition-all flex items-center justify-center gap-3 shadow-[0_10px_30px_rgba(203,33,135,0.4)] hover:shadow-[0_15px_40px_rgba(203,33,135,0.6)] transform hover:-translate-y-0.5 active:scale-95 group"
            >
              <div className="absolute inset-0 bg-white/20 transform -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></div>
              <Search size={20} className="relative z-10" /> 
              <span className="relative z-10 text-lg">Search</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}