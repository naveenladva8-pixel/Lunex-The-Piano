export interface User {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  isEmailVerified: boolean;
  isOnline: boolean;
  lastSeen?: string;
  createdAt: string;
  settings?: UserSettings;
  melodyPassword?: { noteCount: number; createdAt: string };
}

export interface UserSettings {
  pianoTheme: PianoTheme;
  chatWallpaperType: WallpaperType;
  chatWallpaperId?: string;
  wallpaperBlur: number;
  wallpaperOpacity: number;
  wallpaperBrightness: number;
  notificationsEnabled: boolean;
  biometricEnabled: boolean;
  privacyLastSeen: boolean;
  privacyOnlineStatus: boolean;
  privacyReadReceipts: boolean;
}

export type PianoTheme =
  | 'GRAND' | 'CRYSTAL' | 'METALLIC_PURPLE' | 'ROSE_GOLD'
  | 'EBONY' | 'VINTAGE' | 'MOONLIGHT' | 'MINIMAL' | 'NEON_SYNTH';

export type WallpaperType = 'NONE' | 'GRADIENT' | 'IMAGE' | 'SHARED';

export interface Pair {
  id: string;
  requesterId: string;
  ownerId: string;
  pairCode: string;
  status: 'PENDING' | 'ACTIVE' | 'ENDED';
  relationshipName: string;
  togetherSince?: string;
  acceptedAt?: string;
  requester: Pick<User, 'id' | 'displayName' | 'avatarUrl' | 'isOnline' | 'lastSeen'>;
  owner: Pick<User, 'id' | 'displayName' | 'avatarUrl' | 'isOnline' | 'lastSeen'>;
}

export interface Message {
  id: string;
  pairId: string;
  senderId: string;
  content?: string;
  type: MessageType;
  mediaId?: string;
  replyToId?: string;
  isEdited: boolean;
  editedAt?: string;
  isDeleted: boolean;
  isPinned: boolean;
  deliveredAt?: string;
  readAt?: string;
  createdAt: string;
  sender: Pick<User, 'id' | 'displayName' | 'avatarUrl'>;
  media?: Media;
  replyTo?: Message;
  reactions: Reaction[];
  metadata?: Record<string, unknown>;
}

export type MessageType =
  | 'TEXT' | 'IMAGE' | 'VIDEO' | 'AUDIO' | 'VOICE_NOTE'
  | 'DOCUMENT' | 'GIF' | 'STICKER' | 'SYSTEM';

export interface Reaction {
  id: string;
  messageId: string;
  userId: string;
  emoji: string;
}

export interface Media {
  id: string;
  pairId: string;
  uploadedById: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  width?: number;
  height?: number;
  duration?: number;
  type: 'IMAGE' | 'VIDEO' | 'AUDIO' | 'DOCUMENT' | 'VOICE_NOTE';
  isFavorite: boolean;
  createdAt: string;
}

export interface Letter {
  id: string;
  pairId: string;
  senderId: string;
  subject: string;
  content: string;
  richContent?: object;
  status: 'DRAFT' | 'SCHEDULED' | 'SENT' | 'DELIVERED' | 'READ';
  scheduledFor?: string;
  deliveredAt?: string;
  readAt?: string;
  hasWaxSeal: boolean;
  sealColor?: string;
  createdAt: string;
  sender: Pick<User, 'id' | 'displayName' | 'avatarUrl'>;
}

export interface FridgeNote {
  id: string;
  pairId: string;
  authorId: string;
  type: FridgeNoteType;
  title?: string;
  content: string;
  color: string;
  positionX: number;
  positionY: number;
  rotation: number;
  isPinned: boolean;
  isCompleted: boolean;
  priority: number;
  reminderAt?: string;
  mediaUrl?: string;
  items?: ShoppingItem[];
  createdAt: string;
  author: Pick<User, 'id' | 'displayName' | 'avatarUrl'>;
}

export type FridgeNoteType =
  | 'STICKY_NOTE' | 'SHOPPING_LIST' | 'REMINDER'
  | 'MEDICINE' | 'WATER' | 'MEAL' | 'PHOTO_MAGNET' | 'CUSTOM';

export interface ShoppingItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface CalendarEvent {
  id: string;
  pairId: string;
  createdById: string;
  title: string;
  description?: string;
  type: EventType;
  startDate: string;
  endDate?: string;
  isAllDay: boolean;
  color: string;
  location?: string;
  reminder?: string;
  creator: Pick<User, 'id' | 'displayName' | 'avatarUrl'>;
}

export type EventType =
  | 'ANNIVERSARY' | 'BIRTHDAY' | 'TRIP' | 'DATE_NIGHT'
  | 'SHOPPING' | 'APPOINTMENT' | 'CUSTOM';

export interface WishlistItem {
  id: string;
  pairId: string;
  addedById: string;
  title: string;
  description?: string;
  url?: string;
  price?: number;
  currency: string;
  imageUrl?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'DREAM';
  isPurchased: boolean;
  isHidden: boolean;
  purchasedById?: string;
  purchasedAt?: string;
  createdAt: string;
  addedBy: Pick<User, 'id' | 'displayName' | 'avatarUrl'>;
}

export interface VoiceNote {
  id: string;
  pairId: string;
  senderId: string;
  url: string;
  duration: number;
  transcript?: string;
  isFavorite: boolean;
  waveform?: number[];
  createdAt: string;
  sender: Pick<User, 'id' | 'displayName' | 'avatarUrl'>;
}

export interface Call {
  id: string;
  pairId: string;
  initiatorId: string;
  receiverId: string;
  type: 'VOICE' | 'VIDEO';
  status: 'RINGING' | 'ONGOING' | 'ENDED' | 'MISSED' | 'DECLINED';
  startedAt?: string;
  endedAt?: string;
  duration?: number;
  createdAt: string;
  initiator: Pick<User, 'id' | 'displayName' | 'avatarUrl'>;
  receiver: Pick<User, 'id' | 'displayName' | 'avatarUrl'>;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, string>;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface SharedNote {
  id: string;
  pairId: string;
  title: string;
  content: object;
  version: number;
  updatedAt: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  nextCursor?: string;
  hasMore: boolean;
}
