import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  GoogleAuthProvider,
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  getCachedAccessToken,
  googleProvider,
  handleFirestoreError,
  OperationType,
  setCachedAccessToken,
} from '../firebase';
import { getCountryByCode } from '../data/countries';
import { getGeneratedContentForScope } from '../data/countryGenerator';
import {
  INITIAL_ADMIN_PAYOUT_ACCOUNT,
  INITIAL_ADMIN_STATE,
  INITIAL_CONVERSATIONS,
  INITIAL_DISCOVER_PROFILES,
  INITIAL_KYC_USERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_POSTS,
  INITIAL_REPORTS,
  INITIAL_STORIES,
  INITIAL_SUBSCRIPTION_PAYMENTS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER,
  INITIAL_VIP_STATE,
  INITIAL_WITHDRAWALS,
} from '../data/initialData';
import {
  AdminPayoutAccount,
  AdminSystemState,
  AppNotification,
  Conversation,
  CountryCode,
  CurrentUserProfile,
  DiscoverProfile,
  FeedPost,
  GalleryPhoto,
  KycUser,
  MeetupSpot,
  ModerationReport,
  PageId,
  PaymentMethodId,
  PlanId,
  PrivacySettings,
  Story,
  SubscriptionPaymentRecord,
  Transaction,
  VipState,
  WithdrawalRequest,
} from '../types/loveora';

const STORAGE_KEY = 'loveora_saas_state_v1';
const THEME_STORAGE_KEY = 'loveora_theme_v1';
const ADMIN_EMAIL = 'princytiktok9@gmail.com';

export type ThemeMode = 'dark' | 'light';

function safeHttpsUrl(url: string | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('https://') && trimmed.length <= 1000) return trimmed;
  return '';
}

function clampString(val: string | undefined, maxLen: number): string {
  return (val ?? '').trim().slice(0, maxLen);
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'dark';
}

interface ToastItem {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

interface PersistedState {
  currentUser: CurrentUserProfile;
  stories: Story[];
  posts: FeedPost[];
  discoverProfiles: DiscoverProfile[];
  likedProfileIds: string[];
  passedProfileIds: string[];
  conversations: Conversation[];
  activeConversationId: string;
  vip: VipState;
  transactions: Transaction[];
  reports: ModerationReport[];
  kycUsers: KycUser[];
  withdrawals: WithdrawalRequest[];
  subscriptionPayments: SubscriptionPaymentRecord[];
  notifications: AppNotification[];
  notifSeededV2?: boolean;
  admin: AdminSystemState;
}

function hydrateNotificationsMigration(
  existing: AppNotification[] | undefined,
  alreadyMigrated?: boolean
): { notifications: AppNotification[]; notifSeededV2: boolean } {
  if (!existing || existing.length === 0) {
    return {
      notifications: alreadyMigrated ? [] : INITIAL_NOTIFICATIONS,
      notifSeededV2: true,
    };
  }
  if (alreadyMigrated) {
    return { notifications: existing, notifSeededV2: true };
  }
  const existingIds = new Set(existing.map((n) => n.id));
  const missingSeeds = INITIAL_NOTIFICATIONS.filter((seed) => !existingIds.has(seed.id));
  const patchedExisting = existing.map((n) => {
    const matchingSeed = INITIAL_NOTIFICATIONS.find((s) => s.id === n.id);
    if (!matchingSeed) return n;
    return {
      ...matchingSeed,
      ...n,
      conversationId: n.conversationId ?? matchingSeed.conversationId,
      senderName: n.senderName ?? matchingSeed.senderName,
      senderCity: n.senderCity ?? matchingSeed.senderCity,
      senderAvatar: n.senderAvatar ?? matchingSeed.senderAvatar,
    };
  });
  return {
    notifications: [...missingSeeds, ...patchedExisting],
    notifSeededV2: true,
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const migratedNotifs = hydrateNotificationsMigration(
        parsed.notifications,
        parsed.notifSeededV2
      );
      return {
        currentUser: parsed.currentUser ?? INITIAL_USER,
        stories: parsed.stories ?? INITIAL_STORIES,
        posts: parsed.posts ?? INITIAL_POSTS,
        discoverProfiles: parsed.discoverProfiles ?? INITIAL_DISCOVER_PROFILES,
        likedProfileIds: parsed.likedProfileIds ?? ['prof-elodie', 'prof-chloe'],
        passedProfileIds: parsed.passedProfileIds ?? [],
        conversations: parsed.conversations ?? INITIAL_CONVERSATIONS,
        activeConversationId: parsed.activeConversationId ?? INITIAL_CONVERSATIONS[0].id,
        vip: parsed.vip ?? INITIAL_VIP_STATE,
        transactions: parsed.transactions ?? INITIAL_TRANSACTIONS,
        reports: parsed.reports ?? INITIAL_REPORTS,
        kycUsers: parsed.kycUsers ?? INITIAL_KYC_USERS,
        withdrawals: parsed.withdrawals ?? INITIAL_WITHDRAWALS,
        subscriptionPayments: parsed.subscriptionPayments ?? INITIAL_SUBSCRIPTION_PAYMENTS,
        notifications: migratedNotifs.notifications,
        notifSeededV2: migratedNotifs.notifSeededV2,
        admin: {
          ...INITIAL_ADMIN_STATE,
          ...(parsed.admin ?? {}),
          payoutAccount: parsed.admin?.payoutAccount ?? INITIAL_ADMIN_PAYOUT_ACCOUNT,
        },
      };
    }
  } catch {
    // Fallback to seed data if storage is unavailable
  }
  return {
    currentUser: INITIAL_USER,
    stories: INITIAL_STORIES,
    posts: INITIAL_POSTS,
    discoverProfiles: INITIAL_DISCOVER_PROFILES,
    likedProfileIds: ['prof-elodie', 'prof-chloe'],
    passedProfileIds: [],
    conversations: INITIAL_CONVERSATIONS,
    activeConversationId: INITIAL_CONVERSATIONS[0].id,
    vip: INITIAL_VIP_STATE,
    transactions: INITIAL_TRANSACTIONS,
    reports: INITIAL_REPORTS,
    kycUsers: INITIAL_KYC_USERS,
    withdrawals: INITIAL_WITHDRAWALS,
    subscriptionPayments: INITIAL_SUBSCRIPTION_PAYMENTS,
    notifications: INITIAL_NOTIFICATIONS,
    notifSeededV2: true,
    admin: INITIAL_ADMIN_STATE,
  };
}

interface LoveoraContextValue extends PersistedState {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCountry: CountryCode;
  setSelectedCountry: (country: CountryCode) => void;
  toasts: ToastItem[];
  pushToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;

  // Feed Actions
  createPost: (payload: {
    content: string;
    imageUrl?: string;
    audience: 'public' | 'matches';
  }) => void;
  toggleLikePost: (postId: string) => void;
  addCommentToPost: (postId: string, text: string) => void;
  deletePost: (postId: string) => void;
  addStory: (caption: string, mediaUrl: string) => void;
  markStoryViewed: (storyId: string) => void;

  // Discover Actions
  likeDiscoverProfile: (profile: DiscoverProfile, isSuperLike?: boolean) => boolean;
  passDiscoverProfile: (profileId: string) => void;
  resetDiscoverQueue: () => void;
  activateBoost: () => void;
  openChatWithProfile: (profile: DiscoverProfile) => void;

  // Messaging Actions
  selectConversation: (conversationId: string) => void;
  sendMessage: (
    conversationId: string,
    text: string,
    attachment?: { type: 'image' | 'audio'; url?: string; duration?: string }
  ) => void;
  blockOrReportConversation: (conversationId: string, reason: string, block: boolean) => void;

  // Profile & Gallery Actions
  updateCurrentUser: (patch: Partial<CurrentUserProfile>) => void;
  updatePrivacy: (patch: Partial<PrivacySettings>) => void;
  addGalleryPhoto: (url: string, caption: string) => void;
  deleteGalleryPhoto: (photoId: string) => void;
  setMainGalleryPhoto: (photoId: string) => void;
  moveGalleryPhoto: (photoId: string, direction: 'left' | 'right') => void;

  // VIP Actions
  subscribeVip: (method: PaymentMethodId, detailLabel: string) => void;
  toggleAutoRenew: () => void;

  // Admin Actions
  resolveReport: (reportId: string, action: 'warned' | 'banned' | 'dismissed') => void;
  updateKycUser: (userId: string, patch: Partial<KycUser>) => void;
  handleWithdrawalAction: (withdrawalId: string, action: 'Validé' | 'Suspendu') => void;
  updatePayoutConfig: (schedule: string, minThreshold: number) => void;
  requestAdminPayout: (payload: {
    amount: number;
    method: string;
    accountDetails: string;
    partnerLabel?: string;
  }) => boolean;
  updateAdminPayoutAccount: (patch: Partial<AdminPayoutAccount>) => void;
  recordUserSubscriptionPayment: (payment: Omit<SubscriptionPaymentRecord, 'id' | 'date'>) => void;
  sendGlobalBroadcast: (title: string, body: string) => void;
  toggleMaintenanceMode: () => void;
  toggleEmergencyMode: () => void;
  purgeCache: () => void;

