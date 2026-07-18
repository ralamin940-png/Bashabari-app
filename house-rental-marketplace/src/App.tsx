import React, { useState, useEffect } from 'react';
import { User, PropertyListing, Message, Conversation } from './types';
import { INITIAL_LISTINGS, MOCK_CHATS_INITIAL, mockLandlords } from './mockData';
import { Language, translations, formatNumber } from './translations';
import Navbar from './components/Navbar';
import SearchAndFilter from './components/SearchAndFilter';
import PropertyCard from './components/PropertyCard';
import PropertyDetailModal from './components/PropertyDetailModal';
import AddListingModal from './components/AddListingModal';
import AuthModal from './components/AuthModal';
import ChatInterface from './components/ChatInterface';
import DashboardView from './components/DashboardView';
import MyAccountView from './components/MyAccountView';
import { Plus, Home, Sparkles, AlertCircle, Info } from 'lucide-react';

export default function App() {
  // --- STATE DECLARATIONS ---
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('marketplace_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [listings, setListings] = useState<PropertyListing[]>(() => {
    const saved = localStorage.getItem('marketplace_listings');
    return saved ? JSON.parse(saved) : INITIAL_LISTINGS;
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('marketplace_messages');
    return saved ? JSON.parse(saved) : MOCK_CHATS_INITIAL;
  });

  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    const saved = localStorage.getItem('marketplace_bookmarks');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTab, setActiveTab] = useState<'explore' | 'dashboard' | 'chats' | 'profile'>('explore');
  const [selectedProperty, setSelectedProperty] = useState<PropertyListing | null>(null);
  
  // Modals
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAddListingOpen, setIsAddListingOpen] = useState(false);
  
  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('All Locations');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedBeds, setSelectedBeds] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // Chat tracking helper
  const [activeChatConvId, setActiveChatConvId] = useState<string | undefined>(undefined);

  // Language state initialized bilingually from LocalStorage
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('marketplace_lang');
    return (saved === 'bn' || saved === 'en') ? (saved as Language) : 'en';
  });

  const t = translations[lang];

  // --- PERSISTENCE EFFECT ---
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('marketplace_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('marketplace_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('marketplace_listings', JSON.stringify(listings));
  }, [listings]);

  useEffect(() => {
    localStorage.setItem('marketplace_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('marketplace_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('marketplace_lang', lang);
  }, [lang]);

  // --- DERIVED CONVERSATIONS STATE ---
  const conversations: Conversation[] = React.useMemo(() => {
    const map = new Map<string, Conversation>();

    // Sort messages ascending by time to capture the latest message sequence
    const sortedMessages = [...messages].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    sortedMessages.forEach((msg) => {
      const listing = listings.find((l) => l.id === msg.propertyId);
      if (!listing) return;

      const tenantId = msg.senderId.startsWith('t_') || msg.senderId === 't_demo' ? msg.senderId : msg.receiverId;
      const landlordId = listing.landlordId;
      const convKey = `${msg.propertyId}_${tenantId}`;

      map.set(convKey, {
        id: convKey,
        tenantId,
        tenantName: tenantId === 't_demo' ? 'Sabbir Ahmed' : 'Interested Tenant',
        landlordId,
        landlordName: listing.landlordName,
        propertyId: msg.propertyId,
        propertyTitle: listing.title,
        propertyPrice: listing.price,
        propertyImage: listing.images[0],
        lastMessage: msg.content,
        lastMessageTime: msg.timestamp,
      });
    });

    return Array.from(map.values()).sort(
      (a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
    );
  }, [messages, listings]);

  // --- ACTIONS ---
  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    setIsAuthOpen(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setBookmarks([]);
    setActiveTab('explore');
  };

  const handleUpdateProfile = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    
    // Persist changes in user accounts list
    const registeredUsers = JSON.parse(localStorage.getItem('marketplace_registered_users') || '[]');
    const index = registeredUsers.findIndex((u: any) => u.email.toLowerCase() === updatedUser.email.toLowerCase());
    if (index !== -1) {
      // Keep password
      const existingPass = registeredUsers[index].password;
      registeredUsers[index] = {
        ...updatedUser,
        password: existingPass
      };
      localStorage.setItem('marketplace_registered_users', JSON.stringify(registeredUsers));
    }
  };

  const handleToggleBookmark = (propertyId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }

    setBookmarks((prev) => {
      if (prev.includes(propertyId)) {
        return prev.filter((id) => id !== propertyId);
      } else {
        return [...prev, propertyId];
      }
    });
  };

  const handleAddListing = (newListing: PropertyListing) => {
    setListings((prev) => [newListing, ...prev]);
    setActiveTab('dashboard'); // take them to dashboard to manage their ad
  };

  const handleDeleteListing = (listingId: string) => {
    const confirmMsg = lang === 'en' 
      ? 'Are you sure you want to delete this listing?' 
      : 'আপনি কি নিশ্চিত যে আপনি এই বিজ্ঞাপনটি ডিলিট করতে চান?';
    if (window.confirm(confirmMsg)) {
      setListings((prev) => prev.filter((l) => l.id !== listingId));
    }
  };

  const handleSendMessage = (propertyId: string, receiverId: string, content: string) => {
    if (!currentUser) return;

    const newMsg: Message = {
      id: 'msg_' + Date.now(),
      senderId: currentUser.id,
      receiverId: receiverId,
      propertyId: propertyId,
      content: content,
      timestamp: new Date().toISOString(),
      read: false,
    };

    setMessages((prev) => [...prev, newMsg]);

    // --- LANDLORD AUTO-RESPONSE SIMULATOR ---
    // If the sender is a tenant, trigger a realistic landlord auto-reply after 1.5 seconds!
    if (currentUser.role === 'tenant') {
      setTimeout(() => {
        const listing = listings.find((l) => l.id === propertyId);
        if (!listing) return;

        const landlordRepliesEN = [
          `Walaikum Assalamu. Thanks for your inquiry! Yes, the apartment at ${listing.location} is still available. Would you like to schedule a visit this Friday afternoon?`,
          `Hello! Thanks for reaching out. Yes, the rent is slightly negotiable for a good family. My number is ${listing.landlordPhone}. Please call me to discuss.`,
          `Hi. The flat is fully ready to move. We require a 2-month security deposit. Please let me know your occupation and how many members will reside.`,
          `Thanks for contacting me! Yes, bachelor students are allowed for this room. Let me know when you can come and see the flat.`,
          `Yes, it is available from next month. We can meet at the property location this Saturday around 11:30 AM. Let me know if that suits you!`
        ];

        const landlordRepliesBN = [
          `ওয়ালাইকুম আসসালাম। অনুসন্ধানের জন্য ধন্যবাদ! হ্যাঁ, ${listing.location}-এর অ্যাপার্টমেন্টটি এখনও খালি আছে। আপনি কি এই শুক্রবার বিকেলে এসে দেখতে চান?`,
          `হ্যালো! যোগাযোগ করার জন্য ধন্যবাদ। হ্যাঁ, ভালো পরিবারের জন্য ভাড়া কিছুটা আলোচনা সাপেক্ষে কমানো যেতে পারে। আমার নাম্বার ${listing.landlordPhone}, বিস্তারিত ফোনে আলাপ করুন।`,
          `আসসালামু আলাইকুম। ফ্ল্যাটটি সম্পূর্ণ রেডি আছে। ২ মাসের অগ্রিম ভাড়া (ডিপোজিট) লাগবে। অনুগ্রহ করে আপনার পেশা এবং কতজন থাকবেন তা জানাবেন।`,
          `ধন্যবাদ যোগাযোগ করার জন্য! হ্যাঁ, এই রুমটিতে ব্যাচেলর ছাত্রদের থাকার অনুমতি আছে। আপনি কবে এসে রুমটি দেখতে পারবেন জানান।`,
          `হ্যাঁ, এটি সামনের মাস থেকে খালি হবে। আমরা এই শনিবার বেলা ১১:৩০ নাগাদ প্রপার্টির ঠিকানায় দেখা করতে পারি। সময়টি আপনার সুবিধা হবে কি?`
        ];

        const landlordReplies = lang === 'en' ? landlordRepliesEN : landlordRepliesBN;

        // Pick matching response based on category
        let chosenReply = landlordReplies[0];
        if (listing.category === 'Bachelor Room') {
          chosenReply = landlordReplies[3];
        } else if (listing.isNegotiable) {
          chosenReply = landlordReplies[1];
        } else {
          chosenReply = landlordReplies[Math.floor(Math.random() * landlordReplies.length)];
        }

        const replyMsg: Message = {
          id: 'msg_reply_' + Date.now(),
          senderId: receiverId, // landlord
          receiverId: currentUser.id, // tenant
          propertyId: propertyId,
          content: chosenReply,
          timestamp: new Date().toISOString(),
          read: false,
        };

        setMessages((prev) => [...prev, replyMsg]);
      }, 1500);
    }
  };

  const handleStartChatFromDetail = (property: PropertyListing) => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }

    // Close property modal
    setSelectedProperty(null);

    // Ensure conversation exists by inserting a first default introductory message if none exists
    const convKey = `${property.id}_${currentUser.id}`;
    const alreadyExists = messages.some(
      (m) => m.propertyId === property.id && m.senderId === currentUser.id
    );

    if (!alreadyExists) {
      const initialMsg: Message = {
        id: 'msg_init_' + Date.now(),
        senderId: currentUser.id,
        receiverId: property.landlordId,
        propertyId: property.id,
        content: lang === 'en'
          ? `Assalamu Alaikum. Is this property "${property.title}" listed in ${property.location} still available for rent?`
          : `আসসালামু আলাইকুম। ${property.location}-এ বিজ্ঞাপন দেওয়া আপনার "${property.title}" প্রপার্টিটি কি এখনও ভাড়ার জন্য খালি আছে?`,
        timestamp: new Date().toISOString(),
        read: true,
      };
      setMessages((prev) => [...prev, initialMsg]);
    }

    setActiveChatConvId(convKey);
    setActiveTab('chats');
  };

  const handleViewPropertyDetailsById = (propertyId: string) => {
    const property = listings.find((l) => l.id === propertyId);
    if (property) {
      setSelectedProperty(property);
    }
  };

  // --- PROPERTY FILTERS LOGIC ---
  const filteredListings = React.useMemo(() => {
    let result = [...listings];

    // Search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (l) =>
          l.title.toLowerCase().includes(query) ||
          l.description.toLowerCase().includes(query) ||
          l.location.toLowerCase().includes(query) ||
          l.address.toLowerCase().includes(query)
      );
    }

    // Location dropdown filter
    if (selectedLocation !== 'All Locations') {
      result = result.filter((l) => l.location === selectedLocation);
    }

    // Category pill filter
    if (selectedCategory) {
      result = result.filter((l) => l.category === selectedCategory);
    }

    // Price minimum filter
    if (minPrice) {
      const minVal = Number(minPrice);
      if (!isNaN(minVal)) {
        result = result.filter((l) => l.price >= minVal);
      }
    }

    // Price maximum filter
    if (maxPrice) {
      const maxVal = Number(maxPrice);
      if (!isNaN(maxVal)) {
        result = result.filter((l) => l.price <= maxVal);
      }
    }

    // Beds filter
    if (selectedBeds) {
      if (selectedBeds === '4+') {
        result = result.filter((l) => l.bedrooms >= 4);
      } else {
        const bedVal = Number(selectedBeds);
        result = result.filter((l) => l.bedrooms === bedVal);
      }
    }

    // Sort options
    if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'size-desc') {
      result.sort((a, b) => b.area - a.area);
    }

    return result;
  }, [listings, searchQuery, selectedLocation, selectedCategory, minPrice, maxPrice, selectedBeds, sortBy]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-teal-100 selection:text-teal-900">
      {/* Navigation Header */}
      <Navbar
        currentUser={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onOpenAddListing={() => setIsAddListingOpen(true)}
        lang={lang}
        setLang={setLang}
      />

      {/* Main Body */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:px-6">
        {activeTab === 'explore' && (
          <div className="space-y-6">
            {/* Promo / Hero Banner */}
            <div className="bg-gradient-to-br from-primary-700 via-primary-800 to-teal-950 rounded-2xl p-6 md:p-10 text-white relative overflow-hidden shadow-md text-left">
              <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
              <div className="relative z-10 max-w-2xl space-y-3.5">
                <span className="inline-flex items-center gap-1.5 bg-primary-600/50 backdrop-blur-xs text-white text-xs font-bold py-1 px-3 rounded-full border border-white/15 font-sans">
                  <Sparkles size={13} className="text-amber-300 animate-pulse" />
                  {t.nextGenMarketplace}
                </span>
                <h1 className="text-2xl md:text-4xl font-black tracking-tight leading-none font-sans">
                  {t.perfectRentalFlat}
                </h1>
                <p className="text-slate-200 text-sm md:text-base font-normal max-w-lg leading-relaxed font-sans">
                  {t.heroDescription}
                </p>
              </div>

              {/* Decorative Floating House Icon Visual */}
              <div className="hidden lg:flex absolute right-10 bottom-0 top-0 items-center justify-center opacity-10 pointer-events-none">
                <Home size={200} />
              </div>
            </div>

            {/* Smart Search Panel */}
            <SearchAndFilter
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedLocation={selectedLocation}
              setSelectedLocation={setSelectedLocation}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              minPrice={minPrice}
              setMinPrice={setMinPrice}
              maxPrice={maxPrice}
              setMaxPrice={setMaxPrice}
              selectedBeds={selectedBeds}
              setSelectedBeds={setSelectedBeds}
              sortBy={sortBy}
              setSortBy={setSortBy}
              lang={lang}
            />

            {/* Listings Grid Header */}
            <div className="flex items-center justify-between text-left">
              <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2 font-sans">
                <span>{t.recentListingsTitle}</span>
                <span className="text-xs bg-slate-100 text-slate-500 py-0.5 px-2.5 rounded-full font-semibold font-mono">
                  {formatNumber(filteredListings.length, lang)} {t.adsFound}
                </span>
              </h2>
              {currentUser?.role === 'landlord' && (
                <button
                  id="btn-explore-add"
                  onClick={() => setIsAddListingOpen(true)}
                  className="flex items-center gap-1 bg-primary-600 hover:bg-primary-700 text-white py-2 px-3.5 rounded-xl text-xs font-bold transition-all shadow-xs hover:shadow-md cursor-pointer font-sans"
                >
                  <Plus size={14} />
                  {t.postAdBtn}
                </button>
              )}
            </div>

            {/* Listings Grid */}
            {filteredListings.length === 0 ? (
              <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center flex flex-col items-center justify-center shadow-xs">
                <AlertCircle size={44} className="text-slate-300 mb-3" />
                <h3 className="text-slate-700 font-extrabold text-base font-sans">{t.noMatchingFound}</h3>
                <p className="text-slate-400 text-xs md:text-sm max-w-md mt-1 mb-5 font-sans">
                  {t.noMatchingDesc}
                </p>
                <button
                  id="btn-reset-explore-filters"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedLocation('All Locations');
                    setSelectedCategory('');
                    setMinPrice('');
                    setMaxPrice('');
                    setSelectedBeds('');
                  }}
                  className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 px-5 rounded-xl text-xs transition-colors cursor-pointer font-sans"
                >
                  {t.resetFiltersBtn}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                {filteredListings.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onViewDetails={setSelectedProperty}
                    isBookmarked={bookmarks.includes(property.id)}
                    onToggleBookmark={handleToggleBookmark}
                    lang={lang}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'dashboard' && (
          currentUser ? (
            <DashboardView
              currentUser={currentUser}
              listings={listings}
              conversations={conversations}
              bookmarks={bookmarks}
              onOpenAddListing={() => setIsAddListingOpen(true)}
              onDeleteListing={handleDeleteListing}
              onViewPropertyDetails={setSelectedProperty}
              onOpenChatsTab={(convId) => {
                if (convId) setActiveChatConvId(convId);
                setActiveTab('chats');
              }}
              onRemoveBookmark={(id) => handleToggleBookmark(id)}
              lang={lang}
            />
          ) : (
            <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center flex flex-col items-center justify-center max-w-md mx-auto shadow-xs my-10">
              <Info size={40} className="text-slate-300 mb-3" />
              <h3 className="text-slate-700 font-extrabold text-base font-sans">{t.signInRequired}</h3>
              <p className="text-slate-400 text-xs mt-1 mb-5 leading-relaxed font-sans">
                {t.dashboardSignInDesc}
              </p>
              <button
                id="btn-dash-trigger-login"
                onClick={() => setIsAuthOpen(true)}
                className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 px-6 rounded-xl text-xs transition-colors cursor-pointer font-sans"
              >
                {t.accessDashboard}
              </button>
            </div>
          )
        )}

        {activeTab === 'chats' && (
          currentUser ? (
            <ChatInterface
              currentUser={currentUser}
              conversations={conversations}
              messages={messages}
              onSendMessage={handleSendMessage}
              onViewPropertyDetailsById={handleViewPropertyDetailsById}
              initialSelectedConversationId={activeChatConvId}
              lang={lang}
            />
          ) : (
            <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center flex flex-col items-center justify-center max-w-md mx-auto shadow-xs my-10">
              <Info size={40} className="text-slate-300 mb-3" />
              <h3 className="text-slate-700 font-extrabold text-base font-sans">{t.signInRequired}</h3>
              <p className="text-slate-400 text-xs mt-1 mb-5 leading-relaxed font-sans">
                {t.chatsSignInDesc}
              </p>
              <button
                id="btn-chats-trigger-login"
                onClick={() => setIsAuthOpen(true)}
                className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 px-6 rounded-xl text-xs transition-colors cursor-pointer font-sans"
              >
                {t.signInToMessage}
              </button>
            </div>
          )
        )}

        {activeTab === 'profile' && (
          currentUser ? (
            <MyAccountView
              currentUser={currentUser}
              onUpdateProfile={handleUpdateProfile}
              lang={lang}
            />
          ) : (
            <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center flex flex-col items-center justify-center max-w-md mx-auto shadow-xs my-10">
              <Info size={40} className="text-slate-300 mb-3" />
              <h3 className="text-slate-700 font-extrabold text-base font-sans">{t.signInRequired}</h3>
              <p className="text-slate-400 text-xs mt-1 mb-5 leading-relaxed font-sans">
                {t.dashboardSignInDesc}
              </p>
              <button
                id="btn-profile-trigger-login"
                onClick={() => setIsAuthOpen(true)}
                className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 px-6 rounded-xl text-xs transition-colors cursor-pointer font-sans"
              >
                {t.accessDashboard}
              </button>
            </div>
          )
        )}
      </main>

      {/* Footer bar */}
      <footer className="bg-white border-t border-slate-100 py-6 shrink-0 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-1.5 font-sans">
          <p className="text-xs font-semibold text-slate-700">{t.footerTitle}</p>
          <p className="text-[10px] text-slate-400 font-medium">
            {t.footerDesc}
          </p>
        </div>
      </footer>

      {/* --- MODALS --- */}
      {selectedProperty && (
        <PropertyDetailModal
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
          currentUser={currentUser}
          onStartChat={handleStartChatFromDetail}
          isBookmarked={bookmarks.includes(selectedProperty.id)}
          onToggleBookmark={(id) => handleToggleBookmark(id)}
          onOpenAuth={() => setIsAuthOpen(true)}
          lang={lang}
        />
      )}

      {isAddListingOpen && currentUser && (
        <AddListingModal
          isOpen={isAddListingOpen}
          onClose={() => setIsAddListingOpen(false)}
          currentUser={currentUser}
          onAddListing={handleAddListing}
          lang={lang}
        />
      )}

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        lang={lang}
      />
    </div>
  );
}
