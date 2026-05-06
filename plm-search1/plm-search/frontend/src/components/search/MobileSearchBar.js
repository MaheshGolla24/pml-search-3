import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, X, Navigation, Filter, Sparkles, Map, ArrowLeft } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useFilterOptions } from "@/hooks/useSearch";
import { SEARCH_PREFILL_KEY } from "@/hooks/useSearchFilters";
import { SlidersHorizontal } from "lucide-react";

export default function MobileSearchSection({ filters }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { options } = useFilterOptions() || {};

    const [open, setOpen] = useState(false);
    const [dest, setDest] = useState(filters?.destinations?.[0] || "");
    const [dealType, setDealType] = useState(filters?.holiday_types?.[0] || "");
    const [activeTab, setActiveTab] = useState("destination");
    const [destQuery, setDestQuery] = useState("");
    const [dealQuery, setDealQuery] = useState("");

    useEffect(() => {
        setDest(filters?.destinations?.[0] || "");
        setDealType(filters?.holiday_types?.[0] || "");
    }, [filters?.destinations, filters?.holiday_types]);

    // ✅ SAFE DATA (NO CRASH)
    const destinations = options?.destinations || [];
    const holidayTypes = options?.holiday_types || [];
    const filteredDestinations = (destQuery || "").trim()
        ? destinations.filter(d => (d.label || d.value).toLowerCase().includes(destQuery.trim().toLowerCase()))
        : destinations;
    const filteredHolidayTypes = (dealQuery || "").trim()
        ? holidayTypes.filter(h => (h.label || h.value).toLowerCase().includes(dealQuery.trim().toLowerCase()))
        : holidayTypes;

    // ✅ detect search state
    const hasSearched =
        (filters?.destinations?.length || 0) > 0 ||
        (filters?.holiday_types?.length || 0) > 0;

    // ✅ Format destination display
    const getDestinationDisplay = () => {
        if (dest) {
            const selected = destinations.find(d => d.value === dest);
            return selected?.label || dest;
        }
        if (hasSearched && filters?.destinations?.[0]) {
            const selected = destinations.find(d => d.value === filters.destinations[0]);
            return selected?.label || filters.destinations[0];
        }
        return "Destinations";
    };

    // ✅ Format deal type display
    const getDealTypeDisplay = () => {
        if (dealType) {
            const selected = holidayTypes.find(h => h.value === dealType);
            return selected?.label || dealType;
        }
        if (hasSearched && filters?.holiday_types?.[0]) {
            const selected = holidayTypes.find(h => h.value === filters.holiday_types[0]);
            return selected?.label || filters.holiday_types[0];
        }
        return "Deal Types";
    };

    // ✅ submit logic (same as desktop)
    // `navigateToSearch` controls whether we navigate to the search page.
    // Call `handleSearch(false)` when you only want to close the sheet.
    const handleSearch = (navigateToSearch = true) => {
        const prefill = {
            q: "",
            destinations: dest ? [dest] : [],
            holiday_types: dealType ? [dealType] : [],
            rating: [],
            price_min: null,
            price_max: null,
            sort: "best",
        };

        sessionStorage.setItem(SEARCH_PREFILL_KEY, JSON.stringify(prefill));

        setOpen(false);
        if (navigateToSearch) {
            navigate("/search");
        }
    };

    // ✅ Clear selections and return to homepage
    const clearSelections = () => {
        setDest("");
        setDealType("");
        try {
            sessionStorage.removeItem(SEARCH_PREFILL_KEY);
        } catch (e) {
            // ignore
        }
        setOpen(false);
        navigate('/');
    };

    const selectedDestLabel = destinations.find(d => d.value === dest)?.label;
    const selectedDealLabel = holidayTypes.find(h => h.value === dealType)?.label;

    const showResultHeader = location?.pathname === "/search" && (selectedDestLabel || selectedDealLabel || hasSearched);

    return (
        <div className="lg:hidden w-[100%] flex">
            <div className="w-full flex items-center justify-between py-2">
                    {/* 1. Back Button */}
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center justify-center h-11 w-11 rounded-full bg-white text-[#CB2187] border border-gray-100/80 shadow-sm hover:shadow-md active:scale-95 transition-all shrink-0"
                    >
                        <ArrowLeft size={16} />
                    </button>

                    {/* 2. Center Text Capsule */}
                    <div className="flex-1 mx-2 flex flex-col items-center justify-center bg-white rounded-full shadow-sm border border-pink-100/60 h-12 px-3 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate leading-5">
                            {selectedDestLabel || getDestinationDisplay()}
                        </p>
                        <p className="text-[11px] text-[#1B3687] font-medium tracking-tight truncate">
                            {selectedDealLabel ? selectedDealLabel : 'All Deal Types'}
                        </p>
                    </div>

                    {/* 3. Modify Button */}
                    <div className="shrink-0">
                        <button
                            onClick={() => setOpen(true)}
                            className="flex items-center justify-center h-11 px-3 rounded-full border border-[#CB2187]/30 bg-white text-[#CB2187] text-sm font-semibold shadow-sm hover:bg-pink-50 active:scale-95 transition-all"
                        >
                            Modify
                        </button>
                    </div>
                </div>
            {open && typeof document !== "undefined" && createPortal(
                <div className="fixed inset-0 z-[100] flex flex-col justify-end">
                    {/* BACKDROP */}
                    <div
                        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
                        onClick={() => setOpen(false)}
                    />

                    {/* BOTTOM SHEET */}
                    <div className="relative bg-white rounded-t-[2rem] shadow-2xl max-h-[90vh] flex flex-col animate-in slide-in-from-bottom-full duration-300 w-full">

                        {/* DRAG HANDLE */}
                        <div className="w-full flex justify-center pt-3 pb-1" onClick={() => setOpen(false)}>
                            <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
                        </div>

                        {/* HEADER */}
                        <div className="flex justify-between items-center px-6 pb-4 pt-2 border-b border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Find your escape</h2>
                            {(dest || dealType) ? (
                                <button
                                    onClick={clearSelections}
                                    className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
                                >
                                    Clear all
                                </button>
                            ) : (
                                <button onClick={() => setOpen(false)} className="p-2 -mr-2 bg-gray-50 rounded-full text-gray-500">
                                    <X size={20} />
                                </button>
                            )}
                        </div>

                        {/* TABS */}
                        <div className="flex p-4 gap-2 bg-gray-50/50">
                            <button
                                onClick={() => setActiveTab("destination")}
                                className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold flex flex-col items-center gap-1 transition-all ${activeTab === "destination"
                                    ? "bg-white text-[#CB2187] shadow-sm border border-gray-100"
                                    : "text-gray-500 hover:bg-gray-100/50"
                                    }`}
                            >
                                <span>Destination</span>
                                <span className="text-[10px] font-normal text-gray-400 mt-0.5 truncate max-w-full">
                                    {selectedDestLabel}
                                </span>
                            </button>
                            <button
                                onClick={() => setActiveTab("dealType")}
                                className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold flex flex-col items-center gap-1 transition-all ${activeTab === "dealType"
                                    ? "bg-white text-[#CB2187] shadow-sm border border-gray-100"
                                    : "text-gray-500 hover:bg-gray-100/50"
                                    }`}
                            >
                                <span>Deal Types</span>
                                <span className="text-[10px] font-normal text-gray-400 mt-0.5 truncate max-w-full">
                                    {selectedDealLabel}
                                </span>
                            </button>
                        </div>

                        {/* BODY */}
                        <div className="flex-1 overflow-y-auto px-6 py-3 min-h-[300px]">

                            {/* DESTINATIONS CONTENT */}
                            {activeTab === "destination" && (
                                <div className="animate-in fade-in duration-200">
                                    <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Popular Destinations</h3>
                                    <div className="space-y-1">
                                        {/* Search input */}
                                        <div className="px-4">
                                            <label className="sr-only">Search destinations</label>
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                                                    <MapPin size={16} />
                                                </div>
                                                <input
                                                    type="search"
                                                    value={destQuery}
                                                    onChange={(e) => setDestQuery(e.target.value)}
                                                    placeholder="Search destinations"
                                                    className="w-full bg-white border border-gray-200 rounded-lg px-10 py-2 text-sm focus:outline-none shadow-sm"
                                                />
                                            </div>
                                        </div>

                                        {/* All Destinations Option */}
                                        <div
                                            onClick={() => {
                                                setDest("");
                                                setDestQuery("");
                                                setActiveTab("dealType");
                                            }}
                                            className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all ${dest === "" ? "bg-pink-50 border border-pink-100 shadow-sm" : "hover:bg-gray-50 border border-transparent"}`}
                                        >
                                            <div className={`p-3 rounded-full shrink-0 ${dest === "" ? "bg-[#CB2187] text-white" : "bg-gray-100 text-gray-500"}`}>
                                                <MapPin size={16} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className={`font-medium truncate ${dest === "" ? "text-[#CB2187]" : "text-gray-800"}`}>Anywhere</p>
                                                <p className="text-xs text-gray-400 mt-1">Search everywhere</p>
                                            </div>
                                        </div>

                                        {/* Destination List */}
                                        <div className="space-y-1 px-2">
                                            {filteredDestinations.length === 0 ? (
                                                <div className="p-4 text-sm text-gray-500">No destinations found</div>
                                            ) : (
                                                filteredDestinations.map((item, i) => (
                                                    <div
                                                        key={item.value}
                                                        onClick={() => {
                                                            setDest(item.value);
                                                            setDestQuery("");
                                                            setTimeout(() => setActiveTab("dealType"), 200);
                                                        }}
                                                        className={`flex items-start gap-4 p-4 rounded-2xl cursor-pointer transition-all ${dest === item.value ? "bg-white border border-gray-100 shadow-sm" : "hover:bg-gray-50 border border-transparent"}`}
                                                        style={{ animationDelay: `${i * 30}ms` }}
                                                    >
                                                        <div className={`p-2.5 rounded-full shrink-0 ${dest === item.value ? "bg-[#CB2187] text-white" : "bg-gray-100 text-gray-500"}`}>
                                                            <MapPin size={16} />
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className={`font-medium ${dest === item.value ? "text-[#CB2187]" : "text-gray-800"}`}>{item.label}</p>
                                                            {item.count != null && (
                                                                <p className="text-xs text-gray-500 mt-1">
                                                                    {item.count} deals available
                                                                </p>
                                                            )}
                                                        </div>
                                                        {dest === item.value && (
                                                            <div className="w-2 h-2 rounded-full bg-[#CB2187] mt-2" />
                                                        )}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* DEAL TYPES CONTENT */}
                            {activeTab === "dealType" && (
                                <div className="animate-in fade-in duration-200">
                                    <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Select Experience</h3>

                                    <div className="px-4 mb-3">
                                        <label className="sr-only">Search experiences</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                                                <Sparkles size={16} />
                                            </div>
                                            <input
                                                type="search"
                                                value={dealQuery}
                                                onChange={(e) => setDealQuery(e.target.value)}
                                                placeholder="Search experiences"
                                                className="w-full bg-white border border-gray-200 rounded-lg px-10 py-2 text-sm focus:outline-none shadow-sm"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-3 pb-8">
                                        <div
                                            onClick={() => { setDealType(""); setDealQuery(""); }}
                                            className={`flex items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all ${dealType === "" ? "bg-pink-50 border border-pink-100 shadow-sm" : "hover:bg-gray-50 border border-transparent"}`}
                                        >
                                            <div className={`p-3 rounded-full ${dealType === "" ? "bg-[#CB2187] text-white" : "bg-gray-100 text-gray-500"}`}>
                                                <Sparkles size={16} />
                                            </div>
                                            <div className="flex-1">
                                                <p className={`font-medium truncate ${dealType === "" ? "text-[#CB2187]" : "text-gray-800"}`}>Any Experience</p>
                                            </div>
                                        </div>

                                        {filteredHolidayTypes.map((item, i) => (
                                            <div
                                                key={item.value}
                                                onClick={() => setDealType(item.value)}
                                                className={`flex items-start gap-4 p-4 rounded-2xl cursor-pointer transition-all ${dealType === item.value ? "bg-white border border-gray-100 shadow-sm" : "hover:bg-gray-50 border border-transparent"}`}
                                            >
                                                <div className={`p-2.5 rounded-full shrink-0 ${dealType === item.value ? "bg-[#CB2187] text-white" : "bg-gray-100 text-gray-500"}`}>
                                                    <Sparkles size={16} />
                                                </div>
                                                <div className="flex-1">
                                                    <p className={`font-medium ${dealType === item.value ? "text-[#CB2187]" : "text-gray-800"}`}>{item.label}</p>
                                                    {item.count != null && (
                                                        <p className="text-xs text-gray-500 mt-1">{item.count} deals</p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                        </div>

                        {/* FOOTER */}
                        <div className="p-3 border-t border-gray-100 bg-white z-10 safe-area-bottom">
                            <button
                                onClick={() => handleSearch(false)}
                                className="w-full flex items-center justify-center gap-2 text-white py-3 px-4 rounded-2xl font-bold text-base shadow-[0_4px_14px_0_rgba(203,33,135,0.32)] hover:shadow-[0_6px_20px_rgba(203,33,135,0.23)] active:scale-[0.98] transition-all"
                                style={{
                                    background: "linear-gradient(135deg, #CB2187 0%, #ECAED3 100%)",
                                }}
                            >
                                <Search size={18} />
                                <span>Search {selectedDestLabel ? `in ${selectedDestLabel}` : "Deals"}</span>
                            </button>
                        </div>

                    </div>
                </div>,
                document.body
            )}
        </div>
    );
}