  // Notifications & Auth & Maps Spots
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  dismissNotification: (id: string) => void;
  respondToConnectionRequest: (notificationId: string, decision: 'accepted' | 'declined') => void;
  sendConnectionRequest: (profile: DiscoverProfile) => void;
  resetDemoData: () => void;
  firebaseUser: User | null;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  clearAuthError: () => void;
  isAdminUser: boolean;
  signInWithGoogle: (onboarding?: SignupOnboardingInput) => Promise<void>;
  signUpWithEmail: (
    email: string,
    password: string,
    onboarding: SignupOnboardingInput
  ) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  resetPasswordWithEmail: (email: string) => Promise<boolean>;
  signOutGoogle: () => Promise<void>;
  savedMeetupSpots: MeetupSpot[];
  saveMeetupSpot: (spot: Omit<MeetupSpot, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  deleteMeetupSpot: (spotId: string) => Promise<void>;

  // Payment & Workspace Gmail Integration
  gmailAccessToken: string | null;
  connectGmail: () => Promise<string | null>;
  disconnectGmail: () => void;
  processPayment: (params: {
    planId: PlanId;
    method: PaymentMethodId;
    detailLabel: string;
    billingEmail?: string;
    billingName?: string;
    billingCountry?: string;
  }) => Promise<Transaction>;
}

export interface SignupOnboardingInput {
  name?: string;
  age?: number;
  city?: string;
  countryCode?: string;
  relationshipGoal?: string;
  bio?: string;
}

const LoveoraContext = createContext<LoveoraContextValue | null>(null);

export const LoveoraProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activePage, setActivePage] = useState<PageId>('feed');
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>('ALL');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [savedMeetupSpots, setSavedMeetupSpots] = useState<MeetupSpot[]>([]);
  const [firestorePostIds, setFirestorePostIds] = useState<Set<string>>(new Set());
  const [firestoreNotifIds, setFirestoreNotifIds] = useState<Set<string>>(new Set());
  const [gmailAccessToken, setGmailAccessToken] = useState<string | null>(() =>
    getCachedAccessToken()
  );
  const [fatalError, setFatalError] = useState<Error | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const activePageRef = useRef(activePage);
  activePageRef.current = activePage;
  const firebaseUserRef = useRef(firebaseUser);
  firebaseUserRef.current = firebaseUser;
  const seededNotifUsersRef = useRef<Set<string>>(new Set());
  const pendingOnboardingRef = useRef<SignupOnboardingInput | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const isAdminUser =
    firebaseUser?.email === ADMIN_EMAIL && firebaseUser?.emailVerified === true;

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Ensure deterministic realistic profiles and posts exist for any selected country or continent scope
  useEffect(() => {
    const { profiles, posts } = getGeneratedContentForScope(selectedCountry);
    if (profiles.length === 0 && posts.length === 0) return;

    setState((prev) => {
      const existingProfileIds = new Set(prev.discoverProfiles.map((p) => p.id));
      const existingPostIds = new Set(prev.posts.map((p) => p.id));

      const missingProfiles = profiles.filter((p) => !existingProfileIds.has(p.id));
      const missingPosts = posts.filter((p) => !existingPostIds.has(p.id));

      if (missingProfiles.length === 0 && missingPosts.length === 0) {
        return prev;
      }

      return {
        ...prev,
        discoverProfiles: [...prev.discoverProfiles, ...missingProfiles],
        posts: [...prev.posts, ...missingPosts],
      };
    });
  }, [selectedCountry]);

  const pushToast = (message: string, type: ToastItem['type'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Firebase Auth listener & user profile hydration
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (!user) {
        setSavedMeetupSpots([]);
        setFirestorePostIds(new Set());
        setFirestoreNotifIds(new Set());
        setGmailAccessToken(null);
        setCachedAccessToken(null);
        return;
      }

      const publicPath = `users/${user.uid}`;
      const privatePath = `users/${user.uid}/private/info`;
      const nowIso = new Date().toISOString();

      try {
        const publicRef = doc(db, 'users', user.uid);
        const publicSnap = await getDoc(publicRef);
        const snapState = stateRef.current;
        const onboarding = pendingOnboardingRef.current;
        pendingOnboardingRef.current = null;

        if (!publicSnap.exists()) {
          const fallbackName =
            clampString(onboarding?.name || user.displayName || snapState.currentUser.name, 100) ||
            'Membre LOVEORA';
          const resolvedAge = Math.min(
            110,
            Math.max(18, Math.round(onboarding?.age || snapState.currentUser.age || 26))
          );
          const resolvedCity = clampString(
            onboarding?.city || snapState.currentUser.city,
            120
          );
          const resolvedCountry =
            clampString(onboarding?.countryCode || snapState.currentUser.countryCode, 3) || 'FR';
          const resolvedBio = clampString(
            onboarding?.bio !== undefined ? onboarding.bio : snapState.currentUser.bio,
            1000
          );
          const resolvedGoals = onboarding?.relationshipGoal
            ? [clampString(onboarding.relationshipGoal, 60)]
            : snapState.currentUser.relationshipGoals.slice(0, 10);
          const avatar = safeHttpsUrl(user.photoURL || snapState.currentUser.avatarUrl);
          const cover = safeHttpsUrl(snapState.currentUser.coverUrl);
          const payload = {
            uid: user.uid,
            name: fallbackName,
            age: resolvedAge,
            city: resolvedCity,
            originCity: clampString(snapState.currentUser.originCity, 120),
            countryCode: resolvedCountry,
            bio: resolvedBio,
            avatarUrl: avatar,
            coverUrl: cover,
            vipStatus: snapState.vip.status,
            languages: snapState.currentUser.languages.slice(0, 15),
            relationshipGoals: resolvedGoals,
            role: user.email === ADMIN_EMAIL && user.emailVerified ? 'admin' : 'user',
            createdAt: nowIso,
            updatedAt: nowIso,
          };
          await setDoc(publicRef, payload);
          setState((prev) => ({
            ...prev,
            currentUser: {
              ...prev.currentUser,
              id: user.uid,
              name: fallbackName,
              age: resolvedAge,
              city: resolvedCity || prev.currentUser.city,
              countryCode: resolvedCountry,
              bio: resolvedBio,
              relationshipGoals: resolvedGoals,
              avatarUrl: avatar || prev.currentUser.avatarUrl,
            },
          }));
        } else {
          const data = publicSnap.data();
          if (onboarding) {
            const onboardingPatch: Record<string, unknown> = { updatedAt: nowIso };
            if (onboarding.name?.trim()) onboardingPatch.name = clampString(onboarding.name, 100);
            if (onboarding.age) {
              onboardingPatch.age = Math.min(110, Math.max(18, Math.round(onboarding.age)));
            }
            if (onboarding.city?.trim()) onboardingPatch.city = clampString(onboarding.city, 120);
            if (onboarding.countryCode?.trim()) {
              onboardingPatch.countryCode = clampString(onboarding.countryCode, 3);
            }
            if (onboarding.bio?.trim()) onboardingPatch.bio = clampString(onboarding.bio, 1000);
            if (onboarding.relationshipGoal?.trim()) {
              onboardingPatch.relationshipGoals = [clampString(onboarding.relationshipGoal, 60)];
            }
            await updateDoc(publicRef, onboardingPatch);
            Object.assign(data, onboardingPatch);
          }
          setState((prev) => ({
            ...prev,
            currentUser: {
              ...prev.currentUser,
              id: user.uid,
              name: typeof data.name === 'string' && data.name ? data.name : prev.currentUser.name,
              age: typeof data.age === 'number' ? data.age : prev.currentUser.age,
              city: typeof data.city === 'string' && data.city ? data.city : prev.currentUser.city,
              originCity:
                typeof data.originCity === 'string' && data.originCity
                  ? data.originCity
                  : prev.currentUser.originCity,
              countryCode:
                typeof data.countryCode === 'string' && data.countryCode
                  ? data.countryCode
                  : prev.currentUser.countryCode,
              bio: typeof data.bio === 'string' ? data.bio : prev.currentUser.bio,
              avatarUrl:
                typeof data.avatarUrl === 'string' && data.avatarUrl
                  ? data.avatarUrl
                  : prev.currentUser.avatarUrl,
              coverUrl:
                typeof data.coverUrl === 'string' && data.coverUrl
                  ? data.coverUrl
                  : prev.currentUser.coverUrl,
              languages: Array.isArray(data.languages) ? data.languages : prev.currentUser.languages,
              relationshipGoals: Array.isArray(data.relationshipGoals)
                ? data.relationshipGoals
                : prev.currentUser.relationshipGoals,
            },
          }));
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.GET, publicPath);
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
        return;
      }

      try {
        const privateRef = doc(db, 'users', user.uid, 'private', 'info');
        const privateSnap = await getDoc(privateRef);
        const snapState = stateRef.current;

        if (!privateSnap.exists()) {
          const initialTrialVip: VipState = {
            status: 'trial',
            daysRemaining: 7,
            startedAt: 'À l’inscription',
            renewsAt: 'Dans 7 jours',
            autoRenew: true,
            boostTokens: 2,
            boostActiveUntil: null,
          };
          await setDoc(privateRef, {
            uid: user.uid,
            email: clampString(user.email || 'membre@loveora.app', 254),
            privacy: snapState.currentUser.privacy,
            vip: initialTrialVip,
            likedProfileIds: snapState.likedProfileIds.slice(0, 500),
            passedProfileIds: snapState.passedProfileIds.slice(0, 500),
            updatedAt: nowIso,
          });
          setState((prev) => ({
            ...prev,
            vip: initialTrialVip,
          }));
        } else {
          const pData = privateSnap.data();
          setState((prev) => ({
            ...prev,
            likedProfileIds: Array.isArray(pData.likedProfileIds)
              ? pData.likedProfileIds
              : prev.likedProfileIds,
            passedProfileIds: Array.isArray(pData.passedProfileIds)
              ? pData.passedProfileIds
              : prev.passedProfileIds,
            vip:
              pData.vip && typeof pData.vip === 'object'
                ? { ...prev.vip, ...(pData.vip as Partial<VipState>) }
                : prev.vip,
            currentUser: {
              ...prev.currentUser,
              privacy:
                pData.privacy && typeof pData.privacy === 'object'
                  ? { ...prev.currentUser.privacy, ...(pData.privacy as Partial<PrivacySettings>) }
                  : prev.currentUser.privacy,
            },
          }));
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.GET, privatePath);
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const toSafeFirestoreId = (rawId: string): string => {
    const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
    return cleaned || `notif-${Date.now()}`;
  };

  const persistNotificationToFirestore = async (uid: string, notif: AppNotification) => {
    const docId = toSafeFirestoreId(notif.id);
    const payload: Record<string, unknown> = {
      title: clampString(notif.title, 160) || 'Notification LOVEORA',
      body: clampString(notif.body, 500) || 'Nouvelle activité',
      type: notif.type,
      read: Boolean(notif.read),
      createdAt: notif.createdAt || new Date().toISOString(),
    };
    if (notif.senderId) payload.senderId = clampString(notif.senderId, 128);
    if (notif.senderName) payload.senderName = clampString(notif.senderName, 120);
    if (notif.senderCity) payload.senderCity = clampString(notif.senderCity, 120);
    const avatar = safeHttpsUrl(notif.senderAvatar);
    if (avatar) payload.senderAvatar = avatar;
    if (notif.countryCode && notif.countryCode.length >= 2) {
      payload.countryCode = clampString(notif.countryCode, 3);
    }
    if (notif.conversationId) payload.conversationId = clampString(notif.conversationId, 128);
    if (notif.actionStatus) payload.actionStatus = notif.actionStatus;

    try {
      await setDoc(doc(db, 'users', uid, 'notifications', docId), payload);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/notifications/${docId}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  // Firestore real-time listeners (strictly gated on authReady && firebaseUser)
  useEffect(() => {
    if (!authReady || !firebaseUser) return;

    const postsQuery = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(40));
    const unsubPosts = onSnapshot(
      postsQuery,
      (snapshot) => {
        const remoteIds = new Set<string>();
        const remotePosts: FeedPost[] = snapshot.docs.map((docSnap) => {
          remoteIds.add(docSnap.id);
          const d = docSnap.data();
          return {
            id: docSnap.id,
            authorId: String(d.authorId ?? ''),
            authorName: String(d.authorName ?? 'Membre LOVEORA'),
            authorCity: String(d.authorCity ?? ''),
            countryCode: String(d.countryCode ?? 'FR'),
            countryFlag: String(d.countryFlag ?? '🌍'),
            authorAvatar: String(d.authorAvatar ?? ''),
            timestamp:
              typeof d.createdAt === 'string'
                ? new Date(d.createdAt).toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : "À l'instant",
            content: String(d.content ?? ''),
            imageUrl: typeof d.imageUrl === 'string' && d.imageUrl ? d.imageUrl : undefined,
            hashtags: Array.isArray(d.hashtags) ? (d.hashtags as string[]) : [],
            audience: d.audience === 'matches' ? 'matches' : 'public',
            likes: typeof d.likesCount === 'number' ? d.likesCount : 0,
            likedByMe: false,
            comments: [],
          };
        });

        setFirestorePostIds(remoteIds);
        setState((prev) => {
          const existingLikedMap: Record<string, boolean> = {};
          const existingCommentsMap: Record<string, FeedPost['comments']> = {};
          for (const p of prev.posts) {
            existingLikedMap[p.id] = p.likedByMe;
            existingCommentsMap[p.id] = p.comments;
          }
          const hydratedRemote = remotePosts.map((rp) => ({
            ...rp,
            likedByMe: existingLikedMap[rp.id] ?? false,
            comments: existingCommentsMap[rp.id] ?? rp.comments,
          }));
          const nonRemote = prev.posts.filter((p) => !remoteIds.has(p.id));
          return {
            ...prev,
            posts: [...hydratedRemote, ...nonRemote],
          };
        });
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'posts');
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      }
    );

    const spotsQuery = query(
      collection(db, 'meetupSpots'),
      where('ownerId', '==', firebaseUser.uid)
    );
    const unsubSpots = onSnapshot(
      spotsQuery,
      (snapshot) => {
        const list: MeetupSpot[] = snapshot.docs
          .map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              ownerId: String(d.ownerId ?? firebaseUser.uid),
              title: String(d.title ?? ''),
              address: typeof d.address === 'string' ? d.address : undefined,
              mapsUri: String(d.mapsUri ?? ''),
              placeId: typeof d.placeId === 'string' ? d.placeId : undefined,
              lat: typeof d.lat === 'number' ? d.lat : undefined,
              lng: typeof d.lng === 'number' ? d.lng : undefined,
              city: typeof d.city === 'string' ? d.city : undefined,
              countryCode: String(d.countryCode ?? 'FR'),
              note: typeof d.note === 'string' ? d.note : undefined,
              createdAt: String(d.createdAt ?? new Date().toISOString()),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setSavedMeetupSpots(list);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'meetupSpots');
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      }
    );

    const notifsQuery = query(
      collection(db, 'users', firebaseUser.uid, 'notifications'),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const unsubNotifs = onSnapshot(
      notifsQuery,
      (snapshot) => {
        if (snapshot.empty && !seededNotifUsersRef.current.has(firebaseUser.uid)) {
          seededNotifUsersRef.current.add(firebaseUser.uid);
          const nowMs = Date.now();
          INITIAL_NOTIFICATIONS.forEach((seed, index) => {
            const seedCreatedAt = new Date(nowMs - index * 900_000).toISOString();
            void persistNotificationToFirestore(firebaseUser.uid, {
              ...seed,
              createdAt: seedCreatedAt,
            });
          });
          return;
        }

        const remoteIds = new Set<string>();
        const remoteNotifs: AppNotification[] = snapshot.docs.map((docSnap) => {
          remoteIds.add(docSnap.id);
          const d = docSnap.data();
          const createdAtStr = typeof d.createdAt === 'string' ? d.createdAt : '';
          const formattedTimestamp = createdAtStr
            ? new Date(createdAtStr).toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })
            : "À l'instant";
          const actionStatus =
            d.actionStatus === 'pending' ||
            d.actionStatus === 'accepted' ||
            d.actionStatus === 'declined'
              ? d.actionStatus
              : undefined;
          const validType: AppNotification['type'] =
            d.type === 'match' ||
            d.type === 'message' ||
            d.type === 'connection_request' ||
            d.type === 'broadcast' ||
            d.type === 'vip' ||
            d.type === 'system'
              ? d.type
              : 'system';

          return {
            id: docSnap.id,
            title: String(d.title ?? 'Notification'),
            body: String(d.body ?? ''),
            timestamp: formattedTimestamp,
            createdAt: createdAtStr || undefined,
            type: validType,
            read: Boolean(d.read),
            senderId: typeof d.senderId === 'string' ? d.senderId : undefined,
            senderName: typeof d.senderName === 'string' ? d.senderName : undefined,
            senderCity: typeof d.senderCity === 'string' ? d.senderCity : undefined,
            senderAvatar: typeof d.senderAvatar === 'string' ? d.senderAvatar : undefined,
            countryCode: typeof d.countryCode === 'string' ? d.countryCode : undefined,
            conversationId: typeof d.conversationId === 'string' ? d.conversationId : undefined,
            actionStatus,
          };
        });

        setFirestoreNotifIds(remoteIds);
        setState((prev) => ({
          ...prev,
          notifications: remoteNotifs,
        }));
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, `users/${firebaseUser.uid}/notifications`);
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      }
    );

    return () => {
      unsubPosts();
      unsubSpots();
      unsubNotifs();
    };
  }, [authReady, firebaseUser]);

  const appendNotification = (
    input: Omit<AppNotification, 'id' | 'timestamp' | 'createdAt'> & { id?: string }
  ) => {
    const nowIso = new Date().toISOString();
    const id = toSafeFirestoreId(
      input.id ?? `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    );
    const created: AppNotification = {
      ...input,
      id,
      timestamp: "À l'instant",
      createdAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      notifications: [created, ...prev.notifications],
    }));

    const activeUser = firebaseUserRef.current;
    if (activeUser) {
      void persistNotificationToFirestore(activeUser.uid, created);
    }
    return created;
  };

  const clearAuthError = () => setAuthError(null);

  const signInWithGoogle = async (onboarding?: SignupOnboardingInput) => {
    setAuthBusy(true);
    setAuthError(null);
    pendingOnboardingRef.current = onboarding ?? null;
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setGmailAccessToken(credential.accessToken);
        setCachedAccessToken(credential.accessToken);
      }
      pushToast(
        onboarding
          ? 'Bienvenue sur LOVEORA ! Votre profil est créé et synchronisé.'
          : 'Connexion réussie ! Vos données sont synchronisées.',
        'success'
      );
    } catch (err: unknown) {
      pendingOnboardingRef.current = null;
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('La fenêtre de connexion Google a été fermée avant la fin.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'Votre navigateur a bloqué la fenêtre Google. Autorisez les pop-ups puis réessayez.'
        );
      } else {
        setAuthError('La connexion Google n’a pas pu aboutir. Veuillez réessayer.');
      }
      if (code !== 'auth/popup-closed-by-user') {
        pushToast('La connexion Google n’a pas pu aboutir. Réessayez.', 'warning');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const mapEmailAuthError = (err: unknown, mode: 'signup' | 'signin' | 'reset'): string => {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';

    switch (code) {
      case 'auth/email-already-in-use':
        return 'Cette adresse e-mail est déjà utilisée. Connectez-vous ou utilisez Google.';
      case 'auth/invalid-email':
        return 'Veuillez saisir une adresse e-mail valide.';
      case 'auth/weak-password':
        return 'Le mot de passe est trop faible. Utilisez au moins 6 caractères.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return mode === 'reset'
          ? 'Aucun compte n’est associé à cette adresse e-mail.'
          : 'E-mail ou mot de passe incorrect.';
      case 'auth/user-disabled':
        return 'Ce compte a été désactivé.';
      case 'auth/too-many-requests':
        return 'Trop de tentatives. Patientez quelques instants avant de réessayer.';
      case 'auth/operation-not-allowed':
        return 'L’authentification par e-mail/mot de passe n’est pas encore activée dans Firebase Console (Authentication > Méthodes de connexion > Adresse e-mail/Mot de passe).';
      default:
        if (mode === 'signup') {
          return 'Impossible de créer le compte par e-mail. Veuillez réessayer.';
        }
        if (mode === 'reset') {
          return 'Impossible d’envoyer l’e-mail de réinitialisation. Veuillez réessayer.';
        }
        return 'La connexion par e-mail n’a pas pu aboutir. Veuillez réessayer.';
    }
  };

  const signUpWithEmail = async (
    email: string,
    password: string,
    onboarding: SignupOnboardingInput
  ) => {
    const cleanEmail = email.trim().toLowerCase();
    setAuthBusy(true);
    setAuthError(null);
    pendingOnboardingRef.current = onboarding;
    try {
      const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      const displayName = clampString(onboarding.name, 100);
      if (displayName) {
        try {
          await updateProfile(credential.user, { displayName });
        } catch {
          // Non-fatal; Firestore profile already carries the chosen display name
        }
      }
      pushToast('Bienvenue sur LOVEORA ! Votre compte a bien été créé.', 'success');
    } catch (err: unknown) {
      pendingOnboardingRef.current = null;
      const message = mapEmailAuthError(err, 'signup');
      setAuthError(message);
      pushToast(message, 'warning');
    } finally {
      setAuthBusy(false);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    setAuthBusy(true);
    setAuthError(null);
    pendingOnboardingRef.current = null;
    try {
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      pushToast('Connexion réussie ! Vos données sont synchronisées.', 'success');
    } catch (err: unknown) {
      const message = mapEmailAuthError(err, 'signin');
      setAuthError(message);
      pushToast(message, 'warning');
    } finally {
      setAuthBusy(false);
    }
  };

  const resetPasswordWithEmail = async (email: string): Promise<boolean> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setAuthError('Saisissez votre adresse e-mail pour recevoir le lien de réinitialisation.');
      return false;
    }
    setAuthBusy(true);
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      pushToast('Un e-mail de réinitialisation du mot de passe a été envoyé.', 'success');
      return true;
    } catch (err: unknown) {
      const message = mapEmailAuthError(err, 'reset');
      setAuthError(message);
      return false;
    } finally {
      setAuthBusy(false);
    }
  };

  const signOutGoogle = async () => {
    setAuthBusy(true);
    setAuthError(null);
    pendingOnboardingRef.current = null;
    try {
      await signOut(auth);
      setGmailAccessToken(null);
      setCachedAccessToken(null);
      setActivePage('feed');
      pushToast('Vous êtes déconnecté(e).', 'info');
    } finally {
      setAuthBusy(false);
    }
  };

  const connectGmail = async (): Promise<string | null> => {
    setAuthBusy(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken ?? null;
      if (token) {
        setGmailAccessToken(token);
        setCachedAccessToken(token);
        pushToast('Gmail connecté avec succès !', 'success');
        return token;
      }
      pushToast('Connexion Google réussie mais aucun jeton Gmail reçu.', 'warning');
      return null;
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        pushToast('Connexion Gmail annulée.', 'info');
      } else {
        pushToast('Impossible de connecter Gmail. Veuillez réessayer.', 'warning');
      }
      return null;
    } finally {
      setAuthBusy(false);
    }
  };

  const disconnectGmail = () => {
    setGmailAccessToken(null);
    setCachedAccessToken(null);
    pushToast('Compte Gmail déconnecté de l’application.', 'info');
  };

  const saveMeetupSpot: LoveoraContextValue['saveMeetupSpot'] = async (spot) => {
    const nowIso = new Date().toISOString();
    if (!firebaseUser) {
      const localSpot: MeetupSpot = {
        ...spot,
        id: `local-spot-${Date.now()}`,
        ownerId: 'guest',
        createdAt: nowIso,
      };
      setSavedMeetupSpots((prev) => [localSpot, ...prev]);
      pushToast('Lieu ajouté localement. Connectez-vous avec Google pour le sauvegarder.', 'info');
      return;
    }

    const payload: Record<string, unknown> = {
      ownerId: firebaseUser.uid,
      title: clampString(spot.title, 180) || 'Lieu Google Maps',
      mapsUri: safeHttpsUrl(spot.mapsUri) || 'https://maps.google.com',
      countryCode: clampString(spot.countryCode, 3) || 'FR',
      createdAt: nowIso,
    };
    if (spot.address) payload.address = clampString(spot.address, 300);
    if (spot.placeId) payload.placeId = clampString(spot.placeId, 200);
    if (typeof spot.lat === 'number' && spot.lat >= -90 && spot.lat <= 90) payload.lat = spot.lat;
    if (typeof spot.lng === 'number' && spot.lng >= -180 && spot.lng <= 180) payload.lng = spot.lng;
    if (spot.city) payload.city = clampString(spot.city, 120);
    if (spot.note) payload.note = clampString(spot.note, 500);

    try {
      await addDoc(collection(db, 'meetupSpots'), payload);
      pushToast('Lieu de rendez-vous sauvegardé dans Firestore !', 'success');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'meetupSpots');
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const deleteMeetupSpot = async (spotId: string) => {
    if (!firebaseUser || spotId.startsWith('local-spot-')) {
      setSavedMeetupSpots((prev) => prev.filter((s) => s.id !== spotId));
      pushToast('Lieu retiré.', 'info');
      return;
    }
    try {
      await deleteDoc(doc(db, 'meetupSpots', spotId));
      pushToast('Lieu supprimé de votre carnet.', 'info');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `meetupSpots/${spotId}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const syncPrivateUserState = async (patch: Record<string, unknown>) => {
    if (!firebaseUser) return;
    const path = `users/${firebaseUser.uid}/private/info`;
    try {
      await setDoc(
        doc(db, 'users', firebaseUser.uid, 'private', 'info'),
        {
          uid: firebaseUser.uid,
          email: clampString(firebaseUser.email || 'membre@loveora.app', 254),
          ...patch,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, path);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  // Feed Actions
  const createPost: LoveoraContextValue['createPost'] = ({ content, imageUrl, audience }) => {
    const hashtags = Array.from(new Set(content.match(/#[\wÀ-ÿ]+/g) ?? [])).slice(0, 20);
    const countryFlag = getCountryByCode(state.currentUser.countryCode)?.flag ?? '🌍';

    if (firebaseUser) {
      const nowIso = new Date().toISOString();
      const postPayload = {
        authorId: firebaseUser.uid,
        authorName: clampString(state.currentUser.name, 100) || 'Membre LOVEORA',
        authorCity: clampString(state.currentUser.city.split(',')[0], 120),
        countryCode: clampString(state.currentUser.countryCode, 3) || 'FR',
        countryFlag: clampString(countryFlag, 16) || '🌍',
        authorAvatar: safeHttpsUrl(state.currentUser.avatarUrl),
        content: clampString(content, 2000),
        imageUrl: safeHttpsUrl(imageUrl),
        hashtags,
        audience,
        likesCount: 0,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      void addDoc(collection(db, 'posts'), postPayload)
        .then(() => {
          pushToast('Publication enregistrée sur Firestore !', 'success');
        })
        .catch((err) => {
          try {
            handleFirestoreError(err, OperationType.CREATE, 'posts');
          } catch (wrapped) {
            setFatalError(wrapped as Error);
          }
        });
      return;
    }

    const newPost: FeedPost = {
      id: `post-${Date.now()}`,
      authorId: state.currentUser.id,
      authorName: state.currentUser.name,
      authorCity: state.currentUser.city.split(',')[0],
      countryCode: state.currentUser.countryCode,
      countryFlag,
      authorAvatar: state.currentUser.avatarUrl,
      timestamp: "À l'instant",
      content,
      imageUrl,
      hashtags,
      audience,
      likes: 0,
      likedByMe: false,
      comments: [],
    };
    setState((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts],
    }));
    pushToast('Publication ajoutée au fil d’actualité !', 'success');
  };

  const toggleLikePost = (postId: string) => {
    const target = state.posts.find((p) => p.id === postId);
    const nextLikes = target
      ? target.likedByMe
        ? Math.max(0, target.likes - 1)
        : target.likes + 1
      : 0;

    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1,
            }
          : p
      ),
    }));

    if (firebaseUser && firestorePostIds.has(postId) && target) {
      void updateDoc(doc(db, 'posts', postId), {
        likesCount: nextLikes,
        updatedAt: new Date().toISOString(),
      }).catch((err) => {
        try {
          handleFirestoreError(err, OperationType.UPDATE, `posts/${postId}`);
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      });
    }
  };

  const addCommentToPost = (postId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  authorName: prev.currentUser.name,
                  authorCity: prev.currentUser.city.split(',')[0],
                  authorAvatar: prev.currentUser.avatarUrl,
                  text: trimmed,
                  timestamp: "À l'instant",
                },
              ],
            }
          : p
      ),
    }));

    if (firebaseUser && firestorePostIds.has(postId)) {
      void addDoc(collection(db, 'posts', postId, 'comments'), {
        authorId: firebaseUser.uid,
        authorName: clampString(state.currentUser.name, 100) || 'Membre LOVEORA',
        authorCity: clampString(state.currentUser.city.split(',')[0], 120),
        authorAvatar: safeHttpsUrl(state.currentUser.avatarUrl),
        text: clampString(trimmed, 1000),
        createdAt: new Date().toISOString(),
      }).catch((err) => {
        try {
          handleFirestoreError(err, OperationType.CREATE, `posts/${postId}/comments`);
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      });
    }

    pushToast('Commentaire publié.', 'success');
  };

  const deletePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== postId),
    }));

    if (firebaseUser && firestorePostIds.has(postId)) {
      void deleteDoc(doc(db, 'posts', postId)).catch((err) => {
        try {
          handleFirestoreError(err, OperationType.DELETE, `posts/${postId}`);
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      });
    }

    pushToast('Publication supprimée.', 'info');
  };

  const addStory = (caption: string, mediaUrl: string) => {
    const newStory: Story = {
      id: `st-${Date.now()}`,
      userId: state.currentUser.id,
      authorName: 'Ma Story',
      authorAge: state.currentUser.age,
      city: state.currentUser.city.split(',')[0],
      countryCode: state.currentUser.countryCode,
      avatarUrl: state.currentUser.avatarUrl,
      mediaUrl: mediaUrl || state.currentUser.coverUrl,
      caption: caption || 'Nouveau moment partagé sur Loveora ✨',
      timestamp: "À l'instant",
      viewed: false,
    };
    setState((prev) => ({
      ...prev,
      stories: [newStory, ...prev.stories],
    }));
    pushToast('Votre Story est en ligne pour 24h !', 'success');
  };

  const markStoryViewed = (storyId: string) => {
    setState((prev) => ({
      ...prev,
      stories: prev.stories.map((s) => (s.id === storyId ? { ...s, viewed: true } : s)),
    }));
  };

  // Discover Actions
  const ensureConversationForProfile = (
    conversations: Conversation[],
    profile: DiscoverProfile,
    isMatch: boolean
  ): { updated: Conversation[]; convId: string } => {
    const existing = conversations.find((c) => c.profileId === profile.id);
    if (existing) {
      return {
        updated: conversations.map((c) =>
          c.id === existing.id ? { ...c, isMatch: c.isMatch || isMatch } : c
        ),
        convId: existing.id,
      };
    }
    const newConv: Conversation = {
      id: `conv-${profile.id}`,
      profileId: profile.id,
      name: profile.name,
      age: profile.age,
      profession: profile.profession,
      city: `${profile.city}`,
      countryCode: profile.countryCode,
      avatarUrl: profile.avatarUrl,
      online: profile.online,
      isMatch,
      isVip: profile.vip,
      unreadCount: 0,
      messages: [
        {
          id: `m-init-${Date.now()}`,
          sender: 'them',
          text: `Coucou Alexandre ! Ravi(e) de faire ta connaissance sur Loveora ✨`,
          timestamp: "À l'instant",
          read: true,
        },
      ],
    };
    return {
      updated: [newConv, ...conversations],
      convId: newConv.id,
    };
  };

  const likeDiscoverProfile = (profile: DiscoverProfile, isSuperLike = false): boolean => {
    // High compatibility or Super Like triggers a mutual match
    const isMutualMatch = isSuperLike || profile.compatibility >= 90;
    const alreadyLiked = state.likedProfileIds.includes(profile.id);
    const matchNotif: AppNotification | null =
      isMutualMatch && !alreadyLiked
        ? {
            id: `notif-match-${Date.now()}`,
            title: `Nouveau Match avec ${profile.name} !`,
            body: `${profile.compatibility}% de compatibilité à ${profile.city}.`,
            timestamp: "À l'instant",
            createdAt: new Date().toISOString(),
            type: 'match',
            read: false,
            senderId: profile.id,
            senderName: profile.name,
            senderCity: profile.city,
            senderAvatar: profile.avatarUrl,
            countryCode: profile.countryCode,
            conversationId: `conv-${profile.id}`,
          }
        : null;

    setState((prev) => {
      const wasLiked = prev.likedProfileIds.includes(profile.id);
      const nextLiked = wasLiked ? prev.likedProfileIds : [...prev.likedProfileIds, profile.id];
      let nextConvs = prev.conversations;
      let nextNotifs = prev.notifications;
      let nextMatchesCount = prev.currentUser.matchesCount;

      if (isMutualMatch) {
        const { updated } = ensureConversationForProfile(prev.conversations, profile, true);
        nextConvs = updated;
        if (!wasLiked && matchNotif) {
          nextMatchesCount += 1;
          nextNotifs = [matchNotif, ...prev.notifications];
        }
      }

      return {
        ...prev,
        likedProfileIds: nextLiked,
        conversations: nextConvs,
        notifications: nextNotifs,
        currentUser: {
          ...prev.currentUser,
          matchesCount: nextMatchesCount,
        },
      };
    });

    if (matchNotif && firebaseUser) {
      void persistNotificationToFirestore(firebaseUser.uid, matchNotif);
    }

    if (!alreadyLikedSynced(state.likedProfileIds, profile.id)) {
      const nextLiked = [...state.likedProfileIds, profile.id].slice(0, 500);
      void syncPrivateUserState({ likedProfileIds: nextLiked });
    }

    if (!isMutualMatch) {
      pushToast(`Vous avez aimé le profil de ${profile.name}`, 'info');
      // Member may reciprocate with an incoming connection request if not yet connected
      if (!alreadyLiked) {
        setTimeout(() => {
          const alreadyHasReq = stateRef.current.notifications.some(
            (n) => n.type === 'connection_request' && n.senderId === profile.id
          );
          if (alreadyHasReq) return;
          appendNotification({
            type: 'connection_request',
            title: `Demande de connexion de ${profile.name}`,
            body: `Souhaite échanger avec vous depuis ${profile.city}.`,
            read: false,
            senderId: profile.id,
            senderName: profile.name,
            senderCity: profile.city,
            senderAvatar: profile.avatarUrl,
            countryCode: profile.countryCode,
            actionStatus: 'pending',
          });
          if (stateRef.current.currentUser.privacy.pushNotifications) {
            pushToast(`Nouvelle demande de connexion de ${profile.name} !`, 'info');
          }
        }, 2400);
      }
    }
    return isMutualMatch;
  };

  function alreadyLikedSynced(list: string[], id: string): boolean {
    return list.includes(id);
  }

  const passDiscoverProfile = (profileId: string) => {
    const nextPassed = state.passedProfileIds.includes(profileId)
      ? state.passedProfileIds
      : [...state.passedProfileIds, profileId].slice(0, 500);
    setState((prev) => ({
      ...prev,
      passedProfileIds: nextPassed,
    }));
    void syncPrivateUserState({ passedProfileIds: nextPassed });
  };

  const resetDiscoverQueue = () => {
    setState((prev) => ({
      ...prev,
      passedProfileIds: [],
    }));
    void syncPrivateUserState({ passedProfileIds: [] });
    pushToast('File de profils réinitialisée.', 'info');
  };

  const activateBoost = () => {
    if (state.vip.boostTokens <= 0) {
      pushToast('Aucun jeton Boost disponible. Passez VIP pour en obtenir.', 'warning');
      return;
    }
    const thirtyMins = Date.now() + 30 * 60 * 1000;
    const nextVip: VipState = {
      ...state.vip,
      boostTokens: Math.max(0, state.vip.boostTokens - 1),
      boostActiveUntil: thirtyMins,
    };
    setState((prev) => ({
      ...prev,
      vip: nextVip,
    }));
    void syncPrivateUserState({ vip: nextVip });
    pushToast('Mode Turbo Boost activé pour 30 minutes ! Visibilité x5.', 'success');
  };

  const openChatWithProfile = (profile: DiscoverProfile) => {
    setState((prev) => {
      const { updated, convId } = ensureConversationForProfile(prev.conversations, profile, true);
      return {
        ...prev,
        conversations: updated,
        activeConversationId: convId,
      };
    });
    setActivePage('messaging');
  };

  // Messaging Actions
  const selectConversation = (conversationId: string) => {
    setState((prev) => ({
      ...prev,
      activeConversationId: conversationId,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              unreadCount: 0,
              messages: c.messages.map((m) => ({ ...m, read: true })),
            }
          : c
      ),
    }));
  };

  const sendMessage: LoveoraContextValue['sendMessage'] = (conversationId, text, attachment) => {
    const trimmed = text.trim();
    if (!trimmed && !attachment) return;

    const nowTime = new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const outgoingId = `msg-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  id: outgoingId,
                  sender: 'me',
                  text: trimmed || (attachment?.type === 'audio' ? 'Note vocale' : 'Photo partagée'),
                  timestamp: nowTime,
                  read: true,
                  attachmentType: attachment?.type,
                  attachmentUrl: attachment?.url,
                  audioDuration: attachment?.duration,
                },
              ],
            }
          : c
      ),
    }));

    // Simulated contextual reply after 1.1s
    const targetConv = state.conversations.find((c) => c.id === conversationId);
    if (targetConv && !targetConv.blocked) {
      const replies = [
        'Avec grand plaisir ! Tu es disponible en fin de journée ?',
        "Haha j'adore ton énergie ! On en discute autour d'un appel tout à l'heure ?",
        "C'est exactement ce que je pensais aussi ✨ Merci pour ton message !",
        'Super idée ! Je te tiens au courant très vite depuis ' + targetConv.city.split(',')[0] + '.',
      ];
      const replyText = replies[Math.floor(Math.random() * replies.length)];
      setTimeout(() => {
        const replyTime = new Date().toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
        });
        const isViewingConversation =
          activePageRef.current === 'messaging' &&
          stateRef.current.activeConversationId === conversationId;

        setState((prev) => ({
          ...prev,
          conversations: prev.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  unreadCount: isViewingConversation ? 0 : c.unreadCount + 1,
                  messages: [
                    ...c.messages,
                    {
                      id: `msg-rep-${Date.now()}`,
                      sender: 'them',
                      text: replyText,
                      timestamp: replyTime,
                      read: isViewingConversation,
                    },
                  ],
                }
              : c
          ),
        }));

        if (!isViewingConversation) {
          appendNotification({
            type: 'message',
            title: `Nouveau message de ${targetConv.name}`,
            body: `« ${replyText} »`,
            read: false,
            senderId: targetConv.profileId,
            senderName: targetConv.name,
            senderCity: targetConv.city,
            senderAvatar: targetConv.avatarUrl,
            countryCode: targetConv.countryCode,
            conversationId,
          });
          if (stateRef.current.currentUser.privacy.pushNotifications) {
            pushToast(`Nouveau message de ${targetConv.name}`, 'info');
          }
        }
      }, 1100);
    }
  };

  const blockOrReportConversation = (conversationId: string, reason: string, block: boolean) => {
    const conv = state.conversations.find((c) => c.id === conversationId);
    if (!conv) return;

    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId ? { ...c, blocked: block ? true : c.blocked } : c
      ),
      reports: [
        {
          id: `rep-${Date.now()}`,
          targetName: conv.name,
          targetId: `#${conv.profileId.slice(-5).toUpperCase()}`,
          targetAvatar: conv.avatarUrl,
          category: 'Spam',
          reason: reason || 'Signalement depuis messagerie',
          reportedBy: prev.currentUser.name,
          timestamp: "À l'instant",
          details: `Signalé depuis la messagerie : ${reason}`,
          status: 'pending',
        },
        ...prev.reports,
      ],
    }));

    if (firebaseUser) {
      void addDoc(collection(db, 'reports'), {
        reporterId: firebaseUser.uid,
        reportedBy: clampString(state.currentUser.name, 120),
        targetId: clampString(conv.profileId, 128),
        targetName: clampString(conv.name, 120),
        targetAvatar: safeHttpsUrl(conv.avatarUrl),
        category: 'Spam',
        reason: clampString(reason || 'Signalement depuis messagerie', 300),
        details: clampString(`Signalé depuis la messagerie : ${reason}`, 1000),
        status: 'pending',
        createdAt: new Date().toISOString(),
      }).catch((err) => {
        try {
          handleFirestoreError(err, OperationType.CREATE, 'reports');
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      });
    }

    pushToast(
      block
        ? `${conv.name} a été bloqué(e) et signalé(e) à la modération.`
        : `Signalement envoyé à l'équipe de modération.`,
      'warning'
    );
  };

  // Profile & Gallery Actions
  const updateCurrentUser = (patch: Partial<CurrentUserProfile>) => {
    const nextUser = { ...state.currentUser, ...patch };
    setState((prev) => ({
      ...prev,
      currentUser: nextUser,
    }));

    if (firebaseUser) {
      const firestorePatch: Record<string, unknown> = {
        updatedAt: new Date().toISOString(),
      };
      if (patch.name !== undefined) firestorePatch.name = clampString(patch.name, 100);
      if (patch.age !== undefined) firestorePatch.age = Math.min(110, Math.max(18, Number(patch.age) || 28));
      if (patch.city !== undefined) firestorePatch.city = clampString(patch.city, 120);
      if (patch.originCity !== undefined) firestorePatch.originCity = clampString(patch.originCity, 120);
      if (patch.countryCode !== undefined) firestorePatch.countryCode = clampString(patch.countryCode, 3);
      if (patch.bio !== undefined) firestorePatch.bio = clampString(patch.bio, 1000);
      if (patch.avatarUrl !== undefined) firestorePatch.avatarUrl = safeHttpsUrl(patch.avatarUrl);
      if (patch.coverUrl !== undefined) firestorePatch.coverUrl = safeHttpsUrl(patch.coverUrl);
      if (patch.languages !== undefined) firestorePatch.languages = patch.languages.slice(0, 15);
      if (patch.relationshipGoals !== undefined) {
        firestorePatch.relationshipGoals = patch.relationshipGoals.slice(0, 10);
      }
      void updateDoc(doc(db, 'users', firebaseUser.uid), firestorePatch).catch((err) => {
        try {
          handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      });
    }

    pushToast('Profil mis à jour avec succès.', 'success');
  };

  const updatePrivacy = (patch: Partial<PrivacySettings>) => {
    const nextPrivacy = { ...state.currentUser.privacy, ...patch };
    setState((prev) => ({
      ...prev,
      currentUser: {
        ...prev.currentUser,
        privacy: nextPrivacy,
      },
    }));
    void syncPrivateUserState({ privacy: nextPrivacy });
    pushToast('Paramètres de confidentialité enregistrés.', 'info');
  };

  const addGalleryPhoto = (url: string, caption: string) => {
    if (state.currentUser.gallery.length >= 6) {
      pushToast('Limite maximale de 6 photos atteinte.', 'warning');
      return;
    }
    const newPhoto: GalleryPhoto = {
      id: `gal-${Date.now()}`,
      url,
      caption: caption || 'Nouvelle photo',
      isMain: state.currentUser.gallery.length === 0,
    };
    setState((prev) => ({
      ...prev,
      currentUser: {
        ...prev.currentUser,
        gallery: [...prev.currentUser.gallery, newPhoto],
      },
    }));
    pushToast('Photo ajoutée à votre galerie !', 'success');
  };

  const deleteGalleryPhoto = (photoId: string) => {
    setState((prev) => {
      const remaining = prev.currentUser.gallery.filter((p) => p.id !== photoId);
      if (remaining.length > 0 && !remaining.some((p) => p.isMain)) {
        remaining[0] = { ...remaining[0], isMain: true };
      }
      return {
        ...prev,
        currentUser: {
          ...prev.currentUser,
          gallery: remaining,
        },
      };
    });
    pushToast('Photo supprimée de la galerie.', 'info');
  };

  const setMainGalleryPhoto = (photoId: string) => {
    setState((prev) => {
      const target = prev.currentUser.gallery.find((p) => p.id === photoId);
      const reordered = prev.currentUser.gallery
        .map((p) => ({ ...p, isMain: p.id === photoId }))
        .sort((a, b) => (a.isMain === b.isMain ? 0 : a.isMain ? -1 : 1));
      return {
        ...prev,
        currentUser: {
          ...prev.currentUser,
          avatarUrl: target ? target.url : prev.currentUser.avatarUrl,
          gallery: reordered,
        },
      };
    });
    pushToast('Photo principale mise à jour !', 'success');
  };

  const moveGalleryPhoto = (photoId: string, direction: 'left' | 'right') => {
    setState((prev) => {
      const list = [...prev.currentUser.gallery];
      const idx = list.findIndex((p) => p.id === photoId);
      if (idx === -1) return prev;
      const targetIdx = direction === 'left' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= list.length) return prev;
      const [item] = list.splice(idx, 1);
      list.splice(targetIdx, 0, item);
      const normalized = list.map((p, i) => ({ ...p, isMain: i === 0 }));
      return {
        ...prev,
        currentUser: {
          ...prev.currentUser,
          avatarUrl: normalized[0]?.url ?? prev.currentUser.avatarUrl,
          gallery: normalized,
        },
      };
    });
  };

  // VIP Actions
  const subscribeVip = (method: PaymentMethodId, detailLabel: string) => {
    const iconMap: Record<PaymentMethodId, string> = {
      card: 'credit_card',
      paypal: 'account_balance_wallet',
      mobile_money: 'phone_iphone',
      wave_orange: 'waves',
      mpesa: 'phone_iphone',
      sepa: 'account_balance',
      apple_google_pay: 'contactless',
      cmi_cash: 'credit_card',
    };
    const now = new Date();
    const formattedDate = now.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      reference: `#INV-${now.getFullYear()}-${Math.floor(100 + Math.random() * 899)}`,
      date: formattedDate,
      label: 'Abonnement VIP Mensuel (31 jours)',
      method: detailLabel,
      methodIcon: iconMap[method],
      amount: '2,50 €',
      status: 'Actif (VIP)',
    };

    const nextVip: VipState = {
      ...state.vip,
      status: 'vip',
      daysRemaining: 31,
      startedAt: formattedDate,
      renewsAt: 'Dans 31 jours',
      boostTokens: state.vip.boostTokens + 2,
    };

    const vipNotif: AppNotification = {
      id: `notif-vip-${Date.now()}`,
      title: 'Bienvenue dans Loveora VIP !',
      body: 'Votre abonnement de 31 jours et +2 Boosts sont actifs.',
      timestamp: "À l'instant",
      createdAt: new Date().toISOString(),
      type: 'vip',
      read: false,
    };

    setState((prev) => ({
      ...prev,
      vip: nextVip,
      transactions: [
        newTx,
        ...prev.transactions.map((t) =>
          t.status.startsWith('Actif') ? { ...t, status: 'Terminé' as const } : t
        ),
      ],
      notifications: [vipNotif, ...prev.notifications],
    }));
    void syncPrivateUserState({ vip: nextVip });
    if (firebaseUser) {
      void persistNotificationToFirestore(firebaseUser.uid, vipNotif);
      void updateDoc(doc(db, 'users', firebaseUser.uid), {
        vipStatus: 'vip',
        updatedAt: new Date().toISOString(),
      }).catch(() => {});
    }
    pushToast('Abonnement Loveora VIP activé pour 31 jours !', 'success');
  };

  const processPayment = async (params: {
    planId: PlanId;
    method: PaymentMethodId;
    detailLabel: string;
    billingEmail?: string;
    billingName?: string;
    billingCountry?: string;
  }): Promise<Transaction> => {
    const iconMap: Record<PaymentMethodId, string> = {
      card: 'credit_card',
      paypal: 'account_balance_wallet',
      mobile_money: 'phone_iphone',
      wave_orange: 'waves',
      mpesa: 'phone_iphone',
      sepa: 'account_balance',
      apple_google_pay: 'contactless',
      cmi_cash: 'credit_card',
    };

    const PLAN_CONFIGS: Record<
      PlanId,
      { label: string; amount: string; priceEur: number; days: number; boosts: number }
    > = {
      discovery: {
        label: 'Abonnement VIP Mensuel',
        amount: '2,50 €',
        priceEur: 2.5,
        days: 31,
        boosts: 2,
      },
      monthly: {
        label: 'Abonnement VIP Mensuel',
        amount: '2,50 €',
        priceEur: 2.5,
        days: 31,
        boosts: 2,
      },
      annual: {
        label: 'Abonnement VIP Mensuel',
        amount: '2,50 €',
        priceEur: 2.5,
        days: 31,
        boosts: 2,
      },
      boosts: {
        label: 'Pack 5 Turbo Boosts',
        amount: '2,50 €',
        priceEur: 2.5,
        days: 0,
        boosts: 5,
      },
    };

    const cfg = PLAN_CONFIGS[params.planId] ?? PLAN_CONFIGS.monthly;
    const now = new Date();
    const formattedDate = now.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      reference: `#INV-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`,
      date: formattedDate,
      label: cfg.label,
      method: params.detailLabel,
      methodIcon: iconMap[params.method] || 'payments',
      amount: cfg.amount,
      status: 'Actif (VIP)',
    };

    const currentDays = state.vip.status === 'vip' ? state.vip.daysRemaining : 0;
    const nextVip: VipState = {
      ...state.vip,
      status: cfg.days > 0 ? 'vip' : state.vip.status,
      daysRemaining: cfg.days > 0 ? currentDays + cfg.days : state.vip.daysRemaining,
      startedAt: state.vip.startedAt || formattedDate,
      renewsAt: cfg.days > 0 ? `Dans ${currentDays + cfg.days} jours` : state.vip.renewsAt,
      boostTokens: state.vip.boostTokens + cfg.boosts,
    };

    const payNotif: AppNotification = {
      id: `notif-pay-${Date.now()}`,
      title: 'Paiement confirmé !',
      body: `${cfg.label} validé avec succès (${cfg.amount}). Réf : ${newTx.reference}.`,
      timestamp: "À l'instant",
      createdAt: new Date().toISOString(),
      type: 'vip',
      read: false,
    };

    const subRecord: SubscriptionPaymentRecord = {
      id: `sub-tx-${Date.now()}`,
      reference: newTx.reference,
      userId: state.currentUser.id,
      userName: state.currentUser.name,
      userAvatar: state.currentUser.avatarUrl,
      userCity: state.currentUser.city,
      userCountryCode: state.currentUser.countryCode,
      userCountryFlag: '🇫🇷',
      amount: cfg.priceEur,
      currency: 'EUR',
      date: "À l'instant",
      method: params.detailLabel,
      methodIcon: iconMap[params.method] || 'payments',
      status: 'Encaissé',
      planName: cfg.label,
    };

    setState((prev) => ({
      ...prev,
      vip: nextVip,
      transactions: [
        newTx,
        ...prev.transactions.map((t) =>
          t.status.startsWith('Actif') ? { ...t, status: 'Terminé' as const } : t
        ),
      ],
      subscriptionPayments: [subRecord, ...prev.subscriptionPayments],
      admin: {
        ...prev.admin,
        walletAvailable: prev.admin.walletAvailable + cfg.priceEur,
        monthlyRevenue: prev.admin.monthlyRevenue + cfg.priceEur,
        vipUsers: cfg.days > 0 ? prev.admin.vipUsers + 1 : prev.admin.vipUsers,
      },
      notifications: [payNotif, ...prev.notifications],
    }));

    void syncPrivateUserState({ vip: nextVip });

    if (firebaseUser) {
      void persistNotificationToFirestore(firebaseUser.uid, payNotif);
      if (cfg.days > 0) {
        void updateDoc(doc(db, 'users', firebaseUser.uid), {
          vipStatus: 'vip',
          updatedAt: new Date().toISOString(),
        }).catch(() => {});
      }
    }

    pushToast(`Paiement de ${cfg.amount} validé avec succès !`, 'success');
    return newTx;
  };

  const toggleAutoRenew = () => {
    const nextVip: VipState = { ...state.vip, autoRenew: !state.vip.autoRenew };
    setState((prev) => ({
      ...prev,
      vip: nextVip,
    }));
    void syncPrivateUserState({ vip: nextVip });
    pushToast(
      state.vip.autoRenew
        ? 'Renouvellement automatique désactivé.'
        : 'Renouvellement automatique réactivé.',
      'info'
    );
  };

  // Admin Actions
  const resolveReport = (reportId: string, action: 'warned' | 'banned' | 'dismissed') => {
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) => (r.id === reportId ? { ...r, status: action } : r)),
    }));
    const label =
      action === 'banned'
        ? 'Utilisateur banni et signalement clôturé.'
        : action === 'warned'
          ? 'Avertissement officiel envoyé à l’utilisateur.'
          : 'Signalement classé sans suite.';
    pushToast(label, action === 'banned' ? 'warning' : 'success');
  };

  const updateKycUser = (userId: string, patch: Partial<KycUser>) => {
    setState((prev) => ({
      ...prev,
      kycUsers: prev.kycUsers.map((u) => (u.id === userId ? { ...u, ...patch } : u)),
    }));
    pushToast('Statut utilisateur KYC mis à jour.', 'success');
  };

  const handleWithdrawalAction = (withdrawalId: string, action: 'Validé' | 'Suspendu') => {
    setState((prev) => {
      const target = prev.withdrawals.find((w) => w.id === withdrawalId);
      if (!target || target.status !== 'En attente') return prev;
      const amount = target.amount;
      return {
        ...prev,
        withdrawals: prev.withdrawals.map((w) =>
          w.id === withdrawalId ? { ...w, status: action } : w
        ),
        admin: {
          ...prev.admin,
          walletPending: Math.max(0, prev.admin.walletPending - amount),
          walletWithdrawn:
            action === 'Validé' ? prev.admin.walletWithdrawn + amount : prev.admin.walletWithdrawn,
          walletAvailable:
            action === 'Validé'
              ? Math.max(0, prev.admin.walletAvailable - amount)
              : prev.admin.walletAvailable,
        },
      };
    });
    pushToast(
      action === 'Validé'
        ? 'Retrait validé et fonds décaissés.'
        : 'Demande de retrait suspendue pour vérification.',
      action === 'Validé' ? 'success' : 'warning'
    );
  };

  const updatePayoutConfig = (schedule: string, minThreshold: number) => {
    setState((prev) => ({
      ...prev,
      admin: {
        ...prev.admin,
        payoutSchedule: schedule,
        payoutMinThreshold: minThreshold,
      },
    }));
    pushToast('Configuration des versements enregistrée.', 'success');
  };

  const requestAdminPayout = (payload: {
    amount: number;
    method: string;
    accountDetails: string;
    partnerLabel?: string;
  }): boolean => {
    if (payload.amount <= 0 || payload.amount > state.admin.walletAvailable) {
      pushToast("Montant d'encaissement invalide ou solde insuffisant.", 'error');
      return false;
    }

    const now = new Date();
    const dateFormatted = now.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newWithdrawal: WithdrawalRequest = {
      id: `wd-payout-${Date.now()}`,
      partner: payload.partnerLabel || 'Admin - Encaissement Abonnements',
      method: payload.method,
      accountDetails: payload.accountDetails,
      amount: payload.amount,
      date: dateFormatted,
      reference: `LOV-PAYOUT-${Math.floor(10000 + Math.random() * 89999)}`,
      status: 'Viré',
    };

    setState((prev) => ({
      ...prev,
      withdrawals: [newWithdrawal, ...prev.withdrawals],
      admin: {
        ...prev.admin,
        walletAvailable: Math.max(0, prev.admin.walletAvailable - payload.amount),
        walletWithdrawn: prev.admin.walletWithdrawn + payload.amount,
      },
    }));

    pushToast(
      `Virement d'encaissement de ${payload.amount.toLocaleString('fr-FR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} € initié avec succès vers ${payload.method} !`,
      'success'
    );
    return true;
  };

  const updateAdminPayoutAccount = (patch: Partial<AdminPayoutAccount>) => {
    setState((prev) => {
      const existingAccount = prev.admin.payoutAccount ?? INITIAL_ADMIN_PAYOUT_ACCOUNT;
      const updatedAccount: AdminPayoutAccount = { ...existingAccount, ...patch };
      return {
        ...prev,
        admin: {
          ...prev.admin,
          payoutAccount: updatedAccount,
        },
      };
    });
    pushToast('Coordonnées de virement mises à jour avec succès.', 'success');
  };

  const recordUserSubscriptionPayment = (
    payment: Omit<SubscriptionPaymentRecord, 'id' | 'date'>
  ) => {
    const newRecord: SubscriptionPaymentRecord = {
      ...payment,
      id: `sub-tx-${Date.now()}`,
      date: "À l'instant",
    };
    setState((prev) => ({
      ...prev,
      subscriptionPayments: [newRecord, ...prev.subscriptionPayments],
      admin: {
        ...prev.admin,
        walletAvailable: prev.admin.walletAvailable + payment.amount,
        monthlyRevenue: prev.admin.monthlyRevenue + payment.amount,
        vipUsers: prev.admin.vipUsers + (payment.status === 'Encaissé' ? 1 : 0),
      },
    }));
  };

  const sendGlobalBroadcast = (title: string, body: string) => {
    if (!title.trim() || !body.trim()) {
      pushToast('Veuillez saisir un titre et un message.', 'warning');
      return;
    }
    appendNotification({
      id: `notif-bc-${Date.now()}`,
      title: title.trim(),
      body: body.trim(),
      type: 'broadcast',
      read: false,
    });
    pushToast(
      `Notification diffusée à ${state.admin.totalUsers.toLocaleString('fr-FR')} membres !`,
      'success'
    );
  };

  const toggleMaintenanceMode = () => {
    setState((prev) => ({
      ...prev,
      admin: { ...prev.admin, maintenanceMode: !prev.admin.maintenanceMode },
    }));
    pushToast(
      !state.admin.maintenanceMode
        ? 'Mode Maintenance activé.'
        : 'Mode Maintenance désactivé.',
      'warning'
    );
  };

  const toggleEmergencyMode = () => {
    setState((prev) => ({
      ...prev,
      admin: { ...prev.admin, emergencyMode: !prev.admin.emergencyMode },
    }));
    pushToast(
      !state.admin.emergencyMode
        ? 'Protocole Mode Urgence activé !'
        : 'Protocole Mode Urgence levé.',
      !state.admin.emergencyMode ? 'error' : 'info'
    );
  };

  const purgeCache = () => {
    const nowStr = new Date().toLocaleTimeString('fr-FR');
    setState((prev) => ({
      ...prev,
      admin: { ...prev.admin, lastCachePurge: nowStr },
    }));
    pushToast(`Cache & sessions purgés à ${nowStr}.`, 'success');
  };

  const markAllNotificationsRead = () => {
    const unreadRemoteIds = state.notifications
      .filter((n) => !n.read && firestoreNotifIds.has(n.id))
      .map((n) => n.id);

    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));

    if (firebaseUser) {
      unreadRemoteIds.forEach((id) => {
        void updateDoc(doc(db, 'users', firebaseUser.uid, 'notifications', id), {
          read: true,
        }).catch((err) => {
          try {
            handleFirestoreError(
              err,
              OperationType.UPDATE,
              `users/${firebaseUser.uid}/notifications/${id}`
            );
          } catch (wrapped) {
            setFatalError(wrapped as Error);
          }
        });
      });
    }
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));

    if (firebaseUser && firestoreNotifIds.has(id)) {
      void updateDoc(doc(db, 'users', firebaseUser.uid, 'notifications', id), {
        read: true,
      }).catch((err) => {
        try {
          handleFirestoreError(
            err,
            OperationType.UPDATE,
            `users/${firebaseUser.uid}/notifications/${id}`
          );
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      });
    }
  };

  const dismissNotification = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));

    if (firebaseUser && firestoreNotifIds.has(id)) {
      void deleteDoc(doc(db, 'users', firebaseUser.uid, 'notifications', id)).catch((err) => {
        try {
          handleFirestoreError(
            err,
            OperationType.DELETE,
            `users/${firebaseUser.uid}/notifications/${id}`
          );
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      });
    }
  };

  const respondToConnectionRequest = (
    notificationId: string,
    decision: 'accepted' | 'declined'
  ) => {
    const targetNotif = stateRef.current.notifications.find((n) => n.id === notificationId);
    if (!targetNotif) return;

    const senderProfileId = targetNotif.senderId || `prof-${notificationId}`;
    const existingProfile = stateRef.current.discoverProfiles.find(
      (p) => p.id === senderProfileId || p.name === targetNotif.senderName
    );
    const resolvedProfile: DiscoverProfile = existingProfile ?? {
      id: senderProfileId,
      name: targetNotif.senderName || 'Membre Loveora',
      age: 26,
      city: targetNotif.senderCity || 'Paris',
      countryCode: targetNotif.countryCode || 'FR',
      countryFlag: getCountryByCode(targetNotif.countryCode || 'FR')?.flag ?? '🌍',
      profession: 'Membre vérifié(e)',
      relationshipGoal: 'Relation sérieuse',
      compatibility: 92,
      online: true,
      vip: false,
      verified: true,
      bio: 'Enchanté(e) de faire ta connaissance sur Loveora !',
      interests: ['Voyages', 'Culture', 'Café'],
      avatarUrl: targetNotif.senderAvatar || stateRef.current.currentUser.avatarUrl,
    };

    const targetConvId = `conv-${resolvedProfile.id}`;
    const alreadyLiked = stateRef.current.likedProfileIds.includes(resolvedProfile.id);

    setState((prev) => {
      let nextConvs = prev.conversations;
      let nextLiked = prev.likedProfileIds;
      let nextMatchesCount = prev.currentUser.matchesCount;

      if (decision === 'accepted') {
        const { updated } = ensureConversationForProfile(prev.conversations, resolvedProfile, true);
        nextConvs = updated;
        if (!prev.likedProfileIds.includes(resolvedProfile.id)) {
          nextLiked = [...prev.likedProfileIds, resolvedProfile.id].slice(0, 500);
          nextMatchesCount += 1;
        }
      }

      return {
        ...prev,
        likedProfileIds: nextLiked,
        conversations: nextConvs,
        currentUser: {
          ...prev.currentUser,
          matchesCount: nextMatchesCount,
        },
        notifications: prev.notifications.map((n) =>
          n.id === notificationId
            ? {
                ...n,
                read: true,
                actionStatus: decision,
                conversationId: decision === 'accepted' ? targetConvId : n.conversationId,
              }
            : n
        ),
      };
    });

    if (firebaseUser && firestoreNotifIds.has(notificationId)) {
      void updateDoc(doc(db, 'users', firebaseUser.uid, 'notifications', notificationId), {
        read: true,
        actionStatus: decision,
      }).catch((err) => {
        try {
          handleFirestoreError(
            err,
            OperationType.UPDATE,
            `users/${firebaseUser.uid}/notifications/${notificationId}`
          );
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      });
    }

    if (decision === 'accepted') {
      if (!alreadyLiked) {
        const nextLiked = [...stateRef.current.likedProfileIds, resolvedProfile.id].slice(0, 500);
        void syncPrivateUserState({ likedProfileIds: nextLiked });
      }
      pushToast(
        `Connexion acceptée avec ${resolvedProfile.name} ! Vous pouvez désormais discuter.`,
        'success'
      );
    } else {
      pushToast('Demande de connexion refusée.', 'info');
    }
  };

  const sendConnectionRequest = (profile: DiscoverProfile) => {
    pushToast(`Demande de connexion envoyée à ${profile.name} !`, 'success');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      currentUser: INITIAL_USER,
      stories: INITIAL_STORIES,
      posts: INITIAL_POSTS,
      discoverProfiles: INITIAL_DISCOVER_PROFILES,
      likedProfileIds: ['prof-elodie', 'prof-chloe'],
      passedProfileIds: [],
      conversations: INITIAL_CONVERSATIONS,
      activeConversationId: INITIAL_CONVERSATIONS[0].id,
      vip: INITIAL_VIP_STATE,
      transactions: INITIAL_TRANSACTIONS,
      reports: INITIAL_REPORTS,
      kycUsers: INITIAL_KYC_USERS,
      withdrawals: INITIAL_WITHDRAWALS,
      subscriptionPayments: INITIAL_SUBSCRIPTION_PAYMENTS,
      notifications: INITIAL_NOTIFICATIONS,
      notifSeededV2: true,
      admin: INITIAL_ADMIN_STATE,
    });
    pushToast('Données de démonstration réinitialisées.', 'info');
  };

  return (
    <LoveoraContext.Provider
      value={{
        ...state,
        activePage,
        setActivePage,
        theme,
        setTheme,
        toggleTheme,
        searchQuery,
        setSearchQuery,
        selectedCountry,
        setSelectedCountry,
        toasts,
        pushToast,
        dismissToast,
        createPost,
        toggleLikePost,
        addCommentToPost,
        deletePost,
        addStory,
        markStoryViewed,
        likeDiscoverProfile,
        passDiscoverProfile,
        resetDiscoverQueue,
        activateBoost,
        openChatWithProfile,
        selectConversation,
        sendMessage,
        blockOrReportConversation,
        updateCurrentUser,
        updatePrivacy,
        addGalleryPhoto,
        deleteGalleryPhoto,
        setMainGalleryPhoto,
        moveGalleryPhoto,
        subscribeVip,
        toggleAutoRenew,
        resolveReport,
        updateKycUser,
        handleWithdrawalAction,
        updatePayoutConfig,
        requestAdminPayout,
        updateAdminPayoutAccount,
        recordUserSubscriptionPayment,
        sendGlobalBroadcast,
        toggleMaintenanceMode,
        toggleEmergencyMode,
        purgeCache,
        markAllNotificationsRead,
        markNotificationRead,
        dismissNotification,
        respondToConnectionRequest,
        sendConnectionRequest,
        resetDemoData,
        firebaseUser,
        authReady,
        authBusy,
        authError,
        clearAuthError,
        isAdminUser,
        signInWithGoogle,
        signUpWithEmail,
        signInWithEmail,
        resetPasswordWithEmail,
        signOutGoogle,
        savedMeetupSpots,
        saveMeetupSpot,
        deleteMeetupSpot,
        gmailAccessToken,
        connectGmail,
        disconnectGmail,
        processPayment,
      }}
    >
      {children}
    </LoveoraContext.Provider>
  );
};

export function useLoveora(): LoveoraContextValue {
  const ctx = useContext(LoveoraContext);
  if (!ctx) {
    throw new Error('useLoveora must be used within LoveoraProvider');
  }
  return ctx;
}
