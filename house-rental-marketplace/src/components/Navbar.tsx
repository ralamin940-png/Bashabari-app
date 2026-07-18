import React from 'react';
import { User } from '../types';
import { Home, MessageSquare, Shield, LogOut, User as UserIcon, Plus, Globe } from 'lucide-react';
import { Language, translations } from '../translations';

interface NavbarProps {
  currentUser: User | null;
  activeTab: 'explore' | 'dashboard' | 'chats' | 'profile';
  setActiveTab: (tab: 'explore' | 'dashboard' | 'chats' | 'profile') => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenAddListing: () => void;
  lang: Language;
  setLang: (lang: Language) => void;
}

export default function Navbar({
  currentUser,
  activeTab,
  setActiveTab,
  onOpenAuth,
  onLogout,
  onOpenAddListing,
  lang,
  setLang,
}: NavbarProps) {
  const t = translations[lang];

  const handlePostAdClick = () => {
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    if (currentUser.role !== 'landlord') {
      const errMsg = lang === 'en' 
        ? 'Only registered Landlords can post properties. Please sign out and sign up as a Landlord!'
        : 'শুধুমাত্র নিবন্ধিত বাড়ির মালিকরা বাসা বিজ্ঞাপন দিতে পারবেন। অনুগ্রহ করে লগআউট করে বাড়ির মালিক হিসেবে অ্যাকাউন্ট খুলুন!';
      alert(errMsg);
      return;
    }
    onOpenAddListing();
  };

  return (
    <header id="main-app-navbar" className="sticky top-0 z-40 w-full bg-white border-b border-slate-100 shadow-xs shrink-0">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <button
          id="btn-nav-logo"
          onClick={() => setActiveTab('explore')}
          className="flex items-center gap-2 group text-left cursor-pointer"
        >
          <span className="bg-primary-600 text-white p-2 rounded-xl group-hover:bg-primary-700 transition-colors shadow-xs">
            <Home size={20} className="transition-transform group-hover:scale-110" />
          </span>
          <div>
            <span className="block text-base md:text-lg font-black tracking-tight text-slate-800 font-sans">
              BASHA<span className="text-primary-600">BARI</span>
            </span>
            <span className="block text-[10px] text-slate-400 font-semibold uppercase tracking-widest mt-[-2px]">
              {t.logoSubtitle}
            </span>
          </div>
        </button>

        {/* Navigation Tabs (Desktop) */}
        <nav className="hidden md:flex items-center gap-1">
          <button
            id="tab-btn-explore"
            onClick={() => setActiveTab('explore')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'explore'
                ? 'bg-primary-50 text-primary-700 font-bold'
                : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            {t.exploreHouses}
          </button>

          <button
            id="tab-btn-chats"
            onClick={() => {
              if (!currentUser) {
                onOpenAuth();
              } else {
                setActiveTab('chats');
              }
            }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'chats'
                ? 'bg-primary-50 text-primary-700 font-bold'
                : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <MessageSquare size={15} />
            {t.messages}
          </button>

          <button
            id="tab-btn-dashboard"
            onClick={() => {
              if (!currentUser) {
                onOpenAuth();
              } else {
                setActiveTab('dashboard');
              }
            }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'dashboard'
                ? 'bg-primary-50 text-primary-700 font-bold'
                : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Shield size={14} />
            {t.dashboard}
          </button>
        </nav>

        {/* Actions panel */}
        <div className="flex items-center gap-3">
          {/* Language Toggle (Bangla / English) */}
          <div className="relative">
            <button
              id="btn-language-toggle"
              onClick={() => {
                setLang(lang === 'en' ? 'bn' : 'en');
              }}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 py-1.5 px-2.5 rounded-lg border border-slate-100 hover:border-slate-200 bg-slate-50/50 transition-all cursor-pointer font-semibold"
            >
              <Globe size={13} className="text-slate-400" />
              {lang === 'en' ? 'বাংলা' : 'English'}
            </button>
          </div>

          {/* Post Ad Button */}
          <button
            id="btn-nav-post-ad"
            type="button"
            onClick={handlePostAdClick}
            className="flex items-center justify-center gap-1.5 bg-primary-600 hover:bg-primary-700 text-white py-2 px-3.5 rounded-xl text-xs font-bold transition-all shadow-xs hover:shadow-md cursor-pointer shrink-0"
          >
            <Plus size={14} />
            <span>{t.postAd}</span>
          </button>

          {/* Auth Button / Profile Indicator */}
          {currentUser ? (
            <div id="nav-user-profile" className="flex items-center gap-2.5 pl-2.5 border-l border-slate-100 shrink-0">
              <button
                id="btn-nav-profile-tab"
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-2 text-left cursor-pointer p-1 rounded-xl transition-all ${
                  activeTab === 'profile' ? 'bg-primary-50 ring-2 ring-primary-500/20' : 'hover:bg-slate-50'
                }`}
                title={t.myAccount}
              >
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover border border-primary-100 shrink-0"
                />
                <div className="hidden lg:block">
                  <span className="block text-xs font-bold text-slate-700 truncate max-w-[100px]">
                    {currentUser.name}
                  </span>
                  <span className="block text-[9px] font-bold text-slate-400 capitalize">
                    {currentUser.role === 'landlord' ? t.landlord : t.tenant}
                  </span>
                </div>
              </button>
              <button
                id="btn-nav-logout"
                onClick={onLogout}
                className="text-slate-400 hover:text-rose-600 p-1.5 hover:bg-rose-50 rounded-full transition-colors cursor-pointer"
                title={t.logout}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              id="btn-nav-login"
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 text-xs text-primary-700 font-extrabold hover:text-primary-800 py-2 px-3 bg-primary-50 hover:bg-primary-100 rounded-xl transition-all cursor-pointer"
            >
              <UserIcon size={14} />
              {t.login}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Navigation Row */}
      <div className="md:hidden flex border-t border-slate-100 bg-white items-center justify-around text-center h-12 shrink-0">
        <button
          id="tab-btn-mobile-explore"
          onClick={() => setActiveTab('explore')}
          className={`flex flex-col items-center justify-center flex-1 h-full text-[10px] font-bold transition-colors cursor-pointer ${
            activeTab === 'explore' ? 'text-primary-600 bg-primary-50/15' : 'text-slate-500'
          }`}
        >
          <Home size={15} className="mb-0.5" />
          {t.exploreHouses}
        </button>

        <button
          id="tab-btn-mobile-chats"
          onClick={() => {
            if (!currentUser) {
              onOpenAuth();
            } else {
              setActiveTab('chats');
            }
          }}
          className={`flex flex-col items-center justify-center flex-1 h-full text-[10px] font-bold transition-colors cursor-pointer ${
            activeTab === 'chats' ? 'text-primary-600 bg-primary-50/15' : 'text-slate-500'
          }`}
        >
          <MessageSquare size={15} className="mb-0.5" />
          {t.messages}
        </button>

        <button
          id="tab-btn-mobile-dashboard"
          onClick={() => {
            if (!currentUser) {
              onOpenAuth();
            } else {
              setActiveTab('dashboard');
            }
          }}
          className={`flex flex-col items-center justify-center flex-1 h-full text-[10px] font-bold transition-colors cursor-pointer ${
            activeTab === 'dashboard' ? 'text-primary-600 bg-primary-50/15' : 'text-slate-500'
          }`}
        >
          <Shield size={14} className="mb-0.5" />
          {t.dashboard}
        </button>

        <button
          id="tab-btn-mobile-profile"
          onClick={() => {
            if (!currentUser) {
              onOpenAuth();
            } else {
              setActiveTab('profile');
            }
          }}
          className={`flex flex-col items-center justify-center flex-1 h-full text-[10px] font-bold transition-colors cursor-pointer ${
            activeTab === 'profile' ? 'text-primary-600 bg-primary-50/15' : 'text-slate-500'
          }`}
        >
          <UserIcon size={14} className="mb-0.5" />
          {t.myAccount}
        </button>
      </div>
    </header>
  );
}
