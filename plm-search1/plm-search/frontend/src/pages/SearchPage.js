import { useEffect, useRef, useState } from 'react';
import { useFilterOptions, useSearch } from '@/hooks/useSearch';
import { useDebounce, useInfiniteScroll } from '@/hooks/useDebounce';
import { useSearchFilters } from '@/hooks/useSearchFilters';
import FilterSidebar from '@/components/search/FilterSidebar';
import ActiveFilters from '@/components/search/ActiveFilters';
import SortSelect from '@/components/search/SortSelect';
import SearchPageBar from '@/components/search/SearchPageBar';
import MobileFilterPanel from '@/components/search/MobileFilterPanel';
import HotelResultsList from '@/components/search/HotelResultsList';
import MobileSearchBar from "@/components/search/MobileSearchBar";


function ResultsHeader({ total, loading, sortValue, onSortChange }) {
  return (
 
    <div className="hidden lg:flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 sm:px-4 py-2">

      <h2 className="text-[16px] sm:text-[18px] font-semibold text-gray-800">
        {loading ? 'Searching...' : `${total} Deal${total !== 1 ? 's' : ''} Found`}
      </h2>

      <div className="flex items-center gap-2">
        <span className="text-[13px] text-gray-500">Sort by:</span>
        <SortSelect value={sortValue} onChange={onSortChange} />
      </div>

    </div>
  );
}

export default function SearchPage() {
  const { filters, updateFilters, clearAll, removeFilter } = useSearchFilters();
  const debouncedFilters = useDebounce(filters, 300);
  const { options } = useFilterOptions();
  const { hotels, total, loading, loadingMore, hasMore, loadMore } = useSearch(debouncedFilters);
  const sentinelRef = useInfiniteScroll(loadMore, hasMore && !loadingMore);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY >= 80) {
        window.dispatchEvent(new Event('closeNavbar'));
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSortChange = (v) => updateFilters({ ...filters, sort: v });

  const resultsRef = useRef(null);
  const scrollToResults = () => {
    resultsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  // When filters are populated (for example from SEARCH_PREFILL_KEY handled
  // inside `useSearchFilters`), scroll to the results section once.
  const _scrolledToResults = useRef(false);
  useEffect(() => {
    if (_scrolledToResults.current) return;
    const hasQueryFilters = Boolean(
      (filters.q && filters.q.length) ||
      (filters.destinations && filters.destinations.length) ||
      (filters.holiday_types && filters.holiday_types.length)
    );
    if (hasQueryFilters) {
      // small timeout to allow results to render before scrolling
      setTimeout(() => scrollToResults(), 250);
      _scrolledToResults.current = true;
    }
  }, [filters]);

  // Keep filter state reflected in the URL query string for shareability.
  useEffect(() => {
    try {
      const params = new URLSearchParams();
      if (filters.q) params.set('q', filters.q);
      if (filters.destinations && filters.destinations.length) params.set('dest', filters.destinations[0]);
      if (filters.holiday_types && filters.holiday_types.length) params.set('type', filters.holiday_types[0]);
      if (filters.sort) params.set('sort', filters.sort);
      const qs = params.toString();
      const newUrl = qs ? `/search?${qs}` : '/search';
      window.history.replaceState({}, '', newUrl);
    } catch (e) {
      // ignore
    }
  }, [filters.q, filters.destinations, filters.holiday_types, filters.sort]);



  return (
    <div data-testid="search-page" className="min-h-screen bg-pml-bg-base font-['Montserrat'] search-page--compact-bar">
      {/* <BreadcrumbBar /> */}

      <section className="sticky top-0 z-40 w-full bg-[#e8b5d3] backdrop-blur-md border-b border-[#d5d5d5]">
        <div className="w-full max-w-[1440px] mx-auto px-[16px] sm:px-[24px] md:px-[32px] lg:px-[40px] py-[10px] md:py-[14px]">
          <div className="w-full max-w-[1280px] mx-auto">

            <div className="block lg:hidden">
              <MobileSearchBar filters={filters} />
            </div>
            <div className="hidden lg:block">
              <SearchPageBar
                initialQuery={filters.q}
                initialDest={filters.destinations?.[0] || ''}
                initialDealType={filters.holiday_types?.[0] || ''}
                initialCheckin={filters.checkin}
                initialCheckout={filters.checkout}
                onApply={updateFilters}
              />
            </div>

          </div>
        </div>
      </section>

      <div className="w-full max-w-[1440px] mx-auto px-[16px] sm:px-[24px] md:px-[32px] lg:px-[40px]  md:py-[18px]">
        <div className="w-full max-w-[1280px] mx-auto">
          <div className="flex gap-4 xl:gap-6 items-start xl:items-stretch min-h-0 ">
            <div className="hidden xl:block w-[290px]  flex-shrink-0 h-[calc(100vh-130px)] overflow-y-auto pr-1 scrollbar-hide lg:sticky lg:top-[110px] lg:z-[15]">
              <FilterSidebar options={options} filters={filters} onFilterChange={updateFilters} onClearAll={clearAll} scrollToResults={scrollToResults} />
            </div>

            <div className="flex-1 min-w-0 ">

              <div className="sticky top-[84px] sm:top-[60px] lg:top-[97px] z-[30] lg:z-[10] bg-pml-bg-base py-2 px-0 lg:px-4">
                <ResultsHeader total={total} loading={loading} sortValue={filters.sort} onSortChange={handleSortChange} />

                {/* Mobile Filter Toggle & Clear All */}
                <div className="block lg:hidden " >
                  <MobileFilterPanel
                    options={options}
                    filters={filters}
                    total={total}
                    onFilterChange={updateFilters}
                    onClearAll={clearAll}
                    onRemove={removeFilter}
                  />
                </div>

                {/* Active Filters Row (desktop only; mobile shows chips inline) */}
                <div className="hidden lg:block mb-4 px-3 sm:px-4 lg:px-0">
                  <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide whitespace-nowrap -mx-3 sm:-mx-4 lg:mx-0 px-3 sm:px-4 lg:px-0">
                    <ActiveFilters filters={filters} options={options} onRemove={removeFilter} onClearAll={clearAll} />
                  </div>
                </div>
              </div>

              <div ref={resultsRef}>
                <HotelResultsList
                  hotels={hotels}
                  total={total}
                  loading={loading}
                  loadingMore={loadingMore}
                  hasMore={hasMore}
                  sentinelRef={sentinelRef}
                  onClearAll={clearAll}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

  );
}
