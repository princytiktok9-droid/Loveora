export type PageId =
  | 'feed'
  | 'discover'
  | 'map'
  | 'messaging'
  | 'profile'
  | 'vip'
  | 'payment'
  | 'administration';

export type PlanId = 'discovery' | 'monthly' | 'annual' | 'boosts';

export interface PaymentPlan {
  id: PlanId;
  name: string;
  badge?: string;
  popular?: boolean;
  durationLabel: string;
  priceEur: number;
  priceFormatted: string;
  periodLabel: string;
  description: string;
  features: string[];
}

export interface GroundedPlace {
  title: string;
  uri: string;
  placeId?: string;
  reviewSnippets: string[];
  lat?: number;
  lng?: number;
  address?: string;
}

export interface SearchSource {
  title: string;
  uri: string;
}

export interface MeetupSpot {
  id: string;
  ownerId: string;
  title: string;
  address?: string;
  mapsUri: string;
  placeId?: string;
  lat?: number;
  lng?: number;
  city?: string;
  countryCode: string;
  note?: string;
  createdAt: string;
}

export type ContinentId = 'Africa' | 'Europe' | 'NorthAmerica';

export type PaymentRegionPreset =
  | 'west_central_africa'
  | 'east_south_africa'
  | 'north_africa'
  | 'europe';

export interface CountryInfo {
  code: string;
  nameFr: string;
  flag: string;
  continent: ContinentId;
  subRegion: string;
  cities: string[];
  primaryLanguage: string;
  paymentPreset: PaymentRegionPreset;
}

/**
 * Supports:
 * - 'ALL' (all countries)
 * - 'CONTINENT:Africa' | 'CONTINENT:Europe'
 * - 'CITY:Paris' | 'CITY:Douala' | 'CITY:Abidjan' | 'CITY:Dakar' | 'CITY:Montréal'
 * - ISO-2 country code (e.g. 'FR', 'CM', 'CI', 'SN', 'CA', ...)
 */
export type CountryCode = string;

export interface Story {
  id: string;
  userId: string;
  authorName: string;
  authorAge?: number;
  city: string;
  countryCode: string;
  avatarUrl: string;
  mediaUrl: string;
  caption: string;
  timestamp: string;
  viewed: boolean;
}

export interface PostComment {
  id: string;
  authorName: string;
  authorCity: string;
  authorAvatar: string;
  text: string;
  timestamp: string;
}

export interface FeedPost {
  id: string;
  authorId: string;
  authorName: string;
  authorCity: string;
  countryCode: string;
  countryFlag: string;
  authorAvatar: string;
  timestamp: string;
  content: string;
  translatedContent?: string;
  imageUrl?: string;
  hashtags: string[];
  audience: 'public' | 'matches';
  likes: number;
  likedByMe: boolean;
  comments: PostComment[];
}

export interface DiscoverProfile {
  id: string;
  name: string;
  age: number;
  countryCode: string;
  countryFlag: string;
  city: string;
  profession: string;
  relationshipGoal: 'Relation sérieuse' | 'Échange culturel' | 'Amitié & Réseau';
  compatibility: number;
  bio: string;
  interests: string[];
  avatarUrl: string;
  verified: boolean;
  vip: boolean;
  online: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  originalText?: string;
  translatedFrom?: string;
  timestamp: string;
  read: boolean;
  attachmentType?: 'image' | 'audio';
  attachmentUrl?: string;
  audioDuration?: string;
}

export interface Conversation {
  id: string;
  profileId: string;
  name: string;
  age: number;
  profession: string;
  city: string;
  countryCode: string;
  avatarUrl: string;
  online: boolean;
  isMatch: boolean;
  isVip: boolean;
  unreadCount: number;
  blocked?: boolean;
  messages: ChatMessage[];
}

export interface GalleryPhoto {
  id: string;
  url: string;
  caption: string;
  isMain: boolean;
}

