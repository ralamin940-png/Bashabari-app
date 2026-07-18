import React, { useState, useEffect, useRef } from 'react';
import { User, Message, Conversation } from '../types';
import { Language, translations, formatNumber } from '../translations';
import { Send, ArrowLeft, Phone, ShieldCheck, Mail, MessageSquareOff, Eye } from 'lucide-react';

interface ChatInterfaceProps {
  currentUser: User;
  conversations: Conversation[];
  messages: Message[];
  onSendMessage: (propertyId: string, receiverId: string, content: string) => void;
  onViewPropertyDetailsById: (propertyId: string) => void;
  initialSelectedConversationId?: string;
  lang: Language;
}

export default function ChatInterface({
  currentUser,
  conversations,
  messages,
  onSendMessage,
  onViewPropertyDetailsById,
  initialSelectedConversationId,
  lang,
}: ChatInterfaceProps) {
  const [selectedConvId, setSelectedConvId] = useState<string | null>(initialSelectedConversationId || null);
  const [typedMessage, setTypedMessage] = useState('');
  const [showMobileListOnly, setShowMobileListOnly] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = translations[lang];

  useEffect(() => {
    if (initialSelectedConversationId) {
      setSelectedConvId(initialSelectedConversationId);
      setShowMobileListOnly(false);
    }
  }, [initialSelectedConversationId]);

  // Filter conversations belonging to current user
  const userConversations = conversations.filter(
    (conv) => conv.tenantId === currentUser.id || conv.landlordId === currentUser.id
  );

  const activeConversation = userConversations.find((conv) => conv.id === selectedConvId);

  // Filter messages for active conversation
  const activeMessages = activeConversation
    ? messages.filter(
        (msg) =>
          msg.propertyId === activeConversation.propertyId &&
          ((msg.senderId === activeConversation.tenantId && msg.receiverId === activeConversation.landlordId) ||
            (msg.senderId === activeConversation.landlordId && msg.receiverId === activeConversation.tenantId))
      )
    : [];

  // Scroll to bottom when message arrives
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeMessages]);

  const handleSelectConversation = (convId: string) => {
    setSelectedConvId(convId);
    setShowMobileListOnly(false);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim() || !activeConversation) return;

    const receiverId =
      currentUser.id === activeConversation.tenantId
        ? activeConversation.landlordId
        : activeConversation.tenantId;

    onSendMessage(activeConversation.propertyId, receiverId, typedMessage.trim());
    setTypedMessage('');
  };

  const formatTime = (isoString: string) => {
    const d = new Date(isoString);
    const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return formatNumber(timeStr, lang);
  };

  return (
    <div id="chat-interface-panel" className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden h-[600px] flex">
      {/* List Panel (Left Side) */}
      <div
        id="chat-conversations-list"
        className={`w-full md:w-80 border-r border-slate-100 flex flex-col h-full shrink-0 ${
          showMobileListOnly ? 'block' : 'hidden md:flex'
        }`}
      >
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 shrink-0 text-left">
          <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-1.5 font-sans">
            <ShieldCheck size={18} className="text-primary-600" />
            {t.inAppMessages}
          </h3>
          <p className="text-[11px] text-slate-400 font-medium font-sans">{t.secureChatOnMarketplace}</p>
        </div>

        {/* List items */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-50 text-left">
          {userConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-6 text-center">
              <MessageSquareOff size={32} className="text-slate-300 mb-2" />
              <p className="text-slate-500 text-xs font-semibold font-sans">{t.noActiveMessagesYet}</p>
              <p className="text-slate-400 text-[10px] mt-1 max-w-[180px] font-sans">
                {currentUser.role === 'tenant'
                  ? t.noActiveMessagesTenantDesc
                  : t.noActiveMessagesLandlordDesc}
              </p>
            </div>
          ) : (
            userConversations.map((conv) => {
              const isSelected = conv.id === selectedConvId;
              const contactName = currentUser.id === conv.tenantId ? conv.landlordName : conv.tenantName;
              return (
                <button
                  key={conv.id}
                  id={`conv-item-${conv.id}`}
                  onClick={() => handleSelectConversation(conv.id)}
                  className={`w-full text-left p-3.5 flex gap-3 transition-colors duration-150 border-l-4 cursor-pointer ${
                    isSelected
                      ? 'bg-primary-50/40 border-primary-600'
                      : 'bg-white hover:bg-slate-50 border-transparent'
                  }`}
                >
                  <img
                    src={conv.propertyImage}
                    alt={conv.propertyTitle}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-lg object-cover border border-slate-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-700 truncate font-sans">{contactName}</h4>
                      <span className="text-[9px] text-slate-400 font-semibold font-mono">
                        {formatTime(conv.lastMessageTime)}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-semibold truncate mt-0.5 font-sans">{conv.propertyTitle}</p>
                    <p className="text-xs text-slate-500 truncate mt-1 font-sans">{conv.lastMessage}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Active Conversation Thread (Right Side) */}
      <div
        id="chat-thread-view"
        className={`flex-1 flex flex-col h-full bg-slate-50/50 ${
          showMobileListOnly ? 'hidden md:flex' : 'flex'
        }`}
      >
        {activeConversation ? (
          <>
            {/* Thread Header */}
            <div className="px-4 py-3 bg-white border-b border-slate-100 flex items-center justify-between shrink-0 text-left">
              <div className="flex items-center gap-3">
                {/* Back button for mobile */}
                <button
                  id="btn-chat-mobile-back"
                  onClick={() => setShowMobileListOnly(true)}
                  className="md:hidden text-slate-500 hover:text-slate-800 p-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <ArrowLeft size={18} />
                </button>

                <img
                  src={activeConversation.propertyImage}
                  alt={activeConversation.propertyTitle}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-md object-cover border border-slate-200"
                />

                <div className="text-left">
                  <h4 id="chat-header-name" className="text-xs font-extrabold text-slate-800 font-sans">
                    {currentUser.id === activeConversation.tenantId
                      ? activeConversation.landlordName
                      : activeConversation.tenantName}
                  </h4>
                  <button
                    id="btn-chat-view-property-context"
                    onClick={() => onViewPropertyDetailsById(activeConversation.propertyId)}
                    className="text-[10px] font-bold text-primary-600 hover:underline flex items-center gap-1 mt-0.5 cursor-pointer font-sans"
                  >
                    <Eye size={10} />
                    {t.viewPropertyContext.replace('{price}', formatNumber(activeConversation.propertyPrice, lang))}
                  </button>
                </div>
              </div>

              {/* Direct call action inside chat */}
              <a
                id="btn-chat-dial-direct"
                href={`tel:${currentUser.id === activeConversation.tenantId ? '01712-345678' : '01700-112233'}`}
                className="p-2 border border-slate-100 hover:border-slate-200 bg-slate-50 hover:bg-slate-100 rounded-full text-slate-600 hover:text-primary-600 transition-all cursor-pointer"
                title={t.callOwner}
              >
                <Phone size={14} />
              </a>
            </div>

            {/* Message bubble thread body */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {activeMessages.map((msg) => {
                const isMe = msg.senderId === currentUser.id;
                return (
                  <div
                    key={msg.id}
                    id={`msg-bubble-${msg.id}`}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                        isMe
                          ? 'bg-primary-600 text-white rounded-br-none font-medium'
                          : 'bg-white border border-slate-100 text-slate-800 rounded-bl-none font-medium'
                      }`}
                    >
                      <p className="leading-relaxed break-words text-left font-sans">{msg.content}</p>
                      <span
                        className={`block text-[9px] mt-1 font-semibold text-right ${
                          isMe ? 'text-primary-200/90' : 'text-slate-400'
                        }`}
                      >
                        {formatTime(msg.timestamp)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Input typing footer */}
            <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-100 flex gap-2 shrink-0">
              <input
                id="chat-input-message"
                type="text"
                placeholder={t.typeMessagePlaceholder}
                value={typedMessage}
                onChange={(e) => setTypedMessage(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-600 font-sans"
              />
              <button
                id="btn-chat-send"
                type="submit"
                disabled={!typedMessage.trim()}
                className="bg-primary-600 hover:bg-primary-700 disabled:bg-slate-100 text-white disabled:text-slate-400 p-2.5 rounded-xl shadow-xs hover:shadow-md transition-all cursor-pointer"
              >
                <Send size={16} />
              </button>
            </form>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full p-6 text-center">
            <Mail size={40} className="text-slate-300 mb-2" />
            <h4 className="text-slate-700 text-sm font-bold font-sans">{t.selectConversation}</h4>
            <p className="text-slate-400 text-xs mt-1 max-w-xs font-sans">
              {t.selectConversationDesc}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
