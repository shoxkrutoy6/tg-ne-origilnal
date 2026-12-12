import { useEffect, useState } from 'react';
import {
  Archive,
  BellOff,
  Check,
  CheckSquare,
  Copy,
  Edit3,
  Forward,
  Mail,
  Pin,
  Reply,
  Trash2,
} from 'lucide-react';
import type {
  CallRecord,
  Chat,
  ChatFolder,
  Message,
  PollData,
  Story,
  UserSettings,
} from './types';
import {
  DEFAULT_SETTINGS,
  INITIAL_CALLS,
  INITIAL_CHATS,
  INITIAL_MESSAGES,
  INITIAL_STORIES,
} from './data/mockData';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { RightInfoPanel } from './components/RightInfoPanel';
import {
  CallModal,
  CallsHistoryModal,
  ContactsModal,
  DrawerMenu,
  ForwardModal,
  LightboxModal,
  LockScreen,
  NewChatModal,
  PollModal,
  SettingsModal,
  StoryViewerModal,
} from './components/Modals';
import { playReceiveSound, playSendSound } from './utils/sound';
import { formatDuration } from './utils/format';
import { t } from './i18n';

const STORAGE_KEY = 'tg_web_clone_v2';

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}_${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [settings, setSettings] = useState<UserSettings>(() => loadState('settings', DEFAULT_SETTINGS));
  const [chats, setChats] = useState<Chat[]>(() => loadState('chats', INITIAL_CHATS));
  const [messages, setMessages] = useState<Record<string, Message[]>>(() => loadState('messages', INITIAL_MESSAGES));
  const [stories, setStories] = useState<Story[]>(() => loadState('stories', INITIAL_STORIES));
  const [calls, setCalls] = useState<CallRecord[]>(() => loadState('calls', INITIAL_CALLS));

  const [activeChatId, setActiveChatId] = useState<string | null>('chat-1');
  const [activeFolder, setActiveFolder] = useState<ChatFolder>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [locked, setLocked] = useState(false);

  // Composer / Selection states
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals & Popups
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [callsOpen, setCallsOpen] = useState(false);
  const [contactsOpen, setContactsOpen] = useState(false);
  const [pollOpen, setPollOpen] = useState(false);
  const [newChatMode, setNewChatMode] = useState<'group' | 'channel' | null>(null);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [activeCall, setActiveCall] = useState<{ chat: Chat; type: 'voice' | 'video' } | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; caption?: string } | null>(null);
  const [forwardMsgIds, setForwardMsgIds] = useState<string[] | null>(null);

  // Context menus
  const [msgMenu, setMsgMenu] = useState<{ x: number; y: number; msg: Message } | null>(null);
  const [chatMenu, setChatMenu] = useState<{ x: number; y: number; chat: Chat } | null>(null);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_settings`, JSON.stringify(settings));
  }, [settings]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_chats`, JSON.stringify(chats));
  }, [chats]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_messages`, JSON.stringify(messages));
  }, [messages]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_stories`, JSON.stringify(stories));
  }, [stories]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_calls`, JSON.stringify(calls));
  }, [calls]);

  // Apply theme & CSS variables
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    document.documentElement.style.setProperty('--accent', settings.accentColor);
    document.documentElement.style.setProperty('--font-size', `${settings.fontSize}px`);
    document.documentElement.style.setProperty('--bubble-radius', `${settings.bubbleRadius}px`);
  }, [settings]);

  // Close context menus on global click
  useEffect(() => {
    const close = () => {
      setMsgMenu(null);
      setChatMenu(null);
    };
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  const activeChat = chats.find((c) => c.id === activeChatId) || null;
  const activeMessages = activeChatId ? messages[activeChatId] || [] : [];

  const selectChat = (chatId: string) => {
    setActiveChatId(chatId);
    setMobileShowChat(true);
    setReplyTo(null);
    setEditingMessage(null);
    setSelectionMode(false);
    setSelectedIds([]);
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, unreadCount: 0, markedUnread: false } : c))
    );
  };

  const triggerSimulatedReply = (chat: Chat, userText: string) => {
    if (chat.type === 'saved' || chat.type === 'channel') return;

    const typingLabel = chat.type === 'group' ? 'Azizbek yozmoqda...' : 'yozmoqda...';
    setTimeout(() => {
      setChats((prev) => prev.map((c) => (c.id === chat.id ? { ...c, typing: typingLabel } : c)));
    }, 500);

    setTimeout(() => {
      let replyText = '';
      if (chat.type === 'bot') {
        const lower = userText.toLowerCase();
        if (lower.startsWith('/start')) {
          replyText = 'Xush kelibsiz! Men sizga dasturlash, tarjima va kunlik vazifalarda yordam bera olaman. `/help` ni bosing.';
        } else if (lower.startsWith('/help')) {
          replyText = '**Mavjud buyruqlar:**\n`/code` — React hook namunasi\n`/weather` — Toshkent ob-havosi\n`/joke` — IT hazil\nYoki istalgan savolingizni yozing!';
        } else if (lower.startsWith('/code')) {
          replyText = 'Mana `useDebounce` hook namunasi:\n`const [val, setVal] = useState("");` 🚀';
        } else if (lower.startsWith('/weather')) {
          replyText = '☀️ **Toshkent:** +18°C, ochiq osmon, shamol 3 m/s.';
        } else if (lower.startsWith('/joke')) {
          replyText = 'Dasturchi do‘konga boribdi: "Bitta non bering, agar tuxum bo‘lsa 10 ta oling". Uyga 10 ta non bilan qaytibdi 😄';
        } else {
          replyText = `Sizning "${userText}" xabaringizni oldim! Bu demo rejimda ishlayotgan aqlli bot javobi 🤖`;
        }
      } else if (chat.type === 'group') {
        const groupReplies = [
          'Juda zo‘r fikr! 👍',
          'Men ham qo‘shilaman, Vite bilan ishlash juda qulay.',
          'Kodini GitHub’ga yukladingizmi? 🔥',
          'Ajoyib natija!',
        ];
        replyText = groupReplies[Math.floor(Math.random() * groupReplies.length)];
      } else {
        const replies = [
          'Tushunarli, rahmat! 👍',
          'Zo‘r! Keyinroq batafsil gaplashamiz 😊',
          'Ajoyib g‘oya ekan 🔥',
          'Ha, albatta! Men ham shunday deb o‘ylagandim.',
        ];
        replyText = replies[Math.floor(Math.random() * replies.length)];
      }

      const incomingMsg: Message = {
        id: `m-${Date.now()}`,
        chatId: chat.id,
        senderId: chat.type === 'group' ? 'u-1' : chat.id,
        senderName: chat.type === 'group' ? 'Azizbek' : chat.title,
        senderAvatarColor: chat.avatarColor,
        type: 'text',
        text: replyText,
        timestamp: Date.now(),
        isOutgoing: false,
        status: 'read',
        reactions: [],
      };

      setMessages((prev) => ({
        ...prev,
        [chat.id]: [...(prev[chat.id] || []), incomingMsg],
      }));
      setChats((prev) =>
        prev.map((c) =>
          c.id === chat.id
            ? {
                ...c,
                typing: undefined,
                unreadCount: activeChatId === chat.id ? 0 : c.unreadCount + 1,
              }
            : c
        )
      );
      if (!chat.muted) {
        playReceiveSound(settings.soundEnabled);
      }
    }, 1800);
  };

  const handleSendMessage = (payload: Partial<Message> & { type: Message['type'] }) => {
    if (!activeChat) return;
    const newMsg: Message = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      chatId: activeChat.id,
      senderId: 'me',
      senderName: settings.name,
      type: payload.type,
      text: payload.text,
      timestamp: Date.now(),
      isOutgoing: true,
      status: 'sent',
      replyToId: replyTo?.id,
      mediaUrl: payload.mediaUrl,
      fileName: payload.fileName,
      fileSize: payload.fileSize,
      voiceDuration: payload.voiceDuration,
      voiceWaveform: payload.voiceWaveform,
      stickerEmoji: payload.stickerEmoji,
      poll: payload.poll,
      location: payload.location,
      callInfo: payload.callInfo,
      reactions: [],
      silent: payload.silent,
    };

    setMessages((prev) => ({
      ...prev,
      [activeChat.id]: [...(prev[activeChat.id] || []), newMsg],
    }));
    setReplyTo(null);
    if (!payload.silent) {
      playSendSound(settings.soundEnabled);
    }

    // Mark as read shortly
    setTimeout(() => {
      setMessages((prev) => ({
        ...prev,
        [activeChat.id]: (prev[activeChat.id] || []).map((m) =>
          m.id === newMsg.id ? { ...m, status: 'read' } : m
        ),
      }));
    }, 700);

    if (payload.text || payload.type === 'sticker' || payload.type === 'voice') {
      triggerSimulatedReply(activeChat, payload.text || payload.stickerEmoji || 'voice');
    }
  };

  const handleSaveEdit = (msgId: string, newText: string) => {
    if (!activeChatId) return;
    setMessages((prev) => ({
      ...prev,
      [activeChatId]: (prev[activeChatId] || []).map((m) =>
        m.id === msgId ? { ...m, text: newText, edited: true } : m
      ),
    }));
    setEditingMessage(null);
  };

  const handleReact = (msgId: string, emoji: string) => {
    if (!activeChatId) return;
    setMessages((prev) => ({
      ...prev,
      [activeChatId]: (prev[activeChatId] || []).map((m) => {
        if (m.id !== msgId) return m;
        const existing = m.reactions.find((r) => r.emoji === emoji);
        let nextReactions;
        if (existing) {
          if (existing.me) {
            nextReactions =
              existing.count > 1
                ? m.reactions.map((r) => (r.emoji === emoji ? { ...r, count: r.count - 1, me: false } : r))
                : m.reactions.filter((r) => r.emoji !== emoji);
          } else {
            nextReactions = m.reactions.map((r) => (r.emoji === emoji ? { ...r, count: r.count + 1, me: true } : r));
          }
        } else {
          nextReactions = [...m.reactions, { emoji, count: 1, me: true }];
        }
        return { ...m, reactions: nextReactions };
      }),
    }));
  };

  const handleVotePoll = (msgId: string, optionId: string) => {
    if (!activeChatId) return;
    setMessages((prev) => ({
      ...prev,
      [activeChatId]: (prev[activeChatId] || []).map((m) => {
        if (m.id !== msgId || !m.poll) return m;
        const poll = m.poll;
        const target = poll.options.find((o) => o.id === optionId);
        if (!target) return m;

        let newTotal = poll.totalVotes;
        const newOptions = poll.options.map((o) => {
          if (poll.multipleChoice) {
            if (o.id === optionId) {
              const voted = !o.votedByMe;
              newTotal += voted ? 1 : -1;
              return { ...o, votedByMe: voted, votes: o.votes + (voted ? 1 : -1) };
            }
            return o;
          } else {
            if (o.id === optionId && !o.votedByMe) {
              newTotal += 1;
              return { ...o, votedByMe: true, votes: o.votes + 1 };
            }
            if (o.id !== optionId && o.votedByMe) {
              newTotal -= 1;
              return { ...o, votedByMe: false, votes: Math.max(0, o.votes - 1) };
            }
            return o;
          }
        });

        return { ...m, poll: { ...poll, options: newOptions, totalVotes: Math.max(0, newTotal) } };
      }),
    }));
  };

  const handleDeleteMessages = (ids: string[]) => {
    if (!activeChatId) return;
    setMessages((prev) => ({
      ...prev,
      [activeChatId]: (prev[activeChatId] || []).filter((m) => !ids.includes(m.id)),
    }));
    setSelectionMode(false);
    setSelectedIds([]);
  };

  const handleForwardToChat = (targetChatId: string) => {
    if (!forwardMsgIds || !activeChatId) return;
    const sourceMsgs = (messages[activeChatId] || []).filter((m) => forwardMsgIds.includes(m.id));
    const cloned: Message[] = sourceMsgs.map((m, idx) => ({
      ...m,
      id: `m-${Date.now()}-${idx}`,
      chatId: targetChatId,
      senderId: 'me',
      senderName: settings.name,
      isOutgoing: true,
      forwardedFrom: m.senderName,
      timestamp: Date.now() + idx,
      status: 'read',
      reactions: [],
    }));
    setMessages((prev) => ({
      ...prev,
      [targetChatId]: [...(prev[targetChatId] || []), ...cloned],
    }));
    setForwardMsgIds(null);
    setSelectionMode(false);
    setSelectedIds([]);
    selectChat(targetChatId);
  };

  const handleCreatePoll = (poll: PollData) => {
    handleSendMessage({ type: 'poll', poll });
  };

  const handleCreateGroupOrChannel = (title: string, bio: string, mode: 'group' | 'channel') => {
    const newId = `chat-${Date.now()}`;
    const newChat: Chat = {
      id: newId,
      type: mode,
      title,
      bio: bio || (mode === 'group' ? 'Yangi guruh' : 'Yangi kanal'),
      avatarColor: 'linear-gradient(135deg, #3390ec, #00cec9)',
      initials: title.slice(0, 2).toUpperCase(),
      membersCount: 1,
      onlineCount: 1,
      unreadCount: 0,
      pinnedMessageIds: [],
    };
    setChats((prev) => [newChat, ...prev]);
    setMessages((prev) => ({
      ...prev,
      [newId]: [
        {
          id: `m-init-${Date.now()}`,
          chatId: newId,
          senderId: 'me',
          senderName: settings.name,
          type: 'text',
          text: `${mode === 'group' ? 'Guruh' : 'Kanal'} "${title}" yaratildi 🎉`,
          timestamp: Date.now(),
          isOutgoing: true,
          status: 'read',
          reactions: [],
        },
      ],
    }));
    selectChat(newId);
  };

  const handleEndCall = (durationSec: number) => {
    if (!activeCall) return;
    const { chat, type } = activeCall;
    const durStr = durationSec > 0 ? formatDuration(durationSec) : undefined;
    const callRecord: CallRecord = {
      id: `call-${Date.now()}`,
      chatId: chat.id,
      name: chat.title,
      avatarColor: chat.avatarColor,
      initials: chat.initials,
      type,
      direction: 'outgoing',
      duration: durStr,
      timestamp: Date.now(),
    };
    setCalls((prev) => [callRecord, ...prev]);

    const callMsg: Message = {
      id: `m-call-${Date.now()}`,
      chatId: chat.id,
      senderId: 'me',
      senderName: settings.name,
      type: 'call',
      callInfo: { type, duration: durStr, missed: durationSec === 0 },
      timestamp: Date.now(),
      isOutgoing: true,
      status: 'read',
      reactions: [],
    };
    setMessages((prev) => ({
      ...prev,
      [chat.id]: [...(prev[chat.id] || []), callMsg],
    }));
    setActiveCall(null);
  };

  const handleResetDemo = () => {
    localStorage.clear();
    setSettings(DEFAULT_SETTINGS);
    setChats(INITIAL_CHATS);
    setMessages(INITIAL_MESSAGES);
    setStories(INITIAL_STORIES);
    setCalls(INITIAL_CALLS);
    setActiveChatId('chat-1');
    setSettingsOpen(false);
  };

  const lang = settings.language;
  const activeStory = stories.find((s) => s.id === activeStoryId) || null;

  return (
    <div className="tg-app">
      {locked && <LockScreen expectedCode={settings.passcode} onUnlock={() => setLocked(false)} />}

      <Sidebar
        chats={chats}
        messages={messages}
        stories={stories}
        activeChatId={activeChatId}
        activeFolder={activeFolder}
        searchQuery={searchQuery}
        showArchived={showArchived}
        lang={lang}
        mobileHidden={mobileShowChat}
        onSelectChat={selectChat}
        onFolderChange={setActiveFolder}
        onSearchChange={setSearchQuery}
        onToggleDrawer={() => setDrawerOpen(true)}
        onToggleArchived={() => setShowArchived((s) => !s)}
        onOpenStory={(id) => {
          setActiveStoryId(id);
          setStories((prev) => prev.map((s) => (s.id === id ? { ...s, viewed: true } : s)));
        }}
        onChatContextMenu={(e, chat) => setChatMenu({ x: e.clientX, y: e.clientY, chat })}
      />

      <ChatWindow
        chat={activeChat}
        messages={activeMessages}
        wallpaper={settings.wallpaper}
        lang={lang}
        rightPanelOpen={rightPanelOpen}
        mobileHidden={!mobileShowChat}
        replyTo={replyTo}
        editingMessage={editingMessage}
        onBackMobile={() => setMobileShowChat(false)}
        onToggleRightPanel={() => setRightPanelOpen((o) => !o)}
        onSendMessage={handleSendMessage}
        onSaveEdit={handleSaveEdit}
        onCancelReplyOrEdit={() => {
          setReplyTo(null);
          setEditingMessage(null);
        }}
        onUpdateDraft={(cid, draft) =>
          setChats((prev) => prev.map((c) => (c.id === cid ? { ...c, draft } : c)))
        }
        onReact={handleReact}
        onVotePoll={handleVotePoll}
        onStartCall={(chat, type) => setActiveCall({ chat, type })}
        onOpenImage={(url, caption) => setLightbox({ url, caption })}
        onOpenPollCreator={() => setPollOpen(true)}
        onMessageContextMenu={(e, msg) => setMsgMenu({ x: e.clientX, y: e.clientY, msg })}
        onUnpinMessage={(cid, mid) =>
          setChats((prev) =>
            prev.map((c) =>
              c.id === cid ? { ...c, pinnedMessageIds: c.pinnedMessageIds.filter((id) => id !== mid) } : c
            )
          )
        }
        onToggleMute={(cid) =>
          setChats((prev) => prev.map((c) => (c.id === cid ? { ...c, muted: !c.muted } : c)))
        }
        onClearHistory={(cid) => setMessages((prev) => ({ ...prev, [cid]: [] }))}
        onDeleteMessages={handleDeleteMessages}
        onForwardMessages={(ids) => setForwardMsgIds(ids)}
        selectionMode={selectionMode}
        selectedIds={selectedIds}
        onToggleSelect={(id) =>
          setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
        }
        onSetSelectionMode={(val) => {
          setSelectionMode(val);
          if (!val) setSelectedIds([]);
        }}
      />

      {rightPanelOpen && activeChat && (
        <RightInfoPanel
          chat={activeChat}
          messages={activeMessages}
          lang={lang}
          onClose={() => setRightPanelOpen(false)}
          onToggleMute={(cid) =>
            setChats((prev) => prev.map((c) => (c.id === cid ? { ...c, muted: !c.muted } : c)))
          }
          onOpenImage={(url, caption) => setLightbox({ url, caption })}
          onJumpToMessage={(mid) => {
            document.getElementById(`msg-${mid}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }}
        />
      )}

      {/* Message Context Menu */}
      {msgMenu && activeChat && (
        <div
          className="context-menu"
          style={{
            top: Math.min(msgMenu.y, window.innerHeight - 270),
            left: Math.min(msgMenu.x, window.innerWidth - 210),
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="context-item"
            onClick={() => {
              setReplyTo(msgMenu.msg);
              setEditingMessage(null);
              setMsgMenu(null);
            }}
          >
            <Reply size={16} /> <span>{t(lang, 'reply')}</span>
          </button>
          {msgMenu.msg.isOutgoing && msgMenu.msg.type === 'text' && (
            <button
              className="context-item"
              onClick={() => {
                setEditingMessage(msgMenu.msg);
                setReplyTo(null);
                setMsgMenu(null);
              }}
            >
              <Edit3 size={16} /> <span>{t(lang, 'edit')}</span>
            </button>
          )}
          {msgMenu.msg.text && (
            <button
              className="context-item"
              onClick={() => {
                navigator.clipboard.writeText(msgMenu.msg.text || '');
                setMsgMenu(null);
              }}
            >
              <Copy size={16} /> <span>{t(lang, 'copy')}</span>
            </button>
          )}
          <button
            className="context-item"
            onClick={() => {
              const isPinned = activeChat.pinnedMessageIds.includes(msgMenu.msg.id);
              setChats((prev) =>
                prev.map((c) =>
                  c.id === activeChat.id
                    ? {
                        ...c,
                        pinnedMessageIds: isPinned
                          ? c.pinnedMessageIds.filter((id) => id !== msgMenu.msg.id)
                          : [...c.pinnedMessageIds, msgMenu.msg.id],
                      }
                    : c
                )
              );
              setMsgMenu(null);
            }}
          >
            <Pin size={16} />
            <span>{activeChat.pinnedMessageIds.includes(msgMenu.msg.id) ? t(lang, 'unpin') : t(lang, 'pin')}</span>
          </button>
          <button
            className="context-item"
            onClick={() => {
              setForwardMsgIds([msgMenu.msg.id]);
              setMsgMenu(null);
            }}
          >
            <Forward size={16} /> <span>{t(lang, 'forward')}</span>
          </button>
          <button
            className="context-item"
            onClick={() => {
              setSelectionMode(true);
              setSelectedIds([msgMenu.msg.id]);
              setMsgMenu(null);
            }}
          >
            <CheckSquare size={16} /> <span>{t(lang, 'select')}</span>
          </button>
          <button
            className="context-item danger"
            onClick={() => {
              handleDeleteMessages([msgMenu.msg.id]);
              setMsgMenu(null);
            }}
          >
            <Trash2 size={16} /> <span>{t(lang, 'delete')}</span>
          </button>
        </div>
      )}

      {/* Chat List Context Menu */}
      {chatMenu && (
        <div
          className="context-menu"
          style={{
            top: Math.min(chatMenu.y, window.innerHeight - 230),
            left: Math.min(chatMenu.x, window.innerWidth - 210),
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="context-item"
            onClick={() => {
              setChats((prev) => prev.map((c) => (c.id === chatMenu.chat.id ? { ...c, pinned: !c.pinned } : c)));
              setChatMenu(null);
            }}
          >
            <Pin size={16} /> <span>{chatMenu.chat.pinned ? t(lang, 'unpin') : t(lang, 'pin')}</span>
          </button>
          <button
            className="context-item"
            onClick={() => {
              setChats((prev) => prev.map((c) => (c.id === chatMenu.chat.id ? { ...c, muted: !c.muted } : c)));
              setChatMenu(null);
            }}
          >
            <BellOff size={16} /> <span>{chatMenu.chat.muted ? t(lang, 'unmute') : t(lang, 'mute')}</span>
          </button>
          <button
            className="context-item"
            onClick={() => {
              setChats((prev) =>
                prev.map((c) =>
                  c.id === chatMenu.chat.id
                    ? { ...c, markedUnread: !c.markedUnread, unreadCount: c.markedUnread ? 0 : c.unreadCount }
                    : c
                )
              );
              setChatMenu(null);
            }}
          >
            {chatMenu.chat.unreadCount > 0 || chatMenu.chat.markedUnread ? (
              <>
                <Check size={16} /> <span>{t(lang, 'markRead')}</span>
              </>
            ) : (
              <>
                <Mail size={16} /> <span>{t(lang, 'markUnread')}</span>
              </>
            )}
          </button>
          <button
            className="context-item"
            onClick={() => {
              setChats((prev) => prev.map((c) => (c.id === chatMenu.chat.id ? { ...c, archived: !c.archived } : c)));
              setChatMenu(null);
            }}
          >
            <Archive size={16} /> <span>{chatMenu.chat.archived ? t(lang, 'unarchive') : t(lang, 'archive')}</span>
          </button>
          <button
            className="context-item danger"
            onClick={() => {
              setChats((prev) => prev.filter((c) => c.id !== chatMenu.chat.id));
              if (activeChatId === chatMenu.chat.id) setActiveChatId(null);
              setChatMenu(null);
            }}
          >
            <Trash2 size={16} /> <span>{t(lang, 'delete')}</span>
          </button>
        </div>
      )}

      {/* Drawers & Modals */}
      {drawerOpen && (
        <DrawerMenu
          settings={settings}
          onClose={() => setDrawerOpen(false)}
          onOpenSaved={() => selectChat('saved')}
          onOpenNewGroup={() => setNewChatMode('group')}
          onOpenNewChannel={() => setNewChatMode('channel')}
          onOpenContacts={() => setContactsOpen(true)}
          onOpenCalls={() => setCallsOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleNightMode={() =>
            setSettings((s) => ({ ...s, theme: s.theme === 'light' ? 'dark' : 'light' }))
          }
          onLockApp={() => setLocked(true)}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onUpdate={(patch) => setSettings((s) => ({ ...s, ...patch }))}
          onResetDemo={handleResetDemo}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {activeCall && (
        <CallModal
          chat={activeCall.chat}
          type={activeCall.type}
          soundEnabled={settings.soundEnabled}
          onEnd={handleEndCall}
        />
      )}

      {activeStory && (
        <StoryViewerModal
          story={activeStory}
          onClose={() => setActiveStoryId(null)}
          onReplyStory={(userId, text) => {
            selectChat(userId);
            setTimeout(() => {
              const targetChat = chats.find((c) => c.id === userId);
              if (targetChat) {
                const msg: Message = {
                  id: `m-st-${Date.now()}`,
                  chatId: userId,
                  senderId: 'me',
                  senderName: settings.name,
                  type: 'text',
                  text: `Hikoyaga javob: ${text}`,
                  timestamp: Date.now(),
                  isOutgoing: true,
                  status: 'read',
                  reactions: [],
                };
                setMessages((prev) => ({
                  ...prev,
                  [userId]: [...(prev[userId] || []), msg],
                }));
              }
            }, 50);
          }}
        />
      )}

      {pollOpen && <PollModal onCreate={handleCreatePoll} onClose={() => setPollOpen(false)} />}

      {newChatMode && (
        <NewChatModal
          mode={newChatMode}
          contacts={chats.filter((c) => c.type === 'private')}
          onCreate={handleCreateGroupOrChannel}
          onClose={() => setNewChatMode(null)}
        />
      )}

      {forwardMsgIds && (
        <ForwardModal
          chats={chats}
          onSelectChat={handleForwardToChat}
          onClose={() => setForwardMsgIds(null)}
        />
      )}

      {callsOpen && (
        <CallsHistoryModal
          calls={calls}
          onCallChat={(cid, type) => {
            const c = chats.find((ch) => ch.id === cid);
            if (c) setActiveCall({ chat: c, type });
          }}
          onClose={() => setCallsOpen(false)}
        />
      )}

      {contactsOpen && (
        <ContactsModal
          contacts={chats.filter((c) => c.type === 'private')}
          onSelectChat={(cid) => {
            selectChat(cid);
            setContactsOpen(false);
          }}
          onClose={() => setContactsOpen(false)}
        />
      )}

      {lightbox && <LightboxModal image={lightbox} onClose={() => setLightbox(null)} />}
    </div>
  );
}

export default App;
