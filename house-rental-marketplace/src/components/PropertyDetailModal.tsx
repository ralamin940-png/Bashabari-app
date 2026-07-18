import React, { useState } from 'react';
import { PropertyListing, User } from '../types';
import { 
  Language, translations, formatNumber, formatPrice, translateCategory, translateLocation 
} from '../translations';
import { 
  X, MapPin, BedDouble, Bath, Square, Calendar, 
  Phone, MessageSquare, Info, ShieldCheck, ArrowLeft, ArrowRight, Heart 
} from 'lucide-react';

interface PropertyDetailModalProps {
  property: PropertyListing;
  onClose: () => void;
  currentUser: User | null;
  onStartChat: (property: PropertyListing) => void;
  isBookmarked: boolean;
  onToggleBookmark: (propertyId: string) => void;
  onOpenAuth: () => void;
  lang: Language;
}

export default function PropertyDetailModal({
  property,
  onClose,
  currentUser,
  onStartChat,
  isBookmarked,
  onToggleBookmark,
  onOpenAuth,
  lang,
}: PropertyDetailModalProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const t = translations[lang];

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % property.images.length);
  };

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + property.images.length) % property.images.length);
  };

  const handleContactAction = () => {
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    onStartChat(property);
  };

  const getAvailableDate = () => {
    const d = new Date(property.availableFrom);
    if (lang === 'en') {
      return d.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
        day: 'numeric',
      });
    } else {
      const monthsBN = [
        'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
        'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
      ];
      const day = formatNumber(d.getDate(), lang);
      const month = monthsBN[d.getMonth()];
      const year = formatNumber(d.getFullYear(), lang);
      return `${day} ${month}, ${year}`;
    }
  };

  return (
    <div id="detail-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 md:p-6 overflow-y-auto animate-fade-in">
      <div 
        id="detail-modal-container"
        className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden my-8 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header/Title and Close Button */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-primary-700 bg-primary-50 px-2.5 py-0.5 rounded-full border border-primary-100/50">
              {translateCategory(property.category, lang)}
            </span>
            {property.featured && (
              <span className="text-[10px] uppercase font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100 font-sans">
                {t.featured}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              id="detail-bookmark-btn"
              onClick={() => onToggleBookmark(property.id)}
              className={`p-2 rounded-full border transition-all cursor-pointer ${
                isBookmarked 
                  ? 'bg-rose-50 border-rose-200 text-rose-500 hover:bg-rose-100' 
                  : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-rose-500 hover:bg-white'
              }`}
              title={isBookmarked ? 'Remove' : 'Bookmark'}
            >
              <Heart size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>
            <button 
              id="btn-close-detail"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="overflow-y-auto flex-1 p-6 space-y-6">
          {/* Main Title & General Pricing */}
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="text-left">
              <h2 id="detail-title" className="text-xl md:text-2xl font-extrabold text-slate-800 leading-snug font-sans">
                {property.title}
              </h2>
              <div className="flex items-center gap-1 text-slate-500 text-sm mt-1.5 font-medium">
                <MapPin size={15} className="text-primary-600 shrink-0" />
                <span>{property.address}</span>
              </div>
            </div>

            <div className="shrink-0 flex flex-col md:items-end items-start bg-slate-50 md:bg-transparent p-3.5 md:p-0 rounded-xl">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-sans">{t.monthlyBudget}</span>
              <div className="flex items-baseline gap-1">
                <span id="detail-price" className="text-2xl md:text-3xl font-extrabold text-primary-700 font-mono">
                  {formatPrice(property.price, lang)}
                </span>
                <span className="text-sm text-slate-500 font-semibold">{t.perMonth}</span>
              </div>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-md mt-1 inline-block ${
                property.isNegotiable 
                  ? 'bg-primary-50 text-primary-700 border border-primary-100' 
                  : 'bg-slate-100 text-slate-500'
              }`}>
                {property.isNegotiable ? t.negotiable : t.fixedPrice}
              </span>
            </div>
          </div>

          {/* Photo Gallery Panel */}
          <div id="detail-gallery-carousel" className="relative h-64 md:h-96 rounded-xl bg-slate-100 overflow-hidden shadow-xs shrink-0 group">
            <img
              src={property.images[activeImageIndex] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1000&auto=format&fit=crop&q=80'}
              alt={`${property.title} - view ${activeImageIndex + 1}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-all duration-300"
            />
            
            {/* Gallery Navigation Arrows (only if more than 1 image) */}
            {property.images.length > 1 && (
              <>
                <button
                  id="gallery-btn-prev"
                  onClick={handlePrevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-800 p-2.5 rounded-full shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
                >
                  <ArrowLeft size={16} />
                </button>
                <button
                  id="gallery-btn-next"
                  onClick={handleNextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-800 p-2.5 rounded-full shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
                >
                  <ArrowRight size={16} />
                </button>

                {/* Dot Index Indicators */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10 bg-slate-950/40 px-3 py-1.5 rounded-full backdrop-blur-xs">
                  {property.images.map((_, idx) => (
                    <button
                      key={idx}
                      id={`gallery-dot-${idx}`}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                        idx === activeImageIndex ? 'bg-white w-4' : 'bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Core Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 border border-slate-100 p-4 rounded-xl">
            {property.bedrooms > 0 ? (
              <div className="flex flex-col items-center justify-center p-3 text-center bg-white rounded-lg border border-slate-100">
                <BedDouble size={20} className="text-primary-600 mb-1" />
                <span className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider font-sans">{t.bedrooms}</span>
                <span className="text-sm font-extrabold text-slate-800 font-sans">{formatNumber(property.bedrooms, lang)} {t.beds}</span>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-3 text-center bg-white rounded-lg border border-slate-100">
                <Info size={20} className="text-primary-600 mb-1" />
                <span className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider font-sans">Usage</span>
                <span className="text-sm font-extrabold text-slate-800 font-sans">{t.noneCommercial}</span>
              </div>
            )}

            <div className="flex flex-col items-center justify-center p-3 text-center bg-white rounded-lg border border-slate-100">
              <Bath size={20} className="text-primary-600 mb-1" />
              <span className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider font-sans">{t.bathroomsLabel}</span>
              <span className="text-sm font-extrabold text-slate-800 font-sans">{formatNumber(property.bathrooms, lang)} {t.baths}</span>
            </div>

            <div className="flex flex-col items-center justify-center p-3 text-center bg-white rounded-lg border border-slate-100">
              <Square size={18} className="text-primary-600 mb-1" />
              <span className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider font-sans">{t.builtAreaLabel}</span>
              <span className="text-sm font-extrabold text-slate-800 font-mono">{formatNumber(property.area, lang)} {t.sft}</span>
            </div>

            <div className="flex flex-col items-center justify-center p-3 text-center bg-white rounded-lg border border-slate-100">
              <Calendar size={18} className="text-primary-600 mb-1" />
              <span className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider font-sans">{t.availableFromLabel}</span>
              <span className="text-sm font-bold text-slate-800 font-sans">
                {getAvailableDate()}
              </span>
            </div>
          </div>

          {/* Description Section */}
          <div className="space-y-2.5">
            <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider text-left font-sans">{t.aboutProperty}</h4>
            <div className="text-slate-600 text-sm leading-relaxed space-y-3 bg-white p-5 border border-slate-100 rounded-xl text-left font-sans">
              {property.description.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>

          {/* Amenities & Security Seals */}
          <div className="space-y-2.5">
            <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider text-left font-sans">{t.listingDetails}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left">
              <div className="flex items-center gap-3 p-3.5 bg-slate-50 border border-slate-100/70 rounded-xl text-slate-700 text-sm font-sans">
                <span className="w-2 h-2 rounded-full bg-primary-600" />
                <span>{t.waterSupplyLabel}</span>
              </div>
              <div className="flex items-center gap-3 p-3.5 bg-slate-50 border border-slate-100/70 rounded-xl text-slate-700 text-sm font-sans">
                <span className="w-2 h-2 rounded-full bg-primary-600" />
                <span>{t.electricityLabel}</span>
              </div>
              <div className="flex items-center gap-3 p-3.5 bg-slate-50 border border-slate-100/70 rounded-xl text-slate-700 text-sm font-sans">
                <span className="w-2 h-2 rounded-full bg-primary-600" />
                <span>{t.gasTypeLabel}</span>
              </div>
              <div className="flex items-center gap-3 p-3.5 bg-slate-50 border border-slate-100/70 rounded-xl text-slate-700 text-sm font-sans">
                <span className="w-2 h-2 rounded-full bg-primary-600" />
                <span>{t.securityLabel}</span>
              </div>
            </div>
          </div>

          {/* Map Location placeholder */}
          <div className="space-y-2.5">
            <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider text-left font-sans">{t.propertyLocation}</h4>
            <div className="h-44 bg-slate-100 border border-slate-200 rounded-xl relative flex flex-col items-center justify-center overflow-hidden">
              <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px]" />
              <div className="absolute top-1/4 left-1/3 w-full h-[2px] bg-slate-200 rotate-12" />
              <div className="absolute top-2/3 left-0 w-full h-[3px] bg-slate-200 -rotate-6" />
              <div className="absolute top-0 left-1/2 w-[2px] h-full bg-slate-200" />
              <div className="absolute top-1/3 left-1/4 w-12 h-12 rounded-full border-4 border-primary-500/10 bg-primary-500/20 animate-pulse" />
              
              <div className="relative z-10 flex flex-col items-center text-center p-4">
                <MapPin size={28} className="text-primary-600 drop-shadow-md mb-1.5" />
                <span className="text-xs font-extrabold text-slate-800 font-sans">{property.address}</span>
                <span className="text-[10px] text-slate-400 font-semibold mt-0.5 font-sans">{t.approxArea}</span>
              </div>
            </div>
          </div>

          {/* Landlord Card & Contact Actions panel */}
          <div className="p-5 border-2 border-primary-100 bg-primary-50/40 rounded-xl md:flex md:items-center md:justify-between gap-6 shrink-0 text-left">
            <div className="flex items-center gap-4 mb-4 md:mb-0">
              <img
                src={property.landlordId === 'l1' ? 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80' : 
                     property.landlordId === 'l2' ? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80' :
                     property.landlordId === 'l3' ? 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80' :
                     property.landlordId === 'l4' ? 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150&auto=format&fit=crop&q=80' :
                     'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={property.landlordName}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-full object-cover border-2 border-primary-200 shrink-0"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <h5 id="detail-landlord-name" className="text-sm font-bold text-slate-800 font-sans">{property.landlordName}</h5>
                  <span className="flex items-center gap-0.5 bg-primary-100 text-primary-800 text-[10px] font-bold px-1.5 py-0.5 rounded-sm font-sans">
                    <ShieldCheck size={10} /> {t.verifiedOwner}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 font-sans">{t.hostingOnMarketplace}</p>
                <p className="text-xs font-mono font-semibold text-slate-600 mt-1">{formatNumber(property.landlordPhone, lang)}</p>
              </div>
            </div>

            <div className="flex gap-2.5 shrink-0 w-full md:w-auto">
              {/* In-app secure Chat Action */}
              <button
                id="btn-detail-start-chat"
                type="button"
                onClick={handleContactAction}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 py-3 px-5 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl text-sm transition-all duration-150 shadow-xs hover:shadow-md cursor-pointer font-sans"
              >
                <MessageSquare size={16} />
                {t.directMessage}
              </button>

              {/* Direct call Action */}
              <a
                id="btn-detail-direct-call"
                href={`tel:${property.landlordPhone}`}
                onClick={(e) => {
                  if (!currentUser) {
                    e.preventDefault();
                    onOpenAuth();
                  }
                }}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 py-3 px-5 border border-primary-200 bg-white hover:bg-primary-50 text-primary-700 font-semibold rounded-xl text-sm transition-colors cursor-pointer font-sans"
              >
                <Phone size={16} />
                {t.directCall}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
