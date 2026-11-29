import React, { useMemo, useRef, useState } from 'react';
import { useLoveora } from '../../context/LoveoraContext';
import { getScopeLabel, matchesCountryScope } from '../../data/countries';
import { Story } from '../../types/loveora';
import { ResilientImage } from '../ResilientImage';
import { SearchGroundingCard } from '../SearchGroundingCard';

const QUICK_EMOJIS = ['✨', '❤️', '☕', '🌅', '🎨', '🎶', '✈️', '🇫🇷', '🇨🇲', '🇨🇮', '🇸🇳', '🇨🇦'];
const QUICK_HASHTAGS = ['#ParisLove', '#AbidjanByNight', '#DakarVibes', '#MontrealMeetup', '#Rencontre'];
const TRENDING_TAGS = [
  { tag: '#ParisLove', count: '14.2k publications' },
  { tag: '#AbidjanByNight', count: '9.8k publications' },
  { tag: '#DakarVibes', count: '7.5k publications' },
  { tag: '#MontrealMeetup', count: '5.1k publications' },
];

export const FeedPage: React.FC = () => {
  const {
    currentUser,
    stories,
    posts,
    discoverProfiles,
    likedProfileIds,
    vip,
    searchQuery,
    selectedCountry,
    setSelectedCountry,
    createPost,
    toggleLikePost,
    addCommentToPost,
    deletePost,
    addStory,
    markStoryViewed,
    likeDiscoverProfile,
    setActivePage,
    pushToast,
  } = useLoveora();

  const [postText, setPostText] = useState('');
  const [postImage, setPostImage] = useState('');
  const [postAudience, setPostAudience] = useState<'public' | 'matches'>('public');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showImageInput, setShowImageInput] = useState(false);
  const [activeHashtagFilter, setActiveHashtagFilter] = useState<string | null>(null);
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [translatedPosts, setTranslatedPosts] = useState<Record<string, boolean>>({});
  const [viewingStory, setViewingStory] = useState<Story | null>(null);
  const [creatingStory, setCreatingStory] = useState(false);
  const [storyCaption, setStoryCaption] = useState('');
  const [storyMediaUrl, setStoryMediaUrl] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (!matchesCountryScope(post.countryCode, selectedCountry, post.authorCity)) {
        return false;
      }
      if (activeHashtagFilter) {
        const matchesTag =
          post.hashtags.some((h) => h.toLowerCase() === activeHashtagFilter.toLowerCase()) ||
          post.content.toLowerCase().includes(activeHashtagFilter.toLowerCase());
        if (!matchesTag) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          post.authorName.toLowerCase().includes(q) ||
          post.authorCity.toLowerCase().includes(q) ||
          post.content.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [posts, selectedCountry, activeHashtagFilter, searchQuery]);

  const visibleStories = useMemo(() => {
    if (!selectedCountry || selectedCountry === 'ALL') return stories;
    const matched = stories.filter((s) =>
      matchesCountryScope(s.countryCode, selectedCountry, s.city)
    );
    return matched.length > 0 ? matched : stories;
  }, [stories, selectedCountry]);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postText.trim() && !postImage.trim()) {
      pushToast('Écrivez un message ou ajoutez une photo avant de publier.', 'warning');
      return;
    }
    createPost({
      content: postText.trim(),
      imageUrl: postImage.trim() || undefined,
      audience: postAudience,
    });
    setPostText('');
    setPostImage('');
    setShowImageInput(false);
    setShowEmojiPicker(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPostImage(reader.result);
        setShowImageInput(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const suggestedProfiles = useMemo(() => {
    const scoped = discoverProfiles.filter((p) =>
      matchesCountryScope(p.countryCode, selectedCountry, p.city)
    );
    return (scoped.length > 0 ? scoped : discoverProfiles).slice(0, 3);
  }, [discoverProfiles, selectedCountry]);

  const activeScopeInfo = getScopeLabel(selectedCountry);

  return (
    <div className="flex flex-col w-full">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Central Feed Column */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Stories Bar */}
          <div className="w-full bg-surface-container-low rounded-2xl p-4 shadow-sm overflow-x-auto flex items-center gap-4 scrollbar-none border border-outline-variant/10">
            <button
              type="button"
              onClick={() => setCreatingStory(true)}
              className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
            >
              <div className="relative w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center border-2 border-secondary group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-secondary text-[24px]">add</span>
                <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-secondary text-on-secondary flex items-center justify-center text-[11px] font-bold">
                  +
                </div>
              </div>
              <span className="text-xs font-medium text-on-surface">Ma Story</span>
            </button>

            {visibleStories.map((story) => (
              <button
                key={story.id}
                type="button"
                onClick={() => {
                  setViewingStory(story);
                  markStoryViewed(story.id);
                }}
                className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
              >
                <div
                  className={`w-16 h-16 rounded-full p-0.5 group-hover:scale-105 transition-transform ${
                    story.viewed
                      ? 'bg-outline-variant/60'
                      : 'bg-gradient-to-tr from-tertiary to-secondary'
                  }`}
                >
                  <div className="w-full h-full rounded-full bg-surface overflow-hidden p-0.5">
                    <ResilientImage
                      src={story.avatarUrl}
                      alt={story.authorName}
                      fallbackLabel={story.authorName}
                      className="w-full h-full rounded-full"
                    />
                  </div>
                </div>
                <span className="text-xs text-on-surface-variant truncate w-16 text-center">
                  {story.authorAge ? `${story.authorName}, ${story.authorAge}` : story.authorName}
                </span>
              </button>
            ))}
          </div>

          {/* Quick Post Box */}
          <form
            onSubmit={handlePublish}
            className="w-full bg-surface-container-low rounded-2xl p-4 shadow-sm flex flex-col gap-4 border border-outline-variant/10"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full overflow-hidden shrink-0">
                <ResilientImage
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  fallbackLabel={currentUser.name}
                  className="w-full h-full rounded-full"
                />
              </div>
              <input
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                className="w-full bg-surface-container text-on-surface px-4 py-3 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-secondary placeholder:text-outline"
                placeholder="Qu'avez-vous à partager aujourd'hui ?"
                type="text"
              />
            </div>

            {showImageInput && (
              <div className="flex flex-col gap-2 bg-surface-container p-3 rounded-xl">
                <div className="flex items-center gap-2">
                  <input
                    value={postImage}
                    onChange={(e) => setPostImage(e.target.value)}
                    placeholder="Coller l'URL d'une image ou importer un fichier..."
                    className="flex-1 bg-surface-container-high text-on-surface px-3 py-2 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-secondary"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-2 bg-secondary-container text-on-secondary-container rounded-lg text-xs font-medium hover:opacity-90 whitespace-nowrap"
                  >
                    Choisir un fichier
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPostImage('');
                      setShowImageInput(false);
                    }}
                    className="p-1.5 text-outline hover:text-on-surface"
                    aria-label="Retirer l'image"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>
                {postImage && (
                  <div className="h-44 rounded-lg overflow-hidden">
                    <ResilientImage
                      src={postImage}
                      alt="Aperçu"
                      fallbackIcon="image"
                      className="w-full h-full rounded-lg"
                    />
                  </div>
                )}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />

            {showEmojiPicker && (
              <div className="flex flex-wrap items-center gap-2 bg-surface-container p-3 rounded-xl">
                {QUICK_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setPostText((t) => `${t}${emoji}`)}
                    className="w-8 h-8 rounded-lg hover:bg-surface-container-high flex items-center justify-center text-base transition-colors"
                  >
                    {emoji}
                  </button>
                ))}
                <div className="w-full h-px bg-outline-variant/15 my-1" />
                {QUICK_HASHTAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setPostText((t) => (t ? `${t} ${tag}` : tag))}
                    className="px-2.5 py-1 rounded-full bg-surface-container-high text-xs text-secondary hover:bg-secondary-container hover:text-on-secondary-container transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-surface-container-high">
              <div className="flex items-center gap-1 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setShowImageInput((v) => !v)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-secondary text-[20px]">image</span>
                  <span className="text-xs font-medium hidden sm:inline">Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPostText((t) => (t ? `${t} 🎥` : 'Moment vidéo en direct 🎥'));
                    pushToast('Mode vidéo rapide prêt à publier.', 'info');
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-tertiary text-[20px]">videocam</span>
                  <span className="text-xs font-medium hidden sm:inline">Vidéo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker((v) => !v)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-amber-400 text-[20px]">
                    sentiment_satisfied
                  </span>
                  <span className="text-xs font-medium hidden sm:inline">Emoji</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-primary text-[20px]">tag</span>
                  <span className="text-xs font-medium hidden sm:inline">Hashtags</span>
                </button>
              </div>

              <div className="flex items-center gap-3 ml-auto">
                <select
                  aria-label="Audience de la publication"
                  value={postAudience}
                  onChange={(e) => setPostAudience(e.target.value as 'public' | 'matches')}
                  className="bg-surface-container text-on-surface text-xs px-3 py-1.5 rounded-full focus:outline-none cursor-pointer"
                >
                  <option value="public">🌍 Public</option>
                  <option value="matches">❤️ Matchs uniquement</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-secondary text-on-secondary rounded-full text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  Publier
                </button>
              </div>
            </div>
          </form>

          {/* Active Filter Indicator */}
          {(activeHashtagFilter || selectedCountry !== 'ALL') && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-secondary-container/25 border border-secondary/30 text-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[18px]">filter_alt</span>
                <span>
                  Filtres actifs :{' '}
                  {activeHashtagFilter && <strong className="text-secondary">{activeHashtagFilter}</strong>}
                  {activeHashtagFilter && selectedCountry !== 'ALL' && ' · '}
                  {selectedCountry !== 'ALL' && (
                    <strong>
                      {activeScopeInfo.flag} {activeScopeInfo.label}
                    </strong>
                  )}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {activeHashtagFilter && (
                  <button
                    type="button"
                    onClick={() => setActiveHashtagFilter(null)}
                    className="text-xs text-secondary hover:underline"
                  >
                    Effacer le hashtag
                  </button>
                )}
                {selectedCountry !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCountry('ALL')}
                    className="text-xs text-secondary hover:underline"
                  >
                    Toutes les régions
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Posts Feed List */}
          <div className="flex flex-col gap-6">
            {filteredPosts.length === 0 ? (
              <div className="bg-surface-container-low rounded-2xl p-10 text-center border border-outline-variant/10">
                <span className="material-symbols-outlined text-4xl text-outline mb-2">
                  feed
                </span>
                <h3 className="font-display text-lg font-semibold text-on-surface">
                  Aucune publication correspondante
                </h3>
                <p className="text-sm text-on-surface-variant mt-1">
                  Modifiez votre recherche ou réinitialisez les filtres pour explorer tout le fil Loveora.
                </p>
                {activeHashtagFilter && (
                  <button
                    type="button"
                    onClick={() => setActiveHashtagFilter(null)}
                    className="mt-4 px-4 py-2 bg-secondary text-on-secondary rounded-full text-sm font-medium"
                  >
                    Afficher toutes les publications
                  </button>
                )}
              </div>
            ) : (
              filteredPosts.map((post) => {
                const isTranslated = !!translatedPosts[post.id];
                const isCommentsOpen = !!expandedComments[post.id];
                const isMine = post.authorId === currentUser.id;
                return (
                  <article
                    key={post.id}
                    className="w-full bg-surface-container-low rounded-2xl p-5 shadow-sm flex flex-col gap-4 border border-outline-variant/10"
                  >
                    {/* Post Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-surface-container shrink-0">
                          <ResilientImage
                            src={post.authorAvatar}
                            alt={post.authorName}
                            fallbackLabel={post.authorName}
                            className="w-full h-full rounded-full"
                          />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-display font-semibold text-on-surface">
                              {post.authorName}
                            </span>
                            <span className="text-xs text-primary">
                              {post.countryFlag} {post.authorCity}
                            </span>
                            {post.audience === 'matches' && (
                              <span className="text-[11px] text-tertiary">· Matchs</span>
                            )}
                          </div>
                          <span className="text-xs text-on-surface-variant">{post.timestamp}</span>
                        </div>
                      </div>

                      {isMine ? (
                        <button
                          type="button"
                          onClick={() => deletePost(post.id)}
                          aria-label="Supprimer la publication"
                          className="w-8 h-8 rounded-full hover:bg-error-container/40 flex items-center justify-center text-on-surface-variant hover:text-error transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            pushToast(`Publication de ${post.authorName} enregistrée.`, 'info')
                          }
                          aria-label="Enregistrer la publication"
                          className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant"
                        >
                          <span className="material-symbols-outlined text-[20px]">bookmark_add</span>
                        </button>
                      )}
                    </div>

                    {/* Post Content */}
                    <div className="flex flex-col gap-2">
                      <p className="text-[15px] leading-relaxed text-on-surface">
                        {isTranslated && post.translatedContent
                          ? post.translatedContent
                          : post.content}
                      </p>
                      {post.translatedContent && (
                        <div>
                          <button
                            type="button"
                            onClick={() =>
                              setTranslatedPosts((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
                            }
                            className="text-xs text-tertiary hover:underline inline-flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-[15px]">translate</span>
                            <span>
                              {isTranslated ? 'Voir en français' : 'Traduire en un clic'}
                            </span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Post Media */}
                    {post.imageUrl && (
                      <div className="w-full h-80 rounded-xl overflow-hidden">
                        <ResilientImage
                          src={post.imageUrl}
                          alt={`Photo de ${post.authorName}`}
                          fallbackIcon="photo"
                          className="w-full h-full rounded-xl"
                        />
                      </div>
                    )}

                    {/* Post Interactions */}
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => toggleLikePost(post.id)}
                          aria-label="J'aime"
                          className="flex items-center gap-2 text-on-surface-variant hover:text-tertiary transition-colors group"
                        >
                          <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center group-hover:bg-tertiary-container transition-colors">
                            <span
                              className={`material-symbols-outlined text-tertiary ${
                                post.likedByMe ? 'material-symbols-filled' : ''
                              }`}
                            >
                              favorite
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-on-surface tabular-nums">
                            {post.likes}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
                          }
                          aria-label="Commentaires"
                          className="flex items-center gap-2 text-on-surface-variant hover:text-secondary transition-colors group"
                        >
                          <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center group-hover:bg-secondary-container transition-colors">
                            <span className="material-symbols-outlined text-secondary">
                              chat_bubble
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-on-surface tabular-nums">
                            {post.comments.length}
                          </span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(window.location.href).catch(() => {});
                          pushToast('Lien de la publication copié !', 'success');
                        }}
                        aria-label="Partager"
                        className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
                      >
                        <span className="material-symbols-outlined text-[20px]">share</span>
                      </button>
                    </div>

                    {/* Comments Section */}
                    {isCommentsOpen && (
                      <div className="pt-3 border-t border-outline-variant/15 flex flex-col gap-3">
                        {post.comments.map((comment) => (
                          <div key={comment.id} className="flex items-start gap-2.5">
                            <div className="w-8 h-8 rounded-full overflow-hidden shrink-0">
                              <ResilientImage
                                src={comment.authorAvatar}
                                alt={comment.authorName}
                                fallbackLabel={comment.authorName}
                                className="w-full h-full rounded-full"
                              />
                            </div>
                            <div className="flex-1 bg-surface-container rounded-2xl px-3.5 py-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-on-surface">
                                  {comment.authorName} · {comment.authorCity}
                                </span>
                                <span className="text-[11px] text-outline">
                                  {comment.timestamp}
                                </span>
                              </div>
                              <p className="text-xs text-on-surface-variant mt-1">{comment.text}</p>
                            </div>
                          </div>
                        ))}
                        <div className="flex items-center gap-2 mt-1">
                          <input
                            type="text"
                            value={commentInputs[post.id] ?? ''}
                            onChange={(e) =>
                              setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const val = commentInputs[post.id] ?? '';
                                if (val.trim()) {
                                  addCommentToPost(post.id, val);
                                  setCommentInputs((prev) => ({ ...prev, [post.id]: '' }));
                                }
                              }
                            }}
                            placeholder="Écrire un commentaire..."
                            className="flex-1 bg-surface-container text-on-surface px-3.5 py-2 rounded-full text-xs focus:outline-none focus:ring-1 focus:ring-secondary"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const val = commentInputs[post.id] ?? '';
                              if (val.trim()) {
                                addCommentToPost(post.id, val);
                                setCommentInputs((prev) => ({ ...prev, [post.id]: '' }));
                              }
                            }}
                            className="px-3.5 py-2 bg-secondary text-on-secondary rounded-full text-xs font-semibold hover:opacity-90"
                          >
                            Envoyer
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </div>

        {/* Right Sidebar Column */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Premium Trial Status Card */}
          <div className="w-full bg-gradient-to-br from-secondary-container/40 to-tertiary-container/30 rounded-2xl p-5 shadow-sm flex flex-col gap-4 relative overflow-hidden border border-secondary/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[22px]">
                  workspace_premium
                </span>
                <span className="font-display font-semibold text-on-surface">LOVEORA VIP</span>
              </div>
              <span className="bg-secondary text-on-secondary px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums">
                2,50 € / mois
              </span>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              {vip.status === 'vip' ? (
                <>
                  Votre accès <span className="text-tertiary font-bold">VIP Illimité</span> est actif ({vip.daysRemaining} jours restants).
                </>
              ) : (
                <>
                  Il vous reste <span className="text-tertiary font-bold">{vip.daysRemaining} jours</span> d'essai gratuit. Profitez des likes illimités et du mode furtif !
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => setActivePage('vip')}
              className="w-full py-2.5 bg-gradient-to-r from-secondary to-tertiary text-on-secondary rounded-xl font-display font-semibold text-sm shadow-md hover:opacity-95 transition-opacity"
            >
              {vip.status === 'vip' ? 'Voir mes avantages VIP' : "Activer l'abonnement VIP"}
            </button>
          </div>

          {/* Suggested Profiles (Potential Matches) */}
          <div className="w-full bg-surface-container-low rounded-2xl p-5 shadow-sm flex flex-col gap-4 border border-outline-variant/10">
            <div className="flex items-center justify-between">
              <span className="font-display font-semibold text-on-surface">Matchs potentiels</span>
              <button
                type="button"
                onClick={() => setActivePage('discover')}
                className="text-xs text-secondary hover:underline font-medium"
              >
                Voir tout
              </button>
            </div>
            <div className="flex flex-col gap-4">
              {suggestedProfiles.map((prof) => {
                const isLiked = likedProfileIds.includes(prof.id);
                return (
                  <div key={prof.id} className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActivePage('discover')}
                      className="flex items-center gap-3 text-left min-w-0"
                    >
                      <div className="w-12 h-12 rounded-full overflow-hidden shrink-0">
                        <ResilientImage
                          src={prof.avatarUrl}
                          alt={prof.name}
                          fallbackLabel={prof.name}
                          className="w-full h-full rounded-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-display font-semibold text-on-surface text-sm truncate">
                            {prof.name.split(' ')[0]}, {prof.age}
                          </span>
                          <span className="text-[11px] text-primary shrink-0">
                            {prof.countryFlag} {prof.city}
                          </span>
                        </div>
                        <span className="text-xs text-on-surface-variant tabular-nums">
                          {prof.compatibility}% de compatibilité
                        </span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const matched = likeDiscoverProfile(prof, false);
                        if (matched) {
                          pushToast(`C'est un Match avec ${prof.name.split(' ')[0]} !`, 'success');
                        }
                      }}
                      aria-label={`Aimer le profil de ${prof.name}`}
                      className={`w-10 h-10 rounded-full flex items-center justify-center hover:scale-105 transition-transform shrink-0 ${
                        isLiked
                          ? 'bg-tertiary text-on-tertiary'
                          : 'bg-secondary-container text-on-secondary-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px] material-symbols-filled">
                        favorite
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Trending Hashtags Card */}
          <div className="w-full bg-surface-container-low rounded-2xl p-5 shadow-sm flex flex-col gap-3 border border-outline-variant/10">
            <div className="flex items-center justify-between">
              <span className="font-display font-semibold text-on-surface">Tendances Hashtags</span>
              <span className="material-symbols-outlined text-tertiary text-[18px]">trending_up</span>
            </div>
            <div className="flex flex-col gap-1">
              {TRENDING_TAGS.map((item) => {
                const active = activeHashtagFilter === item.tag;
                return (
                  <button
                    key={item.tag}
                    type="button"
                    onClick={() =>
                      setActiveHashtagFilter((prev) => (prev === item.tag ? null : item.tag))
                    }
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-colors text-left ${
                      active ? 'bg-secondary-container/40' : 'hover:bg-surface-container'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="text-sm text-on-surface font-semibold">{item.tag}</span>
                      <span className="text-xs text-on-surface-variant">{item.count}</span>
                    </div>
                    <span className="material-symbols-outlined text-outline text-[18px]">
                      {active ? 'close' : 'chevron_right'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Google Search Grounding Card */}
          <SearchGroundingCard
            onShareToFeed={(snippet) => {
              setPostText(snippet);
              window.scrollTo({ top: 0, behavior: 'smooth' });
              pushToast('Info ajoutée à votre zone de publication !', 'success');
            }}
          />
        </div>
      </div>

      {/* Story Viewer Modal */}
      {viewingStory && (
        <div
          className="fixed inset-0 z-[75] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setViewingStory(null)}
        >
          <div
            className="relative w-full max-w-md h-[78vh] rounded-3xl overflow-hidden bg-surface-container shadow-2xl flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <ResilientImage
              src={viewingStory.mediaUrl}
              alt={viewingStory.authorName}
              fallbackLabel={viewingStory.authorName}
              className="absolute inset-0 w-full h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/60" />

            <div className="relative z-10 p-4 flex flex-col gap-3">
              <div className="w-full h-1 bg-white/25 rounded-full overflow-hidden">
                <div className="h-full bg-secondary w-full rounded-full" />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-white/40">
                    <ResilientImage
                      src={viewingStory.avatarUrl}
                      alt={viewingStory.authorName}
                      fallbackLabel={viewingStory.authorName}
                      className="w-full h-full rounded-full"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {viewingStory.authorName} · {viewingStory.city}
                    </p>
                    <p className="text-xs text-white/75">{viewingStory.timestamp}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingStory(null)}
                  className="w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
            </div>

            <div className="relative z-10 p-5">
              <p className="text-sm text-white leading-relaxed">{viewingStory.caption}</p>
            </div>
          </div>
        </div>
      )}

      {/* Create Story Modal */}
      {creatingStory && (
        <div
          className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setCreatingStory(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              addStory(storyCaption, storyMediaUrl);
              setStoryCaption('');
              setStoryMediaUrl('');
              setCreatingStory(false);
            }}
            className="w-full max-w-md rounded-2xl bg-surface-container-high p-6 shadow-2xl border border-outline-variant/20 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-on-surface">
                Publier une Story 24h
              </h3>
              <button
                type="button"
                onClick={() => setCreatingStory(false)}
                className="text-outline hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-on-surface-variant">
                Légende de votre moment
              </label>
              <input
                type="text"
                value={storyCaption}
                onChange={(e) => setStoryCaption(e.target.value)}
                placeholder="Ex: Café matinal à Paris ☕✨"
                className="bg-surface-container text-on-surface px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-on-surface-variant">
                URL de l'image (optionnel, couverture utilisée par défaut)
              </label>
              <input
                type="url"
                value={storyMediaUrl}
                onChange={(e) => setStoryMediaUrl(e.target.value)}
                placeholder="https://..."
                className="bg-surface-container text-on-surface px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
              />
            </div>
            <div className="flex items-center justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setCreatingStory(false)}
                className="px-4 py-2 rounded-xl bg-surface-container text-on-surface text-sm"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-secondary text-on-secondary text-sm font-semibold hover:opacity-90"
              >
                Partager la Story
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
