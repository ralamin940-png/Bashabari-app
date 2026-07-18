import React from 'react';
import { Search, MapPin, SlidersHorizontal, ArrowUpDown, X, Tag } from 'lucide-react';
import { PROPERTY_CATEGORIES } from '../mockData';
import { PropertyCategory } from '../types';
import { BANGLADESH_DISTRICTS, Language, translations, translateCategory, translateLocation } from '../translations';

interface SearchAndFilterProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedLocation: string;
  setSelectedLocation: (loc: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  minPrice: string;
  setMinPrice: (price: string) => void;
  maxPrice: string;
  setMaxPrice: (price: string) => void;
  selectedBeds: string;
  setSelectedBeds: (beds: string) => void;
  sortBy: string;
  setSortBy: (sort: string) => void;
  lang: Language;
}

export default function SearchAndFilter({
  searchQuery,
  setSearchQuery,
  selectedLocation,
  setSelectedLocation,
  selectedCategory,
  setSelectedCategory,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
  selectedBeds,
  setSelectedBeds,
  sortBy,
  setSortBy,
  lang,
}: SearchAndFilterProps) {
  const [showAdvanced, setShowAdvanced] = React.useState(false);
  const t = translations[lang];

  const getActiveFiltersCount = () => {
    let count = 0;
    if (selectedLocation !== 'All Locations') count++;
    if (selectedCategory !== '') count++;
    if (minPrice !== '') count++;
    if (maxPrice !== '') count++;
    if (selectedBeds !== '') count++;
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  const handleClearAll = () => {
    setSearchQuery('');
    setSelectedLocation('All Locations');
    setSelectedCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSelectedBeds('');
    setSortBy('newest');
  };

  return (
    <div id="search-filter-panel" className="w-full bg-white rounded-2xl border border-slate-100 shadow-xs p-4 md:p-6 mb-6">
      {/* Search Input and Location Quick Pick */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        {/* Keywords Search */}
        <div className="lg:col-span-5 relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
            <Search size={18} />
          </span>
          <input
            id="search-input-query"
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 focus:bg-white transition-all font-sans"
          />
        </div>

        {/* Location Dropdown */}
        <div className="lg:col-span-4 relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
            <MapPin size={18} />
          </span>
          <select
            id="search-select-location"
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="w-full pl-11 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 focus:bg-white transition-all appearance-none cursor-pointer font-sans"
          >
            {['All Locations', ...BANGLADESH_DISTRICTS].map((loc) => (
              <option key={loc} value={loc}>
                {translateLocation(loc, lang)}
              </option>
            ))}
          </select>
          <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 text-xs">
            ▼
          </span>
        </div>

        {/* Buttons */}
        <div className="lg:col-span-3 flex gap-2 w-full">
          <button
            id="btn-toggle-advanced-filters"
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 border rounded-xl text-sm font-semibold transition-all cursor-pointer font-sans ${
              showAdvanced || activeFiltersCount > 0
                ? 'border-primary-600 bg-primary-50 text-primary-700'
                : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal size={16} />
            {t.filters}
            {activeFiltersCount > 0 && (
              <span id="filters-badge-count" className="flex items-center justify-center bg-primary-600 text-white rounded-full text-xs w-5 h-5 font-mono font-bold">
                {activeFiltersCount}
              </span>
            )}
          </button>

          {activeFiltersCount > 0 && (
            <button
              id="btn-clear-all-filters"
              type="button"
              onClick={handleClearAll}
              className="flex items-center justify-center bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 p-3 rounded-xl transition-colors cursor-pointer border border-rose-100/70"
              title={t.clearFilters}
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Category Pills Slider */}
      <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          id="cat-pill-all"
          onClick={() => setSelectedCategory('')}
          className={`flex items-center gap-1.5 py-1.5 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer font-sans ${
            selectedCategory === ''
              ? 'bg-slate-800 text-white border-slate-800'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
          }`}
        >
          <Tag size={12} />
          {t.allCategories}
        </button>

        {PROPERTY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            id={`cat-pill-${cat.toLowerCase().replace(/\s+/g, '-')}`}
            onClick={() => setSelectedCategory(cat)}
            className={`flex items-center gap-1.5 py-1.5 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer font-sans ${
              selectedCategory === cat
                ? 'bg-primary-600 text-white border-primary-600 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
            }`}
          >
            {translateCategory(cat, lang)}
          </button>
        ))}
      </div>

      {/* Advanced Filters Panel */}
      {showAdvanced && (
        <div id="advanced-filters-panel" className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-down">
          {/* Budget Range Selector */}
          <div>
            <label className="block text-slate-700 text-xs font-semibold uppercase tracking-wider mb-2.5 font-sans">
              {t.monthlyBudget}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <input
                  id="filter-input-min-price"
                  type="number"
                  placeholder={t.minPrice}
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full pl-3 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 font-sans"
                />
              </div>
              <div className="relative">
                <input
                  id="filter-input-max-price"
                  type="number"
                  placeholder={t.maxPrice}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full pl-3 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 font-sans"
                />
              </div>
            </div>
          </div>

          {/* Bedrooms Selector */}
          <div>
            <label className="block text-slate-700 text-xs font-semibold uppercase tracking-wider mb-2.5 font-sans">
              {t.bedrooms}
            </label>
            <div className="flex gap-1.5 bg-slate-100 p-1 rounded-lg">
              {['', '1', '2', '3', '4+'].map((beds) => {
                const label = beds === '' ? t.bedsAny : beds;
                return (
                  <button
                    key={beds}
                    id={`beds-btn-${beds || 'any'}`}
                    type="button"
                    onClick={() => setSelectedBeds(beds)}
                    className={`flex-1 py-1.5 px-2 rounded-md text-xs font-semibold transition-all cursor-pointer font-sans ${
                      selectedBeds === beds
                        ? 'bg-white text-primary-700 shadow-xs border border-slate-200 font-bold'
                        : 'text-slate-600 hover:bg-white/50'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sort Selection */}
          <div>
            <label className="block text-slate-700 text-xs font-semibold uppercase tracking-wider mb-2.5 font-sans">
              {t.sortBy}
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
                <ArrowUpDown size={14} />
              </span>
              <select
                id="filter-select-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 appearance-none cursor-pointer font-sans"
              >
                <option value="newest">{t.newestAds}</option>
                <option value="price-asc">{t.priceLowHigh}</option>
                <option value="price-desc">{t.priceHighLow}</option>
                <option value="size-desc">{t.sizeLargeSmall}</option>
              </select>
              <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 text-xs">
                ▼
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
