import React, { useEffect, useMemo, useState, useRef } from 'react';
import { useFilterOptions } from '@/hooks/useSearch';
import { SEARCH_PREFILL_KEY, LAST_SEARCH_KEY } from '@/hooks/useSearchFilters';
import { Search, Globe2, Tag, ChevronDown } from 'lucide-react';

// Assuming DEAL_TYPES is defined here or imported
const DEAL_TYPES = [
  { value: '', label: 'All Deal Types' },
  { value: 'all-inclusive', label: 'All Inclusive' },
  { value: 'beach-holidays', label: 'Beach Holidays' },
  { value: 'city-breaks', label: 'City Breaks' },
];

export default function SearchPageBar({ 
  initialQuery = '', 
  initialDest = '', 
  initialDealType = '',
  onApply = null,
}) {
  const { options } = useFilterOptions();

  const [query, setQuery] = useState(initialQuery);
  const [dest, setDest] = useState(initialDest);
  const [dealType, setDealType] = useState(initialDealType);
  const [openDropdown, setOpenDropdown] = useState(null); // ← Added

  // Sync props to state when they change
  useEffect(() => setQuery(initialQuery || ''), [initialQuery]);
  useEffect(() => setDest(initialDest || ''), [initialDest]);
  useEffect(() => setDealType(initialDealType || ''), [initialDealType]);

  const destinationOptions = useMemo(() => {
    const base = [{ value: '', label: 'All Destinations' }];
    if (options?.destinations?.length) {
      return [...base, ...options.destinations.map(d => ({
        value: d.value || d,
        label: d.label || d
      }))];
    }
    return base;
  }, [options]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const newFilters = {
      q: query?.trim() || '',
      destinations: dest ? [dest] : [],
      holiday_types: dealType ? [dealType] : [],
      checkin: null,
      checkout: null,
      rating: [],
      price_min: null,
      price_max: null,
      sort: 'best',
    };
    if (typeof onApply === 'function') {
      onApply(newFilters);
    } else {
      // fallback: save prefill and navigate to /search to let page pick it up
      try {
        sessionStorage.setItem(SEARCH_PREFILL_KEY, JSON.stringify(newFilters));
        try { sessionStorage.setItem(LAST_SEARCH_KEY, JSON.stringify(newFilters)); } catch (err) {}
      } catch (e) {}
      window.location.href = '/search';
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="bg-white/90 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_30px_80px_-15px_rgba(0,0,0,0.2)] border border-white p-2 transform transition-all duration-500 hover:shadow-[0_40px_100px_-15px_rgba(203,33,135,0.15)] relative overflow-visible">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#f6eaf2] rounded-full mix-blend-multiply filter blur-3xl opacity-50 pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row items-center justify-between relative z-10 w-full gap-3">

          <div className="hidden md:block w-px h-12 bg-gray-200/60 mx-2"></div>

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

          <div className="w-full md:w-auto mt-2 md:mt-0">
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

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 0);
    else setFilter('');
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