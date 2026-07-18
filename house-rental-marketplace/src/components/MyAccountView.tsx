import React, { useState } from 'react';
import { User } from '../types';
import { Language, translations } from '../translations';
import { User as UserIcon, MapPin, Phone, Mail, Camera, Save, CheckCircle, Upload } from 'lucide-react';

interface MyAccountViewProps {
  currentUser: User;
  onUpdateProfile: (updatedUser: User) => void;
  lang: Language;
}

export default function MyAccountView({
  currentUser,
  onUpdateProfile,
  lang,
}: MyAccountViewProps) {
  const t = translations[lang];

  const [name, setName] = useState(currentUser.name || '');
  const [address, setAddress] = useState((currentUser as any).address || '');
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl || '');
  const [showSuccess, setShowSuccess] = useState(false);

  // Profile photo upload from phone gallery/file explorer
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setAvatarUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updatedUser: User = {
      ...currentUser,
      name: name.trim(),
      phone: phone.trim(),
      avatarUrl: avatarUrl,
      address: address.trim(),
    } as any;

    onUpdateProfile(updatedUser);
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
    }, 3500);
  };

  return (
    <div id="my-account-container" className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden animate-fade-in text-left">
      {/* Visual Top Accent Banner */}
      <div className="h-32 bg-gradient-to-r from-primary-600 to-primary-500 relative flex items-end px-6 pb-4">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
      </div>

      <div className="px-6 md:px-8 pb-8 -mt-12 relative z-10">
        <form onSubmit={handleSave} className="space-y-6">
          
          {/* Avatar / Photo Uploader Unit */}
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 pb-4 border-b border-slate-100">
            <div className="relative group w-24 h-24 rounded-full border-4 border-white bg-slate-100 shadow-md overflow-hidden shrink-0">
              <img
                src={avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
                alt={name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <label 
                htmlFor="profile-gallery-upload"
                className="absolute inset-0 bg-black/45 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white"
              >
                <Camera size={20} />
              </label>
              <input
                id="profile-gallery-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
              />
            </div>

            <div className="flex-1 space-y-1 text-left font-sans">
              <h3 className="text-lg font-extrabold text-slate-800">{t.myAccount}</h3>
              <p className="text-slate-500 text-xs">{t.editProfile}</p>
              
              <div className="pt-2 flex items-center gap-2">
                <label 
                  htmlFor="profile-gallery-upload" 
                  className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 py-1 px-2.5 rounded-lg text-xs font-semibold border border-slate-200 cursor-pointer transition-colors"
                >
                  <Upload size={12} />
                  <span>{t.uploadFromGallery}</span>
                </label>
              </div>
            </div>
          </div>

          {/* Alert Success Confirmation */}
          {showSuccess && (
            <div id="profile-success-alert" className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2.5 font-sans animate-pulse">
              <CheckCircle size={18} className="text-emerald-600 shrink-0" />
              <span>{t.profileUpdated}</span>
            </div>
          )}

          {/* Form Rows */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-sans">
            <div>
              <label className="block text-slate-600 text-xs font-bold mb-1.5 flex items-center gap-1">
                <UserIcon size={13} className="text-slate-400" />
                {lang === 'en' ? 'Full Name' : 'পূর্ণ নাম'} *
              </label>
              <input
                id="profile-input-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 font-sans"
              />
            </div>

            <div>
              <label className="block text-slate-600 text-xs font-bold mb-1.5 flex items-center gap-1">
                <Mail size={13} className="text-slate-400" />
                {lang === 'en' ? 'Email Address' : 'ইমেইল ঠিকানা'}
              </label>
              <input
                id="profile-input-email"
                type="email"
                disabled
                value={currentUser.email}
                className="w-full px-3.5 py-2.5 border border-slate-100 bg-slate-50 rounded-xl text-sm text-slate-500 cursor-not-allowed font-sans"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Email address cannot be changed</span>
            </div>

            <div>
              <label className="block text-slate-600 text-xs font-bold mb-1.5 flex items-center gap-1">
                <Phone size={13} className="text-slate-400" />
                {lang === 'en' ? 'Mobile Number' : 'মোবাইল নম্বর'} *
              </label>
              <input
                id="profile-input-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 font-sans"
              />
            </div>

            <div>
              <label className="block text-slate-600 text-xs font-bold mb-1.5 flex items-center gap-1">
                <MapPin size={13} className="text-slate-400" />
                {t.address}
              </label>
              <input
                id="profile-input-address"
                type="text"
                placeholder={t.addressPlaceholder}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 font-sans"
              />
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end font-sans">
            <button
              id="btn-save-profile"
              type="submit"
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 px-6 rounded-xl text-sm shadow-xs hover:shadow-md transition-all cursor-pointer"
            >
              <Save size={16} />
              {t.btnSaveProfile}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
