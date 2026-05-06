import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Plane, Building2, Ship, Umbrella } from 'lucide-react';
import axios from 'axios';
import SearchBar from '@/components/search/SearchBar';
import DealCard from '@/components/search/DealCard';
import { SEARCH_PREFILL_KEY, LAST_SEARCH_KEY } from '@/hooks/useSearchFilters';
import { ShieldCheck } from 'lucide-react';
import MultiCentreSection from '@/components/search/multicenter';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const FEATURES = [
  { id: 'f1', title: 'Exclusive rates', desc: 'on luxury hotels and travel extras' },
  { id: 'f2', title: 'Free added extras', desc: 'included with many of our deals' },
  { id: 'f3', title: 'Up to 70% off', desc: 'flash sale deals on standard rates' },
  { id: 'f4', title: 'Flexible booking', desc: 'options for that perfect trip' },
  { id: 'f5', title: 'Available 24/7', desc: 'customer service team for you' },
];


export default function HomePage() {
  const [activeTab, setActiveTab] = useState('packages');

  const tabs = [
    { id: 'packages', label: 'Package Holidays', icon: Umbrella },
    { id: 'flights', label: 'Multi-Center', icon: Plane },
    { id: 'cruises', label: 'Cruises', icon: Ship },
  ];

  const [trending, setTrending] = useState([]);
  const fetched = useRef(false);
  const [lastSearch, setLastSearch] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    axios.post(`${API}/search`, { sort: 'best', page_size: 8, page: 1 })
      .then(res => setTrending(res.data.hotels))
      .catch(() => { });
  }, []);

  // Read last persistent search from sessionStorage so homepage can prefill
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(LAST_SEARCH_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') setLastSearch(parsed);
    } catch (e) {
      // ignore
    }
  }, []);

  const openMaldivesDeals = (e) => {
    e.preventDefault();
    sessionStorage.setItem(
      SEARCH_PREFILL_KEY,
      JSON.stringify({
        q: '',
        destinations: ['maldives'],
        holiday_types: [],
        rating: [],
        price_min: null,
        price_max: null,
        sort: 'best',
      })
    );
    navigate('/search');
  };

  // Also persist the last search so homepage can restore values when user navigates back
  const openMaldivesDealsWithLast = (e) => {
    openMaldivesDeals(e);
    try {
      sessionStorage.setItem('last_search_filters', JSON.stringify({
        q: '',
        destinations: ['maldives'],
        holiday_types: [],
        rating: [],
        price_min: null,
        price_max: null,
        sort: 'best',
      }));
    } catch (err) { }
  };

  return (
    <div data-testid="home-page" className="min-h-screen font-['Montserrat'] bg-pml-bg-base text-pml-text-700">
      {/* Hero Banner */}
      <section className="relative w-full h-[300px] sm:h-[400px] md:h-[480px] lg:h-[480px]">
        <img src="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1600&q=80" alt="Luxury Resort" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 flex items-center">
          <div className="w-full max-w-[1440px] mx-auto px-[16px] sm:px-[24px] md:px-[32px] lg:px-[40px]">
            <div className="w-full max-w-[1280px] mx-auto">
              <div className="flex flex-col max-w-[623px] w-full min-w-0 mb-8">
                <h1 className="text-white text-[32px] sm:text-[42px] lg:text-h1 font-bold tracking-[-0.01em] leading-[40px] sm:leading-[50px] lg:leading-[76px]">
                  Discover the Best Luxury Vacation Deals
                </h1>
                <p className="text-white text-[16px] sm:text-[18px] lg:text-h5 font-semibold leading-[20px] sm:leading-[26px] lg:leading-[40px] mt-2">
                  for You
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 -mt-20 sm:-mt-36 mb-10">

        {/* Tabs */}
        <div className="flex justify-center mb-4 sm:mb-6 -mt-6 sm:-mt-8">
          <div className="inline-flex bg-white/20 backdrop-blur-xl border border-white/30 p-1.5 rounded-full shadow-2xl">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-sm font-bold rounded-full transition-all duration-300 whitespace-nowrap ${isActive
                      ? 'bg-white text-[#cb2187] shadow-lg scale-100'
                      : 'text-white/80 hover:bg-white/10 hover:text-white scale-95 hover:scale-100'
                    }`}
                >
                  <Icon size={14} className={isActive ? 'text-[#cb2187]' : ''} />
                  <span className="hidden xs:inline">{tab.label}</span>
                  <span className="xs:hidden">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search Container */}

        {activeTab === 'packages' ? (
          <div className="relative z-10 w-full">
            <div className="md:hidden">
              <SearchBar compact initialDest={lastSearch?.destinations?.[0] || ''} initialDealType={lastSearch?.holiday_types?.[0] || ''} />
            </div>
            <div className="hidden md:block">
              <SearchBar initialDest={lastSearch?.destinations?.[0] || ''} initialDealType={lastSearch?.holiday_types?.[0] || ''} />
            </div>
          </div>
        ) : (
          <div className="w-full">
            <div className="mx-auto w-full max-w-[1200px] rounded-[48px] bg-white/95 backdrop-blur-sm border border-gray-100/60 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.12)] py-6 sm:py-8 px-6 text-center text-gray-500 font-medium">
              Select Package Holidays for the ultra-slim view.
            </div>
          </div>
        )}
      </section>

      {/* Modern Value Proposition Strip */}
      <section className="w-full">
        <div className="w-full max-w-[1440px] mx-auto px-[16px] sm:px-[24px] md:px-[32px] lg:px-[40px] mb-20">
          <div className="w-full max-w-[1280px] mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 sm:gap-6">
              {FEATURES.map((f) => (
                <div
                  key={f.id}
                  className="bg-gradient-to-br from-[#f6eaf2] to-white p-4 sm:p-6 rounded-3xl border border-gray-100/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(203,33,135,0.08)] transition-all duration-300 group cursor-pointer flex flex-col items-start"
                >
                  <div className="bg-white p-3 rounded-2xl shadow-sm text-[#cb2187] mb-4 group-hover:scale-110 group-hover:bg-[#cb2187] group-hover:text-white transition-all duration-300">
                    <ShieldCheck size={24} />
                  </div>
                  <p className="font-bold text-sm sm:text-base text-black mb-1 leading-tight">
                    {f.title}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-500 font-medium leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-6 mt-8">
              <a href="#" className="text-gray-500 text-sm underline hover:text-black transition-colors">
                Learn more about us
              </a>
              <button className="bg-black text-white text-sm font-medium px-8 py-3 rounded-xl hover:opacity-90 transition-colors cursor-pointer border-none shadow-md">
                Signup & Save
              </button>
            </div>
          </div>
        </div>
      </section>

      <MultiCentreSection />


      {/* Trending Deals */}
      {trending.length > 0 && (
        <section className="w-full bg-pml-bg-brand-tint">
          <div className="w-full max-w-[1440px] mx-auto px-[16px] sm:px-[24px] md:px-[32px] lg:px-[40px] py-[20px] md:py-[50px]">
            <div className="w-full max-w-[1280px] mx-auto">
              <h2 className="text-[24px] md:text-h2 font-semibold text-pml-text-700 leading-tight max-w-[626px]">
                Trending Deals This Week
              </h2>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end">
                <p className="text-pml-text-700 mt-2 max-w-xl text-[14px] md:text-[16px] font-normal">
                  Handpicked luxury holidays at unbeatable prices
                </p>
                <a href="/search" className="text-[12px] text-right text-pml-text-700 underline hover:text-pml-brand whitespace-nowrap ml-0 md:ml-4 mt-2 md:mt-0">
                  view all PlanMyLuxe exclusives
                </a>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-[20px] md:mt-[40px]">
                {trending.slice(0, 8).map(h => <DealCard key={h.id} hotel={h} />)}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="w-full bg-white">
        <div className="w-full max-w-[1440px] mx-auto px-[16px] sm:px-[24px] md:px-[32px] lg:px-[40px] py-[20px] md:py-[50px]">
          <div className="w-full max-w-[1280px] mx-auto">
            <div className="relative rounded-[8px] overflow-hidden">
              <img src="https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=1600&q=80" alt="Maldives" className="w-full h-[300px] sm:h-[350px] object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent" />
              <div className="absolute inset-0 flex items-center px-8 sm:px-12">
                <div className="max-w-md">
                  <h2 className="text-[24px] sm:text-[36px] md:text-[48px] font-semibold text-white leading-tight mb-3">
                    Discover the serene luxury of <span className="text-[#e8b5d3]">Maldives</span>
                  </h2>
                  <p className="text-white/80 text-[14px] mb-6">Experience unparalleled indulgence in a tropical paradise</p>
                  <a href="/search" onClick={openMaldivesDealsWithLast} className="inline-flex items-center gap-2 text-white font-semibold px-[24px] py-[10px] rounded-[8px] transition-all hover:opacity-90 no-underline text-[14px]" style={{ background: 'linear-gradient(110deg, #cb2187 0%, #cb2187 45%, #ecaed3 100%)' }}>
                    Explore Now <ChevronRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
