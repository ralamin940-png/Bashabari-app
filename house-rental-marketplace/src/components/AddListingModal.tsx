import React, { useState } from 'react';
import { PropertyListing, User, PropertyCategory } from '../types';
import { PROPERTY_CATEGORIES } from '../mockData';
import { 
  Language, translations, formatNumber, translateCategory, translateLocation, BANGLADESH_DISTRICTS 
} from '../translations';
import { X, Plus, Info, Check, Sparkles, Upload } from 'lucide-react';

interface AddListingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onAddListing: (newListing: PropertyListing) => void;
  lang: Language;
}

// Preset working real estate Unsplash URLs that users can pick with 1-click
const PRESET_REAL_ESTATE_IMAGES = [
  { id: 'img1', name: 'Apartment Exterior', url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop&q=80' },
  { id: 'img2', name: 'Luxury Duplex', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80' },
  { id: 'img3', name: 'Cozy Bedroom', url: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800&auto=format&fit=crop&q=80' },
  { id: 'img4', name: 'Modern Living Room', url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format&fit=crop&q=80' },
  { id: 'img5', name: 'Modular Kitchen', url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=80' },
  { id: 'img6', name: 'Spacious Dinning', url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop&q=80' },
];

export default function AddListingModal({
  isOpen,
  onClose,
  currentUser,
  onAddListing,
  lang,
}: AddListingModalProps) {
  const t = translations[lang];

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PropertyCategory>('Apartment');
  const [location, setLocation] = useState('Dhaka');
  const [address, setAddress] = useState('');
  const [landlordPhone, setLandlordPhone] = useState(currentUser.phone || '');
  const [price, setPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('3');
  const [bathrooms, setBathrooms] = useState('3');
  const [area, setArea] = useState('');
  const [availableFrom, setAvailableFrom] = useState('');
  const [isNegotiable, setIsNegotiable] = useState(true);
  const [description, setDescription] = useState('');
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [selectedPresetImages, setSelectedPresetImages] = useState<string[]>([
    PRESET_REAL_ESTATE_IMAGES[0].url, // default selection to ensure at least one image
  ]);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleTogglePresetImage = (url: string) => {
    setSelectedPresetImages((prev) => {
      if (prev.includes(url)) {
        // Keep at least one image
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== url);
      } else {
        return [...prev, url];
      }
    });
  };

  const handleAddCustomImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customImageUrl.trim()) return;

    if (!customImageUrl.startsWith('http://') && !customImageUrl.startsWith('https://') && !customImageUrl.startsWith('data:image')) {
      const urlError = lang === 'en' 
        ? 'Please enter a valid URL starting with http:// or https://'
        : 'অনুগ্রহ করে http:// বা https:// দিয়ে শুরু হওয়া সঠিক ছবি ইউআরএল দিন';
      setError(urlError);
      return;
    }

    setSelectedPresetImages((prev) => [...prev, customImageUrl.trim()]);
    setCustomImageUrl('');
    setError('');
  };

  const handleRemoveImage = (indexToRemove: number) => {
    if (selectedPresetImages.length === 1) {
      const imgError = lang === 'en'
        ? 'You must have at least one image for your listing'
        : 'বিজ্ঞাপনে অন্তত একটি ছবি অবশ্যই থাকতে হবে';
      setError(imgError);
      return;
    }
    setSelectedPresetImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Gallery photo upload handler
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      files.forEach((file: any) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            setSelectedPresetImages((prev) => [...prev, reader.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Field Validations
    if (!title.trim() || !address.trim() || !price || !area || !availableFrom || !description.trim() || !landlordPhone.trim()) {
      setError(t.requiredFieldsErr);
      return;
    }

    // Phone number is mandatory and must be validated
    if (!/^01[3-9]\d{8}$/.test(landlordPhone.replace(/[- ]/g, ''))) {
      setError(t.invalidPhoneErr);
      return;
    }

    const priceNum = Number(price);
    const areaNum = Number(area);
    const bedsNum = Number(bedrooms);
    const bathsNum = Number(bathrooms);

    if (isNaN(priceNum) || priceNum <= 0) {
      const pError = lang === 'en'
        ? 'Please enter a valid rental price greater than 0'
        : 'অনুগ্রহ করে ০ থেকে বড় সঠিক ভাড়ার পরিমাণ লিখুন';
      setError(pError);
      return;
    }

    if (isNaN(areaNum) || areaNum <= 0) {
      const aError = lang === 'en'
        ? 'Please enter a valid built area (sq ft) greater than 0'
        : 'অনুগ্রহ করে ০ থেকে বড় সঠিক স্কয়ার ফিট পরিমাণ লিখুন';
      setError(aError);
      return;
    }

    const newListing: PropertyListing = {
      id: 'p_' + Date.now(),
      landlordId: currentUser.id,
      landlordName: currentUser.name,
      landlordPhone: landlordPhone.trim(),
      title: title.trim(),
      description: description.trim(),
      price: priceNum,
      location: location,
      address: address.trim(),
      bedrooms: bedsNum,
      bathrooms: bathsNum,
      area: areaNum,
      images: selectedPresetImages,
      createdAt: new Date().toISOString(),
      availableFrom: availableFrom,
      category: category,
      isNegotiable: isNegotiable,
      featured: false,
    };

    onAddListing(newListing);
    onClose();
  };

  return (
    <div id="add-listing-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 md:p-6 overflow-y-auto animate-fade-in text-left">
      <div 
        id="add-listing-modal-container"
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header decoration */}
        <div className="h-2 bg-gradient-to-r from-primary-600 to-primary-500 w-full shrink-0" />

        {/* Close Button */}
        <button 
          id="btn-close-add-listing"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors p-1 bg-slate-50 hover:bg-slate-100 rounded-full cursor-pointer z-10"
        >
          <X size={18} />
        </button>

        <div className="px-6 py-4 border-b border-slate-100 shrink-0">
          <h2 id="add-listing-title" className="text-xl font-extrabold text-slate-800 flex items-center gap-2 font-sans">
            <Sparkles size={20} className="text-amber-500" />
            {t.postAdTitle}
          </h2>
          <p className="text-slate-500 text-xs mt-0.5 font-sans">{t.postAdSubtitle}</p>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-6 space-y-6">
          {error && (
            <div id="add-listing-error-msg" className="p-3 bg-rose-50 text-rose-600 rounded-lg text-xs font-semibold border border-rose-100 font-sans">
              {error}
            </div>
          )}

          {/* Section 1: Basic Info */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-sans">{t.generalInfo}</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1.5 font-sans">{t.propertyTitleLabel}</label>
                <input
                  id="listing-input-title"
                  type="text"
                  required
                  placeholder={t.propertyTitlePlaceholder}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 font-sans"
                />
              </div>

              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1.5 font-sans">{t.categoryLabel}</label>
                <select
                  id="listing-select-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PropertyCategory)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 cursor-pointer font-sans"
                >
                  {PROPERTY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {translateCategory(cat, lang)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1.5 font-sans">{t.locationAreaLabel} *</label>
                <select
                  id="listing-select-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 cursor-pointer font-sans text-slate-800"
                >
                  {BANGLADESH_DISTRICTS.map((dist) => (
                    <option key={dist} value={dist}>
                      {translateLocation(dist, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1.5 font-sans">{t.streetAddressLabel} *</label>
                <input
                  id="listing-input-address"
                  type="text"
                  required
                  placeholder={t.streetAddressPlaceholder}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 font-sans text-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1.5 font-sans">
                  {t.phoneNumber} * <span className="text-[10px] text-red-500 font-medium font-sans">({t.mandatoryPhoneMsg})</span>
                </label>
                <input
                  id="listing-input-phone"
                  type="tel"
                  required
                  placeholder="e.g. 01712345678"
                  value={landlordPhone}
                  onChange={(e) => setLandlordPhone(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 font-sans text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Metrics and Pricing */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-sans">{t.pricingSpecs}</h4>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-sans">
              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1.5">{t.monthlyRentLabel}</label>
                <input
                  id="listing-input-price"
                  type="number"
                  required
                  placeholder={t.rentPlaceholder}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600"
                />
              </div>

              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1.5">{t.builtAreaLabel}</label>
                <input
                  id="listing-input-area"
                  type="number"
                  required
                  placeholder={t.builtAreaPlaceholder}
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600"
                />
              </div>

              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1.5">{t.bedroomsLabel}</label>
                <select
                  id="listing-select-beds"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 cursor-pointer"
                >
                  {['0', '1', '2', '3', '4', '5'].map((num) => (
                    <option key={num} value={num}>
                      {num === '0' ? t.noneCommercial : `${formatNumber(num, lang)} ${t.beds}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1.5">{t.bathroomsLabel}</label>
                <select
                  id="listing-select-baths"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 cursor-pointer"
                >
                  {['1', '2', '3', '4', '5'].map((num) => (
                    <option key={num} value={num}>
                      {formatNumber(num, lang)} {t.bathsCount}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center font-sans">
              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1.5">{t.availableFromLabel}</label>
                <input
                  id="listing-input-date"
                  type="date"
                  required
                  value={availableFrom}
                  onChange={(e) => setAvailableFrom(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 cursor-pointer animate-none"
                />
              </div>

              <div className="pt-5 flex items-center">
                <label className="relative flex items-center gap-2.5 cursor-pointer">
                  <input
                    id="listing-checkbox-negotiable"
                    type="checkbox"
                    checked={isNegotiable}
                    onChange={(e) => setIsNegotiable(e.target.checked)}
                    className="w-4 h-4 text-primary-600 border-slate-300 rounded-sm focus:ring-primary-500 focus:ring-2"
                  />
                  <span className="text-slate-700 text-sm font-semibold select-none">{t.rentNegotiableLabel}</span>
                </label>
              </div>
            </div>
          </div>

          {/* Section 3: Images */}
          <div className="space-y-4">
            <div className="flex items-center justify-between font-sans">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.propertyVisuals}</h4>
              <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                <Info size={11} /> {t.selectPresetLabel}
              </span>
            </div>

            {/* Selected Images List */}
            <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl font-sans text-left">
              <span className="block text-slate-600 text-xs font-semibold mb-2">{t.selectedPhotoList} ({formatNumber(selectedPresetImages.length, lang)}):</span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {selectedPresetImages.map((imgUrl, index) => (
                  <div key={index} className="relative aspect-video bg-slate-200 rounded-lg overflow-hidden group border border-slate-300/30">
                    <img src={imgUrl} alt="Listing preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full shadow-xs hover:bg-red-600 transition-colors cursor-pointer"
                      title="Remove"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Presets Grid */}
            <div className="font-sans text-left">
              <span className="block text-slate-600 text-xs font-semibold mb-2">{t.clickSelectPreset}</span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {PRESET_REAL_ESTATE_IMAGES.map((item) => {
                  const isSelected = selectedPresetImages.includes(item.url);
                  return (
                    <button
                      key={item.id}
                      id={`preset-img-btn-${item.id}`}
                      type="button"
                      onClick={() => handleTogglePresetImage(item.url)}
                      className={`relative aspect-video rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        isSelected 
                          ? 'border-primary-600 shadow-sm opacity-100 scale-[1.02]' 
                          : 'border-slate-200 opacity-60 hover:opacity-90 hover:scale-[1.01]'
                      }`}
                      title={item.name}
                    >
                      <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                      {isSelected && (
                        <span className="absolute bottom-1 right-1 bg-primary-600 text-white p-0.5 rounded-full">
                          <Check size={8} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Gallery Upload Option */}
            <div className="bg-primary-50/50 border border-primary-100 rounded-xl p-4 font-sans text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <span className="block text-slate-800 text-xs font-bold">{t.uploadFromGallery}</span>
                <span className="block text-slate-500 text-[10px] mt-0.5">Upload photos directly from your phone gallery or computer</span>
              </div>
              <label className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white py-2 px-4 rounded-lg text-xs font-semibold shadow-xs cursor-pointer hover:shadow-md transition-all self-start sm:self-auto">
                <Upload size={14} />
                <span>{t.uploadFromGallery}</span>
                <input
                  id="listing-gallery-file-input"
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </label>
            </div>

            {/* Custom URL addition */}
            <div className="flex gap-2 font-sans">
              <input
                id="listing-input-custom-image"
                type="text"
                placeholder={t.pasteCustomUrlPlaceholder}
                value={customImageUrl}
                onChange={(e) => setCustomImageUrl(e.target.value)}
                className="flex-1 px-3.5 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
              />
              <button
                id="btn-listing-add-image-url"
                type="button"
                onClick={handleAddCustomImage}
                className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 hover:border-slate-300 text-slate-700 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer"
              >
                <Plus size={12} />
                {t.addUrlBtn}
              </button>
            </div>
          </div>

          {/* Section 4: Description */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-sans">{t.descAndDetails}</h4>
            
            <div className="font-sans">
              <label className="block text-slate-700 text-xs font-semibold mb-1.5">{t.descriptionLabel}</label>
              <textarea
                id="listing-textarea-description"
                rows={4}
                required
                placeholder={t.descPlaceholder}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 text-left"
              />
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0 font-sans">
            <button
              id="btn-listing-cancel"
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 font-semibold rounded-lg text-sm transition-colors cursor-pointer"
            >
              {t.cancelBtn}
            </button>
            <button
              id="btn-listing-submit"
              type="submit"
              className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg text-sm transition-colors duration-150 shadow-xs hover:shadow-md cursor-pointer"
            >
              {t.publishAdBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
