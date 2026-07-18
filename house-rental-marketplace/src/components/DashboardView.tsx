import React from 'react';
import { User, PropertyListing, Conversation } from '../types';
import { 
  Language, translations, formatNumber, formatPrice, translateLocation 
} from '../translations';
import { 
  Plus, CheckCircle, Trash2, Eye, ShieldCheck, 
  MapPin, BedDouble, Bath, Square, Heart, MessageSquare, 
  TrendingUp, Home, ArrowUpRight
} from 'lucide-react';

interface DashboardViewProps {
  currentUser: User;
  listings: PropertyListing[];
  conversations: Conversation[];
  bookmarks: string[];
  onOpenAddListing: () => void;
  onDeleteListing: (listingId: string) => void;
  onViewPropertyDetails: (property: PropertyListing) => void;
  onOpenChatsTab: (conversationId?: string) => void;
  onRemoveBookmark: (propertyId: string) => void;
  lang: Language;
}

export default function DashboardView({
  currentUser,
  listings,
  conversations,
  bookmarks,
  onOpenAddListing,
  onDeleteListing,
  onViewPropertyDetails,
  onOpenChatsTab,
  onRemoveBookmark,
  lang,
}: DashboardViewProps) {
  const t = translations[lang];

  // Landlord Listings
  const landlordListings = listings.filter((l) => l.landlordId === currentUser.id);
  const landlordConversations = conversations.filter((c) => c.landlordId === currentUser.id);

  // Tenant Bookmarks
  const tenantBookmarkedListings = listings.filter((l) => bookmarks.includes(l.id));
  const tenantConversations = conversations.filter((c) => c.tenantId === currentUser.id);

  if (currentUser.role === 'landlord') {
    return (
      <div id="landlord-dashboard" className="space-y-6">
        {/* Welcome Block */}
        <div className="bg-slate-900 rounded-2xl p-6 md:p-8 text-white relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="relative z-10 space-y-1.5 text-left">
            <span className="text-primary-400 text-xs font-black uppercase tracking-widest flex items-center gap-1 font-sans">
              <ShieldCheck size={14} /> {t.landlordConsole}
            </span>
            <h2 className="text-xl md:text-2xl font-black font-sans">{t.welcomeName.replace('{name}', currentUser.name)}</h2>
            <p className="text-slate-300 text-xs md:text-sm font-sans">{t.landlordSubtitle}</p>
          </div>
          <button
            id="btn-dash-add-property"
            onClick={onOpenAddListing}
            className="relative z-10 flex items-center justify-center gap-1.5 bg-primary-600 hover:bg-primary-500 text-white py-3 px-5 rounded-xl text-sm font-extrabold shadow-lg hover:shadow-primary-700/20 active:scale-95 transition-all cursor-pointer self-start md:self-auto font-sans"
          >
            <Plus size={16} />
            {t.postNewAdBtn}
          </button>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-left font-sans">
          <div className="bg-white p-5 border border-slate-100 rounded-2xl shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">{t.activeAds}</span>
              <Home size={18} className="text-primary-600" />
            </div>
            <div id="metric-active-ads" className="text-2xl font-black text-slate-800 font-mono">
              {formatNumber(landlordListings.length, lang)}
            </div>
            <div className="text-[10px] text-slate-400 font-semibold mt-1 flex items-center gap-0.5">
              <TrendingUp size={10} className="text-emerald-500" /> {t.liveOnMarket}
            </div>
          </div>

          <div className="bg-white p-5 border border-slate-100 rounded-2xl shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">{t.adImpressions}</span>
              <Eye size={18} className="text-blue-500" />
            </div>
            <div id="metric-impressions" className="text-2xl font-black text-slate-800 font-mono">
              {formatNumber(landlordListings.length * 142, lang)}
            </div>
            <div className="text-[10px] text-slate-400 font-semibold mt-1">{t.simulatedViews}</div>
          </div>

          <div className="bg-white p-5 border border-slate-100 rounded-2xl shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">{t.inquiries}</span>
              <MessageSquare size={18} className="text-purple-500" />
            </div>
            <div id="metric-inquiries" className="text-2xl font-black text-slate-800 font-mono">
              {formatNumber(landlordConversations.length, lang)}
            </div>
            <div className="text-[10px] text-slate-400 font-semibold mt-1">{t.chatChannels}</div>
          </div>

          <div className="bg-white p-5 border border-slate-100 rounded-2xl shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">{t.verifiedRank}</span>
              <ShieldCheck size={18} className="text-emerald-500" />
            </div>
            <div id="metric-verified" className="text-lg font-black text-emerald-600 flex items-center gap-1 font-sans">
              {t.topOwner}
            </div>
            <div className="text-[10px] text-slate-400 font-semibold mt-1">{t.statusActive}</div>
          </div>
        </div>

        {/* Listings Section */}
        <div className="space-y-4 text-left">
          <h3 className="text-lg font-extrabold text-slate-800 font-sans">
            {t.yourActiveAds} ({formatNumber(landlordListings.length, lang)})
          </h3>
          
          {landlordListings.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-10 text-center flex flex-col items-center justify-center">
              <Home size={40} className="text-slate-300 mb-3" />
              <h4 className="text-slate-700 font-bold text-sm font-sans">{t.noListingsYet}</h4>
              <p className="text-slate-400 text-xs mt-1 mb-4 font-sans">{t.postFirstAdDesc}</p>
              <button
                id="btn-empty-add-ad"
                onClick={onOpenAddListing}
                className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-4 rounded-xl text-xs transition-colors cursor-pointer font-sans"
              >
                {t.createListingNowBtn}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {landlordListings.map((property) => (
                <div
                  key={property.id}
                  id={`landlord-property-${property.id}`}
                  className="bg-white rounded-xl border border-slate-100 shadow-xs p-4 flex gap-4 hover:shadow-sm transition-shadow overflow-hidden text-left"
                >
                  <img
                    src={property.images[0]}
                    alt={property.title}
                    className="w-20 h-20 rounded-lg object-cover shrink-0 border border-slate-100"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 truncate font-sans">{property.title}</h4>
                      <p className="text-xs text-slate-400 flex items-center gap-0.5 mt-0.5 truncate font-sans">
                        <MapPin size={11} /> {translateLocation(property.location, lang)}
                      </p>
                      <p className="text-sm font-bold text-primary-700 mt-1 font-mono">
                        {formatPrice(property.price, lang)}
                        <span className="text-[10px] text-slate-400 font-medium font-sans">/{t.moShort}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 mt-2.5">
                      <button
                        id={`btn-dash-view-${property.id}`}
                        onClick={() => onViewPropertyDetails(property)}
                        className="text-[11px] font-bold text-slate-600 hover:text-primary-600 bg-slate-50 hover:bg-primary-50 py-1.5 px-2.5 rounded-lg border border-slate-100 transition-all cursor-pointer font-sans"
                      >
                        {t.viewAdBtn}
                      </button>
                      <button
                        id={`btn-dash-delete-${property.id}`}
                        onClick={() => onDeleteListing(property.id)}
                        className="text-[11px] font-bold text-rose-600 hover:text-white hover:bg-rose-600 py-1.5 px-2.5 rounded-lg border border-rose-100 hover:border-transparent transition-all cursor-pointer flex items-center gap-1 ml-auto font-sans"
                        title={t.deleteAdBtn}
                      >
                        <Trash2 size={11} />
                        {t.deleteAdBtn}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Messages and Quick Action Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
          <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col h-72">
            <h4 className="text-sm font-extrabold text-slate-800 mb-3 flex items-center justify-between font-sans">
              <span>{t.recentInquiries}</span>
              {landlordConversations.length > 0 && (
                <button 
                  id="btn-landlord-go-chats"
                  onClick={() => onOpenChatsTab()}
                  className="text-xs text-primary-600 hover:underline font-bold cursor-pointer"
                >
                  {t.goToInbox}
                </button>
              )}
            </h4>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
              {landlordConversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <MessageSquare size={24} className="text-slate-300 mb-1.5" />
                  <p className="text-slate-400 text-xs font-semibold font-sans">{t.noInquiriesYet}</p>
                  <p className="text-slate-400 text-[10px] mt-0.5 font-sans">{t.messageFromTenantsDesc}</p>
                </div>
              ) : (
                landlordConversations.map((conv) => (
                  <button
                    key={conv.id}
                    id={`dash-inquiry-${conv.id}`}
                    onClick={() => onOpenChatsTab(conv.id)}
                    className="w-full text-left py-2.5 flex items-center justify-between hover:bg-slate-50/50 rounded-lg transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80"
                        alt={conv.tenantName}
                        className="w-8 h-8 rounded-full object-cover border border-slate-200"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-700 truncate font-sans">{conv.tenantName}</p>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5 font-sans">{conv.propertyTitle}</p>
                      </div>
                    </div>
                    <ArrowUpRight size={14} className="text-slate-400 mr-2 shrink-0" />
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-5 text-white flex flex-col justify-between shadow-md">
            <div>
              <h4 className="text-base font-extrabold mb-1.5 font-sans">{t.tipsToLeaseTitle}</h4>
              <p className="text-xs text-primary-100 leading-relaxed space-y-1 font-sans">
                <span>{t.tipsToLeaseDesc1}</span><br />
                <span>{t.tipsToLeaseDesc2}</span><br />
                <span>{t.tipsToLeaseDesc3}</span><br />
                <span>{t.tipsToLeaseDesc4}</span>
              </p>
            </div>
            <div className="border-t border-primary-500/40 pt-3.5 mt-4 text-[10px] text-primary-200 font-semibold flex items-center gap-1 font-sans">
              <ShieldCheck size={11} /> {t.managedByMarketplace}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Tenant Dashboard view
  return (
    <div id="tenant-dashboard" className="space-y-6 text-left">
      {/* Welcome Block */}
      <div className="bg-slate-900 rounded-2xl p-6 md:p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="relative z-10 space-y-1.5">
          <span className="text-primary-400 text-xs font-black uppercase tracking-widest font-sans">{t.tenantPortal}</span>
          <h2 className="text-xl md:text-2xl font-black font-sans">{t.welcomeName.replace('{name}', currentUser.name)}</h2>
          <p className="text-slate-300 text-xs md:text-sm font-sans">{t.tenantSubtitle}</p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 font-sans">
        <div className="bg-white p-5 border border-slate-100 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">{t.bookmarks}</span>
            <Heart size={18} className="text-rose-500" fill="currentColor" />
          </div>
          <div id="metric-bookmarks" className="text-2xl font-black text-slate-800 font-mono">
            {formatNumber(bookmarks.length, lang)}
          </div>
          <div className="text-[10px] text-slate-400 font-semibold mt-1">{t.savedListings}</div>
        </div>

        <div className="bg-white p-5 border border-slate-100 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">{t.chatsStarted}</span>
            <MessageSquare size={18} className="text-primary-600" />
          </div>
          <div id="metric-chats" className="text-2xl font-black text-slate-800 font-mono">
            {formatNumber(tenantConversations.length, lang)}
          </div>
          <div className="text-[10px] text-slate-400 font-semibold mt-1">{t.activeOwnersContacted}</div>
        </div>

        <div className="bg-white p-5 border border-slate-100 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">{t.profileStatus}</span>
            <ShieldCheck size={18} className="text-emerald-500" />
          </div>
          <div className="text-lg font-black text-slate-800">{t.verified}</div>
          <div className="text-[10px] text-slate-400 font-semibold mt-1">{t.tenantVerificationActive}</div>
        </div>

        <div className="bg-white p-5 border border-slate-100 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">{t.creditScore}</span>
            <TrendingUp size={18} className="text-blue-500" />
          </div>
          <div className="text-2xl font-black text-slate-800 font-mono">{formatNumber(780, lang)}</div>
          <div className="text-[10px] text-slate-400 font-semibold mt-1">{t.excellentHistory}</div>
        </div>
      </div>

      {/* Bookmarked/Saved Listings */}
      <div className="space-y-4">
        <h3 className="text-lg font-extrabold text-slate-800 font-sans">
          {t.yourBookmarkedAds} ({formatNumber(tenantBookmarkedListings.length, lang)})
        </h3>
        
        {tenantBookmarkedListings.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-10 text-center flex flex-col items-center justify-center">
            <Heart size={40} className="text-slate-300 mb-3" />
            <h4 className="text-slate-700 font-bold text-sm font-sans">{t.bookmarkEmptyTitle}</h4>
            <p className="text-slate-400 text-xs mt-1 mb-4 font-sans">{t.bookmarkEmptyDesc}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tenantBookmarkedListings.map((property) => (
              <div
                key={property.id}
                id={`tenant-bookmark-${property.id}`}
                className="bg-white rounded-xl border border-slate-100 shadow-xs p-4 flex gap-4 hover:shadow-sm transition-shadow overflow-hidden"
              >
                <img
                  src={property.images[0]}
                  alt={property.title}
                  className="w-20 h-20 rounded-lg object-cover shrink-0 border border-slate-100"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 truncate font-sans">{property.title}</h4>
                    <p className="text-xs text-slate-400 flex items-center gap-0.5 mt-0.5 truncate font-sans">
                      <MapPin size={11} /> {translateLocation(property.location, lang)}
                    </p>
                    <p className="text-sm font-bold text-primary-700 mt-1 font-mono">
                      {formatPrice(property.price, lang)}
                      <span className="text-[10px] text-slate-400 font-medium font-sans">/{t.moShort}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 mt-2.5">
                    <button
                      id={`btn-dash-view-bookmark-${property.id}`}
                      onClick={() => onViewPropertyDetails(property)}
                      className="text-[11px] font-bold text-primary-700 hover:text-white hover:bg-primary-600 bg-primary-50 py-1.5 px-3 rounded-lg border border-primary-100 hover:border-transparent transition-all cursor-pointer font-sans"
                    >
                      {t.viewPropertyBtn}
                    </button>
                    <button
                      id={`btn-dash-remove-bookmark-${property.id}`}
                      onClick={() => onRemoveBookmark(property.id)}
                      className="text-[11px] font-bold text-rose-600 hover:bg-rose-50 py-1.5 px-3 rounded-lg border border-rose-100 transition-all cursor-pointer ml-auto font-sans"
                    >
                      {t.removeBtn}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Conversations shortcuts */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col h-72">
        <h4 className="text-sm font-extrabold text-slate-800 mb-3 flex items-center justify-between font-sans">
          <span>{t.activeLandlordContacts}</span>
          {tenantConversations.length > 0 && (
            <button 
              id="btn-tenant-go-chats"
              onClick={() => onOpenChatsTab()}
              className="text-xs text-primary-600 hover:underline font-bold cursor-pointer"
            >
              {t.goToMessages}
            </button>
          )}
        </h4>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
          {tenantConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <MessageSquare size={24} className="text-slate-300 mb-1.5" />
              <p className="text-slate-400 text-xs font-semibold font-sans">{t.noActiveChats}</p>
              <p className="text-slate-400 text-[10px] mt-0.5 font-sans">{t.startDirectChatsDesc}</p>
            </div>
          ) : (
            tenantConversations.map((conv) => (
              <button
                key={conv.id}
                id={`dash-tenant-chat-${conv.id}`}
                onClick={() => onOpenChatsTab(conv.id)}
                className="w-full text-left py-2.5 flex items-center justify-between hover:bg-slate-50/50 rounded-lg transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={conv.propertyImage}
                    alt={conv.propertyTitle}
                    className="w-8 h-8 rounded-lg object-cover border border-slate-200"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-700 truncate font-sans">{conv.landlordName}</p>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5 font-sans">{conv.propertyTitle}</p>
                  </div>
                </div>
                <ArrowUpRight size={14} className="text-slate-400 mr-2 shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
