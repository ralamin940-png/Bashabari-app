import React from 'react';
import { PropertyListing } from '../types';
import { Language as LangType, translations, formatNumber, formatPrice, translateCategory, translateLocation } from '../translations';
import { MapPin, BedDouble, Bath, Square, Heart, Calendar } from 'lucide-react';

interface PropertyCardProps {
  key?: string;
  property: PropertyListing;
  onViewDetails: (property: PropertyListing) => void;
  isBookmarked: boolean;
  onToggleBookmark: (propertyId: string, e?: React.MouseEvent) => void;
  lang: LangType;
}

export default function PropertyCard({
  property,
  onViewDetails,
  isBookmarked,
  onToggleBookmark,
  lang,
}: PropertyCardProps) {
  const t = translations[lang];

  // Format creation date beautifully (e.g. "2 days ago")
  const getRelativeTime = (isoString: string) => {
    const createdDate = new Date(isoString);
    const currentDate = new Date();
    const diffTime = Math.abs(currentDate.getTime() - createdDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 1) return t.today;
    if (diffDays === 2) return t.yesterday;
    return lang === 'en' 
      ? `${diffDays} ${t.daysAgo}` 
      : `${formatNumber(diffDays, lang)} ${t.daysAgo}`;
  };

  return (
    <div
      id={`property-card-${property.id}`}
      onClick={() => onViewDetails(property)}
      className="group flex flex-col md:flex-row bg-white rounded-2xl border border-slate-100 hover:border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300 overflow-hidden cursor-pointer"
    >
      {/* Property Image Cover */}
      <div className="relative w-full md:w-72 h-48 md:h-auto min-h-[190px] overflow-hidden bg-slate-100 shrink-0">
        <img
          src={property.images[0] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&auto=format&fit=crop&q=80'}
          alt={property.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Featured Tag */}
        {property.featured && (
          <span className="absolute top-3 left-3 bg-amber-500 text-white text-[10px] uppercase font-extrabold tracking-wider px-2.5 py-1 rounded-md shadow-xs z-10 font-sans">
            {t.featured}
          </span>
        )}

        {/* Category Badge */}
        <span className="absolute bottom-3 left-3 bg-slate-900/85 backdrop-blur-xs text-white text-[10px] font-semibold px-2.5 py-1 rounded-md z-10 font-sans">
          {translateCategory(property.category, lang)}
        </span>

        {/* Bookmark Toggle Button */}
        <button
          id={`bookmark-btn-${property.id}`}
          onClick={(e) => onToggleBookmark(property.id, e)}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-xs transition-all z-10 cursor-pointer shadow-xs ${
            isBookmarked
              ? 'bg-rose-500 text-white hover:bg-rose-600'
              : 'bg-white/80 hover:bg-white text-slate-600 hover:text-rose-500'
          }`}
          title={isBookmarked ? 'Remove' : 'Save'}
        >
          <Heart size={15} fill={isBookmarked ? 'currentColor' : 'none'} className="transition-transform active:scale-75" />
        </button>
      </div>

      {/* Property Information */}
      <div className="flex flex-col flex-1 p-5 justify-between">
        <div className="space-y-2">
          {/* Top Line: Location and Time */}
          <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
            <span className="flex items-center gap-1">
              <MapPin size={13} className="text-primary-600 shrink-0" />
              <span className="font-medium text-slate-500">{translateLocation(property.location, lang)}</span>
            </span>
            <span className="flex items-center gap-1 font-medium">
              <Calendar size={12} />
              {getRelativeTime(property.createdAt)}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-base md:text-lg font-bold text-slate-800 leading-snug group-hover:text-primary-700 transition-colors line-clamp-1 text-left font-sans">
            {property.title}
          </h3>

          {/* Description Snippet */}
          <p className="text-slate-500 text-xs md:text-sm line-clamp-2 leading-relaxed text-left font-sans">
            {property.description}
          </p>
        </div>

        {/* Price and Specs Panel */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-end justify-between gap-3">
          {/* Specifications Grid */}
          <div className="flex items-center gap-3.5 text-xs text-slate-500 font-medium">
            {property.bedrooms > 0 && (
              <span className="flex items-center gap-1" title={t.bedrooms}>
                <BedDouble size={14} className="text-slate-400" />
                <span className="font-mono text-slate-700">{formatNumber(property.bedrooms, lang)}</span> {t.beds}
              </span>
            )}
            <span className="flex items-center gap-1" title={t.bathroomsLabel}>
              <Bath size={14} className="text-slate-400" />
              <span className="font-mono text-slate-700">{formatNumber(property.bathrooms, lang)}</span> {t.baths}
            </span>
            <span className="flex items-center gap-1" title="Area">
              <Square size={13} className="text-slate-400" />
              <span className="font-mono text-slate-700">{formatNumber(property.area, lang)}</span> {t.sft}
            </span>
          </div>

          {/* Price Tag */}
          <div className="text-right">
            <div className="flex items-center justify-end gap-1">
              <span className="text-lg md:text-xl font-extrabold text-primary-700 font-mono">
                {formatPrice(property.price, lang)}
              </span>
              <span className="text-xs text-slate-400 font-semibold lowercase">{t.perMonth}</span>
            </div>
            {property.isNegotiable ? (
              <span className="inline-block text-[10px] bg-primary-50 text-primary-700 font-bold px-1.5 py-0.5 rounded-sm border border-primary-100/60 mt-0.5">
                {t.negotiable}
              </span>
            ) : (
              <span className="inline-block text-[10px] bg-slate-50 text-slate-400 font-semibold px-1.5 py-0.5 rounded-sm border border-slate-100 mt-0.5">
                {t.fixedPrice}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
