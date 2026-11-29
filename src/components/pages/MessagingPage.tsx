import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLoveora } from '../../context/LoveoraContext';
import { ResilientImage } from '../ResilientImage';

type ConvFilter = 'all' | 'matches' | 'unread';
const CHAT_EMOJIS = ['✨', '😊', '❤️', '☕', '🎉', '🙌', '🌍', '🎶'];

export const MessagingPage: React.FC = () => {
  const {
    conversations,
    activeConversationId,
    selectConversation,
    sendMessage,
    blockOrReportConversation,
    searchQuery,
    pushToast,
  } = useLoveora();

  const [convSearch, setConvSearch] = useState('');
  const [filterTab, setFilterTab] = useState<ConvFilter>('all');
  const [messageInput, setMessageInput] = useState('');
  const [showEmojiBar, setShowEmojiBar] = useState(false);
  const [showOriginalIds, setShowOriginalIds] = useState<Record<string, boolean>>({});
  const [callState, setCallState] = useState<{
    open: boolean;
    mode: 'audio' | 'video';
    seconds: number;
    muted: boolean;
  }>({ open: false, mode: 'audio', seconds: 0, muted: false });
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Contenu ou comportement inapproprié');
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const filteredConversations = useMemo(() => {
    const query = (convSearch || searchQuery).toLowerCase().trim();
    return conversations.filter((c) => {
      if (filterTab === 'matches' && !c.isMatch) return false;
      if (filterTab === 'unread' && c.unreadCount === 0) return false;
      if (query) {
        return (
          c.name.toLowerCase().includes(query) ||
          c.city.toLowerCase().includes(query) ||
          c.messages.some((m) => m.text.toLowerCase().includes(query))
        );
      }
      return true;
    });
  }, [conversations, convSearch, searchQuery, filterTab]);

  const activeConv =
    conversations.find((c) => c.id === activeConversationId) ?? conversations[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.id, activeConv?.messages.length]);

  useEffect(() => {
    if (!callState.open) return;
    const timer = setInterval(() => {
      setCallState((prev) => ({ ...prev, seconds: prev.seconds + 1 }));
    }, 1000);
    return () => clearInterval(timer);
  }, [callState.open]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || activeConv.blocked) return;
    if (!messageInput.trim()) return;
    sendMessage(activeConv.id, messageInput);
    setMessageInput('');
    setShowEmojiBar(false);
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeConv) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        sendMessage(activeConv.id, '', { type: 'image', url: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSendAudioNote = () => {
    if (!activeConv || activeConv.blocked) return;
    sendMessage(activeConv.id, 'Note vocale', { type: 'audio', duration: '0:14' });
    pushToast('Note vocale envoyée.', 'success');
  };

  const formatCallTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col w-full h-[calc(100vh-5rem)] overflow-hidden">
      <div className="flex flex-1 w-full overflow-hidden">
        {/* Left Column: Conversations List */}
        <aside
          className={`${
            mobileShowChat ? 'hidden md:flex' : 'flex'
          } w-full md:w-[320px] bg-surface-container-low flex-col shrink-0 overflow-hidden border-r border-outline-variant/15`}
        >
          {/* Search & Filters */}
          <div className="p-4 flex flex-col gap-3 bg-surface-container-low">
            <div className="relative w-full">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[18px]">
                search
              </span>
              <input
                value={convSearch}
                onChange={(e) => setConvSearch(e.target.value)}
                className="w-full bg-surface-container text-on-surface pl-10 pr-4 py-2 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-secondary placeholder:text-outline"
                placeholder="Rechercher une discussion..."
                type="text"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setFilterTab('all')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  filterTab === 'all'
                    ? 'bg-secondary text-on-secondary'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Tous
              </button>
              <button
                type="button"
                onClick={() => setFilterTab('matches')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  filterTab === 'matches'
                    ? 'bg-secondary text-on-secondary font-semibold'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Matchs
              </button>
              <button
                type="button"
                onClick={() => setFilterTab('unread')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${
                  filterTab === 'unread'
                    ? 'bg-secondary text-on-secondary font-semibold'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span>Non lus</span>
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
              </button>
            </div>
          </div>

          {/* Conversations Scroll List */}
          <div className="flex-1 overflow-y-auto px-2 space-y-1 pb-6">
            {filteredConversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-on-surface-variant">
                Aucune conversation trouvée.
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const isActive = conv.id === activeConv?.id;
                const lastMsg = conv.messages[conv.messages.length - 1];
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => {
                      selectConversation(conv.id);
                      setMobileShowChat(true);
                    }}
                    className={`w-full text-left flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-all ${
                      isActive ? 'bg-surface-container-high' : 'hover:bg-surface-container/60'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <div className="w-12 h-12 rounded-full overflow-hidden">
                        <ResilientImage
                          src={conv.avatarUrl}
                          alt={conv.name}
                          fallbackLabel={conv.name}
                          className="w-full h-full rounded-full"
                        />
                      </div>
                      <span
                        className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-surface-container-low ${
                          conv.online ? 'bg-emerald-500' : 'bg-outline'
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <h3 className="text-sm font-medium text-on-surface truncate">
                          {conv.name}
                        </h3>
                        <span className="text-[11px] text-outline shrink-0 ml-2">
                          {lastMsg?.timestamp ?? ''}
                        </span>
                      </div>
                      <p
                        className={`text-xs truncate ${
                          conv.unreadCount > 0
                            ? 'text-on-surface font-medium'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        {conv.blocked
                          ? 'Conversation bloquée'
                          : lastMsg?.text ?? 'Nouveau match !'}
                      </p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-tertiary text-on-tertiary text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                        {conv.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Main Chat Column */}
        <section
          className={`${
            mobileShowChat ? 'flex' : 'hidden md:flex'
          } flex-1 flex-col bg-surface overflow-hidden`}
        >
          {activeConv ? (
            <>
              {/* Chat Header */}
              <div className="h-20 px-4 sm:px-6 flex items-center justify-between bg-surface-container-low/60 backdrop-blur-md shrink-0 border-b border-outline-variant/10">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    aria-label="Retour aux discussions"
                    className="md:hidden w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface shrink-0"
                  >
                    <span className="material-symbols-outlined">arrow_back</span>
                  </button>

                  <div className="relative shrink-0">
                    <div className="w-11 h-11 rounded-full overflow-hidden">
                      <ResilientImage
                        src={activeConv.avatarUrl}
                        alt={activeConv.name}
                        fallbackLabel={activeConv.name}
                        className="w-full h-full rounded-full"
                      />
                    </div>
                    <span
                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-surface ${
                        activeConv.online ? 'bg-emerald-500' : 'bg-outline'
                      }`}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-base sm:text-lg font-semibold text-on-surface truncate">
                        {activeConv.name}, {activeConv.age}
                      </h2>
                      {activeConv.isVip && (
                        <span className="text-[11px] text-tertiary font-medium shrink-0">
                          · VIP Match
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-on-surface-variant truncate">
                      {activeConv.profession} · {activeConv.city} ·{' '}
                      <span className={activeConv.online ? 'text-emerald-600 dark:text-emerald-400' : 'text-outline'}>
                        {activeConv.online ? 'En ligne' : 'Hors ligne'}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setCallState({ open: true, mode: 'audio', seconds: 0, muted: false })
                    }
                    className="w-10 h-10 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface flex items-center justify-center transition-colors"
                    title="Appel audio"
                  >
                    <span className="material-symbols-outlined text-[20px]">call</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCallState({ open: true, mode: 'video', seconds: 0, muted: false })
                    }
                    className="w-10 h-10 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface flex items-center justify-center transition-colors"
                    title="Appel vidéo"
                  >
                    <span className="material-symbols-outlined text-[20px]">videocam</span>
                  </button>
                  <div className="w-px h-6 bg-outline-variant/40 mx-0.5 hidden sm:block" />
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(true)}
                    className="w-10 h-10 rounded-full bg-surface-container hover:bg-error-container/50 hover:text-error text-on-surface flex items-center justify-center transition-colors"
                    title="Signaler ou Bloquer"
                  >
                    <span className="material-symbols-outlined text-[20px]">shield</span>
                  </button>
                </div>
              </div>

              {/* Chat Body / Messages */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 flex flex-col">
                <div className="flex justify-center my-1">
                  <span className="text-[11px] bg-surface-container px-3 py-1 rounded-full text-outline">
                    Aujourd'hui
                  </span>
                </div>

                {activeConv.messages.map((msg) => {
                  const showOrig = !!showOriginalIds[msg.id];
                  if (msg.sender === 'them') {
                    return (
                      <div key={msg.id} className="flex items-end gap-2.5 max-w-lg">
                        <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 mb-1">
                          <ResilientImage
                            src={activeConv.avatarUrl}
                            alt={activeConv.name}
                            fallbackLabel={activeConv.name}
                            className="w-full h-full rounded-full"
                          />
                        </div>
                        <div className="flex flex-col">
                          <div className="bg-surface-container text-on-surface p-3.5 rounded-2xl rounded-bl-sm shadow-sm space-y-1.5">
                            <p className="text-sm leading-relaxed">
                              {showOrig && msg.originalText ? msg.originalText : msg.text}
                            </p>
                            {msg.originalText && (
                              <div className="pt-1.5 flex items-center justify-between gap-4 border-t border-outline-variant/25">
                                <span className="text-[11px] text-tertiary italic">
                                  {msg.translatedFrom ?? 'Traduction automatique'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShowOriginalIds((prev) => ({
                                      ...prev,
                                      [msg.id]: !prev[msg.id],
                                    }))
                                  }
                                  className="text-[11px] text-secondary hover:underline font-medium flex items-center gap-1"
                                >
                                  <span className="material-symbols-outlined text-[12px]">
                                    translate
                                  </span>
                                  <span>{showOrig ? 'Traduire' : "Voir l'original"}</span>
                                </button>
                              </div>
                            )}
                          </div>
                          <span className="text-[10px] text-outline mt-1 ml-1">
                            {msg.timestamp}
                          </span>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className="flex items-end justify-end gap-2.5 max-w-lg ml-auto"
                    >
                      <div className="flex flex-col items-end">
                        <div className="bg-secondary-container text-on-secondary-container p-3.5 rounded-2xl rounded-br-sm shadow-md space-y-2">
                          {msg.attachmentType === 'image' && msg.attachmentUrl && (
                            <div className="w-56 h-40 rounded-xl overflow-hidden">
                              <ResilientImage
                                src={msg.attachmentUrl}
                                alt="Pièce jointe"
                                fallbackIcon="image"
                                className="w-full h-full rounded-xl"
                              />
                            </div>
                          )}
                          {msg.attachmentType === 'audio' ? (
                            <div className="flex items-center gap-3 min-w-[180px]">
                              <span className="material-symbols-outlined text-secondary">
                                graphic_eq
                              </span>
                              <div className="flex-1 h-1.5 bg-on-secondary-container/25 rounded-full">
                                <div className="w-2/3 h-full bg-secondary rounded-full" />
                              </div>
                              <span className="text-xs font-mono tabular-nums">
                                {msg.audioDuration ?? '0:14'}
                              </span>
                            </div>
                          ) : (
                            msg.text && <p className="text-sm leading-relaxed">{msg.text}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 mt-1 mr-1 text-outline">
                          <span className="text-[10px]">{msg.timestamp}</span>
                          <span className="material-symbols-outlined text-[14px] text-secondary">
                            done_all
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Emoji Bar */}
              {showEmojiBar && (
                <div className="px-6 py-2 bg-surface-container-low border-t border-outline-variant/10 flex items-center gap-2">
                  {CHAT_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setMessageInput((t) => `${t}${em}`)}
                      className="w-8 h-8 rounded-lg hover:bg-surface-container-high flex items-center justify-center text-base"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}

              {/* Bottom Chat Input Bar */}
              <form
                onSubmit={handleSend}
                className="p-4 sm:px-6 bg-surface-container-low border-t border-outline-variant/10 flex items-center gap-3"
              >
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImagePick}
                  className="hidden"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    disabled={activeConv.blocked}
                    className="w-10 h-10 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-colors disabled:opacity-40"
                    title="Envoyer une photo"
                  >
                    <span className="material-symbols-outlined text-[20px]">image</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEmojiBar((v) => !v)}
                    disabled={activeConv.blocked}
                    className="w-10 h-10 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-colors disabled:opacity-40"
                    title="Émojis"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      sentiment_satisfied
                    </span>
                  </button>
                </div>

                <div className="flex-1">
                  <input
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    disabled={activeConv.blocked}
                    className="w-full bg-surface-container text-on-surface px-4 py-3 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-secondary placeholder:text-outline disabled:opacity-50"
                    placeholder={
                      activeConv.blocked
                        ? 'Vous avez bloqué cette conversation'
                        : 'Écrivez votre message...'
                    }
                    type="text"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSendAudioNote}
                    disabled={activeConv.blocked}
                    className="w-10 h-10 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-colors disabled:opacity-40"
                    title="Envoyer une note vocale"
                  >
                    <span className="material-symbols-outlined text-[20px]">mic</span>
                  </button>
                  <button
                    type="submit"
                    disabled={activeConv.blocked || !messageInput.trim()}
                    className="w-11 h-11 rounded-full bg-secondary text-on-secondary hover:opacity-90 flex items-center justify-center transition-opacity shadow-md disabled:opacity-40"
                    title="Envoyer le message"
                  >
                    <span className="material-symbols-outlined text-[20px]">send</span>
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-on-surface-variant">
              Sélectionnez une conversation pour commencer à discuter.
            </div>
          )}
        </section>
      </div>

      {/* Simulated Audio / Video Call Modal */}
      {callState.open && activeConv && (
        <div className="fixed inset-0 z-[80] bg-surface-container-lowest/95 backdrop-blur-xl flex flex-col items-center justify-center p-6">
          <div className="max-w-sm w-full rounded-3xl bg-surface-container-high p-8 flex flex-col items-center text-center gap-5 border border-outline-variant/20 shadow-2xl">
            <span className="text-xs font-medium text-secondary">
              {callState.mode === 'video' ? 'Appel vidéo Loveora' : 'Appel audio Loveora'}
            </span>
            <div className="w-28 h-28 rounded-full overflow-hidden ring-4 ring-secondary/40">
              <ResilientImage
                src={activeConv.avatarUrl}
                alt={activeConv.name}
                fallbackLabel={activeConv.name}
                className="w-full h-full rounded-full"
              />
            </div>
            <div>
              <h3 className="font-display text-2xl font-semibold text-on-surface">
                {activeConv.name}
              </h3>
              <p className="text-sm text-emerald-400 font-mono tabular-nums mt-1">
                {callState.seconds < 2
                  ? 'Connexion en cours...'
                  : `En ligne · ${formatCallTime(callState.seconds)}`}
              </p>
            </div>
            <div className="flex items-center gap-4 mt-4">
              <button
                type="button"
                onClick={() => setCallState((s) => ({ ...s, muted: !s.muted }))}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                  callState.muted
                    ? 'bg-tertiary-container text-tertiary'
                    : 'bg-surface-container text-on-surface'
                }`}
                aria-label={callState.muted ? 'Activer le micro' : 'Couper le micro'}
              >
                <span className="material-symbols-outlined">
                  {callState.muted ? 'mic_off' : 'mic'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setCallState((s) => ({ ...s, open: false }))}
                className="w-14 h-14 rounded-full bg-error text-on-error flex items-center justify-center hover:opacity-90"
                aria-label="Raccrocher"
              >
                <span className="material-symbols-outlined">call_end</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report / Block Modal */}
      {reportModalOpen && activeConv && (
        <div
          className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setReportModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-surface-container-high p-6 shadow-2xl border border-outline-variant/20 flex flex-col gap-4"
          >
            <h3 className="font-display text-lg font-semibold text-on-surface">
              Sécurité · {activeConv.name}
            </h3>
            <p className="text-xs text-on-surface-variant">
              Signalez un comportement suspect à notre équipe de modération ou bloquez cet utilisateur.
            </p>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="bg-surface-container text-on-surface px-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
            >
              <option value="Contenu ou comportement inapproprié">
                Contenu ou comportement inapproprié
              </option>
              <option value="Spam ou sollicitation commerciale">
                Spam ou sollicitation commerciale
              </option>
              <option value="Usurpation d'identité">Usurpation d'identité</option>
            </select>
            <div className="flex flex-wrap items-center justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-surface-container text-on-surface text-sm"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  blockOrReportConversation(activeConv.id, reportReason, false);
                  setReportModalOpen(false);
                }}
                className="px-4 py-2 rounded-xl bg-secondary-container text-on-secondary-container text-sm font-semibold"
              >
                Signaler
              </button>
              <button
                type="button"
                onClick={() => {
                  blockOrReportConversation(activeConv.id, reportReason, true);
                  setReportModalOpen(false);
                }}
                className="px-4 py-2 rounded-xl bg-error-container text-error text-sm font-semibold"
              >
                Bloquer &amp; Signaler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
