export type ChatType = 'private' | 'group' | 'channel' | 'bot' | 'saved';

export type ChatFolder = 'all' | 'unread' | 'personal' | 'groups' | 'channels' | 'bots';

export type MessageType = 'text' | 'image' | 'file' | 'voice' | 'sticker' | 'poll' | 'location' | 'call';

export interface PollOption {
  id: string;
  text: string;
  votes: number;
  votedByMe?: boolean;
}

export interface PollData {
  question: string;
  options: PollOption[];
  multipleChoice: boolean;
  isAnonymous: boolean;
  totalVotes: number;
}

export interface Reaction {
  emoji: string;
  count: number;
  me: boolean;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderAvatarColor?: string;
  type: MessageType;
  text?: string;
  timestamp: number;
  isOutgoing: boolean;
  status: 'sending' | 'sent' | 'read';
  replyToId?: string;
  forwardedFrom?: string;
  edited?: boolean;
  mediaUrl?: string;
  fileName?: string;
  fileSize?: string;
  voiceDuration?: number;
  voiceWaveform?: number[];
  stickerEmoji?: string;
  poll?: PollData;
  location?: { lat: number; lng: number; address: string };
  callInfo?: { type: 'voice' | 'video'; duration?: string; missed?: boolean };
  reactions: Reaction[];
  silent?: boolean;
}

export interface ChatMember {
  id: string;
  name: string;
  username?: string;
  avatarColor: string;
  initials: string;
  role?: 'owner' | 'admin' | 'member';
  online?: boolean;
  lastSeen?: string;
}

export interface Chat {
  id: string;
  type: ChatType;
  title: string;
  username?: string;
  phone?: string;
  bio?: string;
  avatarColor: string;
  avatarUrl?: string;
  initials: string;
  online?: boolean;
  lastSeen?: string;
  verified?: boolean;
  premium?: boolean;
  pinned?: boolean;
  muted?: boolean;
  archived?: boolean;
  unreadCount: number;
  markedUnread?: boolean;
  typing?: string; // e.g., "typing..." or "Ali is typing..."
  draft?: string;
  membersCount?: number;
  onlineCount?: number;
  members?: ChatMember[];
  pinnedMessageIds: string[];
  botCommands?: { command: string; description: string }[];
}

export interface Story {
  id: string;
  userId: string;
  userName: string;
  avatarColor: string;
  initials: string;
  viewed: boolean;
  items: {
    id: string;
    bgGradient: string;
    text: string;
    emoji?: string;
    timestamp: number;
    liked?: boolean;
  }[];
}

export interface CallRecord {
  id: string;
  chatId: string;
  name: string;
  avatarColor: string;
  initials: string;
  type: 'voice' | 'video';
  direction: 'incoming' | 'outgoing' | 'missed';
  duration?: string;
  timestamp: number;
}

export type ThemeMode = 'light' | 'dark' | 'midnight' | 'forest';
export type WallpaperId = 'pattern-dark' | 'pattern-light' | 'ocean' | 'sunset' | 'emerald' | 'minimal';
export type LanguageCode = 'uz' | 'en' | 'ru';

export interface UserSettings {
  name: string;
  username: string;
  phone: string;
  bio: string;
  avatarColor: string;
  theme: ThemeMode;
  accentColor: string;
  wallpaper: WallpaperId;
  fontSize: number;
  bubbleRadius: number;
  soundEnabled: boolean;
  passcodeEnabled: boolean;
  passcode: string;
  language: LanguageCode;
  showOnlineStatus: boolean;
}
