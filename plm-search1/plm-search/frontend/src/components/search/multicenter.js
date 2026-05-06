import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Star, MapPin, Utensils, ArrowRight } from 'lucide-react';

const FILTER_TABS = [
  'Twin Centre',
  'Tri Centre',
  'Multi City',
  'City + Beach',
];

// Endpoint returning rows from `multi_centre_multicenterpackagedetails`.
// By default point to local backend. Override with `REACT_APP_API_URL` env var
// (e.g. http://localhost:8000) when building or running the frontend.
const API_BASE = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');
const API_ENDPOINT = API_BASE ? `${API_BASE}/api/multicentre-packages` : '/api/multicentre-packages';

const TAG_COLORS = {
  'Selling Fast': 'bg-[#CB2187]',
  'Best Seller': 'bg-amber-500',
  'Luxury Pick': 'bg-slate-700',
  'Popular': 'bg-teal-500',
  'New': 'bg-sky-500',
  'Trending': 'bg-orange-500',
  'Adventure': 'bg-green-600',
  'Great Value': 'bg-pink-500',
};

function StarRating({ rating }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={11}
          className={s <= rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'}
        />
      ))}
    </div>
  );
}

function DealCard({ deal }) {
  return (
    <div className="group flex-shrink-0 w-[270px] bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100">
      <div className="relative h-44 overflow-hidden">
        <img
          src={deal.image}
          alt={deal.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        <span className={`absolute top-3 left-3 text-white text-[10px] font-bold px-2.5 py-1 rounded-full ${TAG_COLORS[deal.tag] || 'bg-gray-600'}`}>
          {deal.tag}
        </span>

        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm rounded-xl px-2.5 py-1.5 text-right shadow-sm">
          <p className="text-[9px] text-gray-400 line-through leading-none">£{deal.originalPrice}pp</p>
          <p className="text-sm font-bold text-[#CB2187] leading-tight">
            £{deal.price}<span className="text-[9px] font-medium text-gray-500">pp</span>
          </p>
        </div>

        <div className="absolute bottom-3 left-3 flex items-center gap-1">
          <MapPin size={11} className="text-white/90" />
          <span className="text-white text-[11px] font-medium">{deal.destinations}</span>
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-gray-800 text-sm leading-snug mb-2 line-clamp-2 group-hover:text-[#CB2187] transition-colors">
          {deal.title}
        </h3>

        <div className="flex items-center gap-2 mb-3">
          <StarRating rating={deal.rating} />
          <span className="text-[10px] text-gray-400">({deal.reviews} reviews)</span>
        </div>

        <div className="flex items-center justify-between text-[11px] text-gray-500 mb-4 border-t border-gray-50 pt-3">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#CB2187] inline-block" />
            {deal.duration}
          </span>
          <span className="flex items-center gap-1">
            <Utensils size={10} className="text-gray-400" />
            {deal.board}
          </span>
        </div>

        <button className="w-full bg-gradient-to-r from-[#CB2187] to-[#9c1866] hover:opacity-90 text-white text-xs font-semibold py-2.5 rounded-xl transition-all duration-200 tracking-wide">
          Enquire Now
        </button>
      </div>
    </div>
  );
}

export default function MultiCentreSection() {
  const [activeTab, setActiveTab] = useState('Twin Centre');
  const scrollRef = useRef(null);

  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch deals from backend on mount. Adjust API_ENDPOINT if your backend route differs.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
      // Call the GET endpoint that returns package rows.
      fetch(API_ENDPOINT)
      .then(async (res) => {
        if (!res.ok) {
          // Try to include response body (HTML error page) for debugging
          const text = await res.text().catch(() => '');
          throw new Error(`Network response was not ok (${res.status}) - ${text.slice(0,200)}`);
        }
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) {
          const text = await res.text().catch(() => '');
          throw new Error(`Expected JSON response but got: ${ct} - ${text.slice(0,200)}`);
        }
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        // Accept either an array of rows or an object
        const rows = Array.isArray(data) ? data : data.rows || data.hotels || [];

        // Helper to pick the first existing property from candidates
        const pick = (obj, keys) => {
          for (const k of keys) {
            if (obj[k] !== undefined && obj[k] !== null && obj[k] !== '') return obj[k];
          }
          return '';
        };

        const parseArrayField = (val) => {
          if (!val && val !== 0) return [];
          if (Array.isArray(val)) return val;
          try {
            // try JSON array like '["A","B"]'
            if (typeof val === 'string' && val.trim().startsWith('[')) {
              return JSON.parse(val);
            }
          } catch (e) {
            // ignore
          }
          if (typeof val === 'string') {
            return val.split(/[,|;]\s*/).map((s) => s.trim()).filter(Boolean);
          }
          return [];
        };

        const mapped = rows.map((h) => {
          const dests = parseArrayField(pick(h, ['destinations', 'hotel_destinations', 'package_destinations'])) || [];
          const rawCats = parseArrayField(pick(h, ['categories', 'hotel_holidaystyles', 'package_types'])) || [];

          const inferred = [];
          if (dests.length === 2) inferred.push('Twin Centre');
          if (dests.length === 3) inferred.push('Tri Centre');
          if (dests.length > 2) inferred.push('Multi City');

          const cats = Array.from(new Set([...(rawCats || []), ...inferred]));

          return {
            id: h.id || h.pk || 0,
            title: pick(h, ['title', 'hotel_name', 'offer_header', 'name', 'package_title']),
            destinations: Array.isArray(dests) ? dests.join(' · ') : (dests || ''),
            image: pick(h, ['image', 'card_image', 'thumbnail_1', 'thumbnail_2', 'photo', 'image_url']),
            price: Number(pick(h, ['price', 'starting_price', 'offer_price'])) || 0,
            originalPrice: Number(pick(h, ['original_price', 'price', 'starting_price'])) || 0,
            duration: pick(h, ['duration', 'durationLabel', 'nights', 'length']) || '',
            board: pick(h, ['board', 'offer_tag_type', 'hotel_offer_type']) || '',
            rating: Number(pick(h, ['rating', 'property_rating'])) || 0,
            reviews: parseInt(pick(h, ['reviews', 'trip_advisor_reviews', 'review_count']) || 0, 10) || 0,
            tag: pick(h, ['tag', 'offer_on_card', 'saveuptotext', 'tag_for_card']) || '',
            categories: cats,
          };
        });

        // helpful debug: log first mapped deal to browser console
        if (mapped.length > 0) console.debug('multicentre mapped sample', mapped[0]);

        setDeals(mapped);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Failed to load deals');
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredDeals = deals.filter((deal) => (deal.categories || []).includes(activeTab));

  const scroll = (direction) => {
    if (!scrollRef.current) return;
    const scrollAmount = 580;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-10">
          <p className="text-xs font-bold tracking-[0.25em] text-[#CB2187] uppercase mb-2">
            Exclusive Deals
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            Multi Centre Holiday Deals & Special Offers
          </h2>
          <div className="mt-3 mx-auto w-14 h-0.5 bg-[#CB2187] rounded-full" />
        </div>

        {/* Filter Tabs */}
        <div className="relative max-w-2xl mx-auto mb-10">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide snap-x pb-2 px-1">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`snap-start whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium border transition-all duration-200 flex-shrink-0 ${
                  activeTab === tab
                    ? 'bg-[#CB2187] border-[#CB2187] text-white shadow-sm shadow-[#CB2187]/20'
                    : 'border-[#CB2187]/40 text-[#CB2187] hover:bg-[#f6eaf2]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Carousel */}
        <div className="relative">
          <button
            onClick={() => scroll('left')}
            className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white border border-gray-200 rounded-full shadow-md flex items-center justify-center text-gray-600 hover:text-[#CB2187] hover:border-[#CB2187]/40 transition-all"
            aria-label="Scroll left"
          >
            <ChevronLeft size={20} />
          </button>

          <div
            ref={scrollRef}
            className="flex gap-5 overflow-x-auto scroll-smooth pb-6 px-1 scrollbar-hide"
          >
            {loading ? (
              <div className="w-full py-20 text-center text-gray-500">Loading deals…</div>
            ) : error ? (
              <div className="w-full py-20 text-center text-red-500">Error: {error}</div>
            ) : filteredDeals.length > 0 ? (
              filteredDeals.map((deal) => <DealCard key={deal.id} deal={deal} />)
            ) : (
              <div className="w-full py-20 text-center text-gray-400">
                No deals found for this category.
              </div>
            )}
          </div>

          <button
            onClick={() => scroll('right')}
            className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white border border-gray-200 rounded-full shadow-md flex items-center justify-center text-gray-600 hover:text-[#CB2187] hover:border-[#CB2187]/40 transition-all"
            aria-label="Scroll right"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}