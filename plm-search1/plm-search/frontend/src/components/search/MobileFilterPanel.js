import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { SlidersHorizontal, X, ListFilter, AlignRight, ArrowDown } from 'lucide-react';
import FilterSidebar from '@/components/search/FilterSidebar';
import SortSelect from '@/components/search/SortSelect';
import ActiveFilters from '@/components/search/ActiveFilters';

export default function MobileFilterPanel({ options, filters, total, onFilterChange, onClearAll, onRemove }) {
  const [open, setOpen] = useState(false);
  const activeCount =
    (filters.destinations?.length || 0) +
    (filters.holiday_types?.length || 0) +
    (filters.rating?.length || 0) +
    ((filters.price_min != null || filters.price_max != null) ? 1 : 0);
  const [activeTab, setActiveTab] = useState("price");
  const [showSortPopover, setShowSortPopover] = useState(false);
  const popoverRef = useRef(null);
  const listBtnRef = useRef(null);

  useEffect(() => {
    if (!showSortPopover) return;
    const handler = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target) && !listBtnRef.current?.contains(e.target)) {
        setShowSortPopover(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showSortPopover]);
  return (
    <>
      <div className="lg:hidden flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            data-testid="mobile-filter-toggle"
            onClick={() => setOpen(true)}
            className="flex items-center justify-center w-10 h-10 text-gray-700  cursor-pointer hover:bg-gray-50"
          >
            <SlidersHorizontal size={18} />

          </button>

          <div className="flex-1 min-w-0">
            <div className="overflow-x-auto scrollbar-hide">
              <ActiveFilters filters={filters} options={options} onRemove={onRemove} onClearAll={onClearAll} />
            </div>
          </div>

          <div className="relative">
            <button
              ref={listBtnRef}
              data-testid="mobile-list-filter"
              onClick={() => { setShowSortPopover(prev => !prev); setActiveTab('sort'); setOpen(false); }}
              className="flex items-center justify-center w-10 h-10 text-gray-700  cursor-pointer hover:bg-gray-50 relative"
            >
              <ArrowDown size={18} />
              <AlignRight size={18} />
            </button>

            {showSortPopover && (
              <div ref={popoverRef} className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border z-50 py-2">
                {[
                  { value: 'best', label: 'Best Deals' },
                  { value: 'price_asc', label: 'Price: Low to High' },
                  { value: 'price_desc', label: 'Price: High to Low' },
                  { value: 'rating_desc', label: 'Rating: High to Low' },
                  { value: 'newest', label: 'Newest First' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => { onFilterChange({ ...filters, sort: opt.value }); setShowSortPopover(false); }}
                    className={`w-full text-left px-3 py-2 text-sm ${((filters.sort || 'best') === opt.value) ? 'text-[#CB2187] font-semibold bg-pink-50' : 'text-gray-700 hover:bg-gray-50'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {open && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[100] flex flex-col justify-end lg:hidden">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-300" onClick={() => setOpen(false)} />
          <div className="relative bg-white rounded-t-[2rem] shadow-2xl h-[85vh] flex flex-col animate-in slide-in-from-bottom-full duration-300 w-full z-[60]" onClick={(e) => e.stopPropagation()}>
            {/* DRAG HANDLE */}
            <div className="w-full flex justify-center pt-3 pb-1" onClick={() => setOpen(false)}>
              <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
            </div>
            <div className="flex items-center justify-between px-6 pb-4 pt-2 border-b border-gray-100">
              <span className="font-bold text-xl tracking-tight text-gray-900">Filters</span>
              <button data-testid="close-mobile-filters" onClick={() => setOpen(false)} className="p-2 -mr-2 bg-gray-50 rounded-full text-gray-500 cursor-pointer border-none">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-1 min-h-0">

              {/* LEFT SIDE MENU */}
              <div className="w-[110px] bg-[#f5f5f5] border-r">
                {[
                  { key: "price", label: "Price" },
                  { key: "rating", label: "Rating" },
                  { key: "destinations", label: "Destinations" },
                  { key: "holiday_types", label: "Holiday Types" }
                ].map(tab => (
                  <div
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`p-3 text-[13px] cursor-pointer ${activeTab === tab.key
                      ? "bg-white border-l-4 border-[#CB2187] font-semibold"
                      : "text-[#666]"
                      }`}
                  >
                    {tab.label}
                  </div>
                ))}
              </div>

              {/* RIGHT SIDE CONTENT */}
              <div className="flex-1 overflow-y-auto p-3">

                {activeTab === "sort" && (
                  <div className="flex flex-col gap-2 pt-1">
                    <h3 className="text-sm font-bold text-gray-900 mb-2 uppercase tracking-wider px-1">Sort Results By</h3>
                    {[
                      { value: 'best', label: 'Best Deals' },
                      { value: 'price_asc', label: 'Price: Low to High' },
                      { value: 'price_desc', label: 'Price: High to Low' },
                      { value: 'rating_desc', label: 'Rating: High to Low' },
                      { value: 'newest', label: 'Newest First' },
                    ].map(opt => (
                      <div
                        key={opt.value}
                        onClick={() => onFilterChange({ ...filters, sort: opt.value })}
                        className={`p-3 rounded-xl border-2 flex items-center justify-between cursor-pointer transition-all ${(filters.sort || 'best') === opt.value
                            ? 'border-[#CB2187] bg-pink-50/50 text-[#CB2187] font-semibold'
                            : 'border-transparent bg-gray-50 text-gray-700 hover:border-gray-200'
                          }`}
                      >
                        {opt.label}
                        {(filters.sort || 'best') === opt.value && (
                          <div className="w-2.5 h-2.5 rounded-full bg-[#CB2187]" />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "price" && (
                  <FilterSidebar
                    options={options}
                    filters={filters}
                    onFilterChange={onFilterChange}
                    onClearAll={onClearAll}
                    showHeader={false}
                    mobile
                  />
                )}

                {activeTab === "rating" && (
                  <FilterSidebar
                    options={{ ...options, destinations: [], holiday_types: [] }}
                    filters={filters}
                    onFilterChange={onFilterChange}
                    onClearAll={onClearAll}
                    showHeader={false}
                    mobile
                  />
                )}

                {activeTab === "destinations" && (
                  <FilterSidebar
                    options={{ ...options, ratings: [], holiday_types: [] }}
                    filters={filters}
                    onFilterChange={onFilterChange}
                    onClearAll={onClearAll}
                    showHeader={false}
                    mobile
                  />
                )}

                {activeTab === "holiday_types" && (
                  <FilterSidebar
                    options={{ ...options, ratings: [], destinations: [] }}
                    filters={filters}
                    onFilterChange={onFilterChange}
                    onClearAll={onClearAll}
                    showHeader={false}
                    mobile
                  />
                )}

              </div>
            </div>
            <div className="sticky bottom-0 bg-white border-t p-4 z-20 safe-area-bottom">
              <button
                data-testid="apply-mobile-filters"
                onClick={() => setOpen(false)}
                className="w-full text-white font-semibold py-3.5 rounded-xl cursor-pointer border-none shadow-[0_4px_14px_0_rgba(203,33,135,0.39)] hover:shadow-[0_6px_20px_rgba(203,33,135,0.23)] active:scale-[0.98] transition-all"
                style={{ background: 'linear-gradient(135deg, #CB2187 0%, #ECAED3 100%)' }}
              >
                Show {total} results
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