export interface PrivacySettings {
  publicProfile: boolean;
  hidePhone: boolean;
  pushNotifications: boolean;
}

export interface CurrentUserProfile {
  id: string;
  name: string;
  age: number;
  city: string;
  originCity: string;
  countryCode: string;
  bio: string;
  coverUrl: string;
  avatarUrl: string;
  verified: boolean;
  followers: number;
  following: number;
  matchesCount: number;
  languages: string[];
  relationshipGoals: string[];
  interests: { label: string; icon: string }[];
  gallery: GalleryPhoto[];
  privacy: PrivacySettings;
}

export type PaymentMethodId =
  | 'card'
  | 'paypal'
  | 'mobile_money'
  | 'wave_orange'
  | 'mpesa'
  | 'sepa'
  | 'apple_google_pay'
  | 'cmi_cash';

export interface Transaction {
  id: string;
  reference: string;
  date: string;
  label: string;
  method: string;
  methodIcon: string;
  amount: string;
  status: 'Actif (Essai)' | 'Actif (VIP)' | 'Terminé';
}

export interface VipState {
  status: 'trial' | 'vip';
  daysRemaining: number;
  startedAt: string;
  renewsAt: string;
  autoRenew: boolean;
  boostTokens: number;
  boostActiveUntil: number | null;
}

export interface ModerationReport {
  id: string;
  targetName: string;
  targetId: string;
  targetAvatar: string;
  category: 'Photos' | 'Spam';
  reason: string;
  reportedBy: string;
  timestamp: string;
  details: string;
  status: 'pending' | 'warned' | 'banned' | 'dismissed';
}

export interface KycUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  kycStatus: 'verified' | 'pending';
  tier: 'VIP Actif' | 'Standard' | 'VIP Essai';
  suspended?: boolean;
}

export interface WithdrawalRequest {
  id: string;
  partner: string;
  method: string;
  amount: number;
  date?: string;
  reference?: string;
  accountDetails?: string;
  status: 'En attente' | 'Validé' | 'Viré' | 'Suspendu';
}

export interface AdminPayoutAccount {
  bankIban: string;
  bankBic: string;
  bankBeneficiary: string;
  bankName: string;
  mobileMoneyNumber: string;
  mobileMoneyProvider: 'Orange Money' | 'MTN MoMo' | 'Wave' | 'Airtel Money';
  mobileMoneyCountry: string;
  mobileMoneyBeneficiary: string;
  paypalEmail: string;
  preferredMethod: 'bank' | 'mobile_money' | 'wave' | 'paypal';
}

export interface SubscriptionPaymentRecord {
  id: string;
  reference: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  userCity: string;
  userCountryCode: string;
  userCountryFlag: string;
  amount: number;
  currency: string;
  date: string;
  method: string;
  methodIcon: string;
  status: 'Encaissé' | 'Essai gratuit actif' | 'Échoué';
  trialEndsAt?: string;
  planName: string;
}

export type NotificationType =
  | 'match'
  | 'message'
  | 'connection_request'
  | 'broadcast'
  | 'vip'
  | 'system';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  createdAt?: string;
  type: NotificationType;
  read: boolean;
  senderId?: string;
  senderName?: string;
  senderCity?: string;
  senderAvatar?: string;
  countryCode?: string;
  conversationId?: string;
  actionStatus?: 'pending' | 'accepted' | 'declined';
}

export interface AdminSystemState {
  totalUsers: number;
  vipUsers: number;
  activeDau: number;
  maintenanceMode: boolean;
  emergencyMode: boolean;
  walletAvailable: number;
  walletWithdrawn: number;
  walletPending: number;
  monthlyRevenue: number;
  payoutSchedule: string;
  payoutMinThreshold: number;
  lastCachePurge: string | null;
  payoutAccount?: AdminPayoutAccount;
  subscriptionPriceEur?: number;
  freeTrialDays?: number;
}

