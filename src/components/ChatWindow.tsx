import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BadgeCheck,
  BarChart2,
  BellOff,
  CheckSquare,
  Download,
  Forward,
  Image as ImageIcon,
  MapPin,
  Mic,
  MoreVertical,
  PanelRight,
  Paperclip,
  Phone,
  Pin,
  Search,
  Send,
  Slash,
  Smile,
  Sparkles,
  Square,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import type { Chat, LanguageCode, Message, WallpaperId } from '../types';
import { EMOJI_LIST, STICKERS } from '../data/mockData';
import { formatCount, formatDateDivider, formatDuration, formatFileSize } from '../utils/format';
import { MessageBubble } from './MessageBubble';
import { t } from '../i18n';

interface ChatWindowProps {
  chat: Chat | null;
  messages: Message[];
  wallpaper: WallpaperId;
  lang: LanguageCode;
  rightPanelOpen: boolean;
  mobileHidden: boolean;
  replyTo: Message | null;
  editingMessage: Message | null;
  onBackMobile: () => void;
  onToggleRightPanel: () => void;
  onSendMessage: (payload: Partial<Message> & { type: Message['type'] }) => void;
  onSaveEdit: (msgId: string, newText: string) => void;
  onCancelReplyOrEdit: () => void;
  onUpdateDraft: (chatId: string, draft: string) => void;
  onReact: (msgId: string, emoji: string) => void;
  onVotePoll: (msgId: string, optionId: string) => void;
  onStartCall: (chat: Chat, type: 'voice' | 'video') => void;
  onOpenImage: (url: string, caption?: string) => void;
  onOpenPollCreator: () => void;
  onMessageContextMenu: (e: React.MouseEvent, msg: Message) => void;
  onUnpinMessage: (chatId: string, msgId: string) => void;
  onToggleMute: (chatId: string) => void;
  onClearHistory: (chatId: string) => void;
  onDeleteMessages: (msgIds: string[]) => void;
  onForwardMessages: (msgIds: string[]) => void;
  selectionMode: boolean;
  selectedIds: string[];
  onToggleSelect: (msgId: string) => void;
  onSetSelectionMode: (val: boolean) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  chat,
  messages,
  wallpaper,
  lang,
  rightPanelOpen,
  mobileHidden,
  replyTo,
  editingMessage,
  onBackMobile,
  onToggleRightPanel,
  onSendMessage,
  onSaveEdit,
  onCancelReplyOrEdit,
  onUpdateDraft,
  onReact,
  onVotePoll,
  onStartCall,
  onOpenImage,
  onOpenPollCreator,
  onMessageContextMenu,
  onUnpinMessage,
  onToggleMute,
  onClearHistory,
  onDeleteMessages,
  onForwardMessages,
  selectionMode,
  selectedIds,
  onToggleSelect,
  onSetSelectionMode,
}) => {
  const [text, setText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [pickerTab, setPickerTab] = useState<'emoji' | 'sticker'>('emoji');
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showBotCommands, setShowBotCommands] = useState(false);

  // In-chat search
  const [inChatSearchOpen, setInChatSearchOpen] = useState(false);
  const [inChatQuery, setInChatQuery] = useState('');
  const [searchMatchIdx, setSearchMatchIdx] = useState(0);

  // Scroll & highlight
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState(0);

  // Voice recording
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Sync draft when switching chats
  useEffect(() => {
    if (chat) {
      setText(editingMessage ? editingMessage.text || '' : chat.draft || '');
    } else {
      setText('');
    }
    setInChatSearchOpen(false);
    setInChatQuery('');
    setShowEmojiPicker(false);
    setShowAttachMenu(false);
    setShowMoreMenu(false);
    setShowBotCommands(false);
    setPinnedIdx(0);
  }, [chat?.id]);

  // Sync when entering edit mode
  useEffect(() => {
    if (editingMessage) {
      setText(editingMessage.text || '');
      textareaRef.current?.focus();
    }
  }, [editingMessage?.id]);

  // Auto-scroll to bottom on new message
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [chat?.id, messages.length]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distFromBottom > 180);
  };

  const scrollToBottom = () => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  };

  const jumpToMessage = (msgId: string) => {
    const el = document.getElementById(`msg-${msgId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedId(msgId);
      setTimeout(() => setHighlightedId(null), 1600);
    }
  };

  const handleTextChange = (val: string) => {
    setText(val);
    if (chat && !editingMessage) {
      onUpdateDraft(chat.id, val);
    }
  };

  const handleSend = (silent = false) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (editingMessage) {
      onSaveEdit(editingMessage.id, trimmed);
      setText('');
      return;
    }
    onSendMessage({ type: 'text', text: trimmed, silent });
    setText('');
    if (chat) onUpdateDraft(chat.id, '');
    setShowEmojiPicker(false);
    setShowBotCommands(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Voice recording
  const startRecording = async () => {
    setRecording(true);
    setRecordSeconds(0);
    audioChunksRef.current = [];
    recordTimerRef.current = window.setInterval(() => {
      setRecordSeconds((s) => s + 1);
    }, 1000);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      mr.start();
    } catch {
      // Fallback: simulated voice recording if mic unavailable
      mediaRecorderRef.current = null;
    }
  };

  const stopRecording = (send: boolean) => {
    if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    const dur = Math.max(1, recordSeconds);
    const mr = mediaRecorderRef.current;

    if (mr && mr.state !== 'inactive') {
      mr.onstop = () => {
        mr.stream.getTracks().forEach((tr) => tr.stop());
        if (send) {
          const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const url = URL.createObjectURL(blob);
          const waveform = Array.from({ length: 24 }, () => Math.floor(20 + Math.random() * 75));
          onSendMessage({
            type: 'voice',
            voiceDuration: dur,
            voiceWaveform: waveform,
            mediaUrl: url,
          });
        }
      };
      mr.stop();
    } else if (send) {
      const waveform = Array.from({ length: 24 }, () => Math.floor(20 + Math.random() * 75));
      onSendMessage({
        type: 'voice',
        voiceDuration: dur,
        voiceWaveform: waveform,
      });
    }

    setRecording(false);
    setRecordSeconds(0);
    mediaRecorderRef.current = null;
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    onSendMessage({ type: 'image', mediaUrl: url, text: '' });
    e.target.value = '';
    setShowAttachMenu(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    onSendMessage({
      type: 'file',
      mediaUrl: url,
      fileName: file.name,
      fileSize: formatFileSize(file.size),
    });
    e.target.value = '';
    setShowAttachMenu(false);
  };

  const handleExportChat = () => {
    if (!chat) return;
    const data = JSON.stringify({ chat: chat.title, messages }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${chat.title.replace(/\s+/g, '_')}_export.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowMoreMenu(false);
  };

  // Search matches
  const searchMatches = inChatQuery.trim()
    ? messages.filter((m) => m.text?.toLowerCase().includes(inChatQuery.toLowerCase()))
    : [];

  const navigateSearch = (dir: 1 | -1) => {
    if (searchMatches.length === 0) return;
    const next = (searchMatchIdx + dir + searchMatches.length) % searchMatches.length;
    setSearchMatchIdx(next);
    jumpToMessage(searchMatches[next].id);
  };

  if (!chat) {
    return (
      <main className={`tg-main wallpaper-${wallpaper} ${mobileHidden ? 'mobile-hidden' : ''}`} style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            background: 'rgba(0,0,0,0.35)',
            backdropFilter: 'blur(8px)',
            color: '#fff',
            padding: '10px 20px',
            borderRadius: 20,
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          {t(lang, 'selectChatPrompt')}
        </div>
      </main>
    );
  }

  const pinnedMessages = chat.pinnedMessageIds
    .map((id) => messages.find((m) => m.id === id))
    .filter((m): m is Message => Boolean(m));
  const currentPinned = pinnedMessages[pinnedIdx % Math.max(1, pinnedMessages.length)];

  const subtitle = chat.typing ? (
    <span style={{ color: 'var(--accent)', fontWeight: 500 }}>{chat.typing}</span>
  ) : chat.type === 'group' ? (
    `${formatCount(chat.membersCount || 0)} ${t(lang, 'members')}, ${chat.onlineCount || 0} ${t(lang, 'online')}`
  ) : chat.type === 'channel' ? (
    `${formatCount(chat.membersCount || 0)} ${t(lang, 'subscribers')}`
  ) : chat.type === 'bot' ? (
    t(lang, 'bot')
  ) : chat.type === 'saved' ? (
    'bulutli xotira'
  ) : chat.online ? (
    <span style={{ color: 'var(--accent)' }}>{t(lang, 'online')}</span>
  ) : (
    chat.lastSeen || t(lang, 'lastSeenRecently')
  );

  let lastDateLabel = '';

  return (
    <main className={`tg-main wallpaper-${wallpaper} ${mobileHidden ? 'mobile-hidden' : ''}`}>
      {/* Header */}
      <header className="tg-chat-header">
        <div className="header-left" onClick={onToggleRightPanel}>
          <button
            className="icon-btn mobile-back-btn"
            onClick={(e) => {
              e.stopPropagation();
              onBackMobile();
            }}
          >
            <ArrowLeft size={20} />
          </button>
          <div className="avatar sm" style={{ background: chat.avatarColor }}>
            {chat.initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="header-title">
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{chat.title}</span>
              {chat.verified && <BadgeCheck size={15} color="#3390ec" />}
              {chat.premium && <Sparkles size={14} color="#a855f7" />}
              {chat.muted && <BellOff size={13} color="var(--text-muted)" />}
            </div>
            <div className="header-sub">{subtitle}</div>
          </div>
        </div>

        <div className="header-actions" style={{ position: 'relative' }}>
          <button
            className={`icon-btn ${inChatSearchOpen ? 'active' : ''}`}
            onClick={() => setInChatSearchOpen((s) => !s)}
            title={t(lang, 'search')}
          >
            <Search size={19} />
          </button>
          {chat.type === 'private' && (
            <>
              <button className="icon-btn" onClick={() => onStartCall(chat, 'voice')} title="Voice Call">
                <Phone size={19} />
              </button>
              <button className="icon-btn" onClick={() => onStartCall(chat, 'video')} title="Video Call">
                <Video size={19} />
              </button>
            </>
          )}
          <button
            className={`icon-btn ${rightPanelOpen ? 'active' : ''}`}
            onClick={onToggleRightPanel}
            title={t(lang, 'info')}
          >
            <PanelRight size={19} />
          </button>
          <button className="icon-btn" onClick={() => setShowMoreMenu((s) => !s)}>
            <MoreVertical size={19} />
          </button>

          {showMoreMenu && (
            <div className="context-menu" style={{ top: 44, right: 0 }}>
              <button
                className="context-item"
                onClick={() => {
                  onToggleMute(chat.id);
                  setShowMoreMenu(false);
                }}
              >
                <BellOff size={16} />
                <span>{chat.muted ? t(lang, 'unmute') : t(lang, 'mute')}</span>
              </button>
              <button
                className="context-item"
                onClick={() => {
                  onSetSelectionMode(true);
                  setShowMoreMenu(false);
                }}
              >
                <CheckSquare size={16} />
                <span>{t(lang, 'select')}</span>
              </button>
              <button className="context-item" onClick={handleExportChat}>
                <Download size={16} />
                <span>Chatni eksport (JSON)</span>
              </button>
              <button
                className="context-item danger"
                onClick={() => {
                  onClearHistory(chat.id);
                  setShowMoreMenu(false);
                }}
              >
                <Trash2 size={16} />
                <span>{t(lang, 'clearHistory')}</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Pinned Message Banner */}
      {currentPinned && (
        <div
          className="pinned-bar"
          onClick={() => {
            jumpToMessage(currentPinned.id);
            if (pinnedMessages.length > 1) {
              setPinnedIdx((i) => (i + 1) % pinnedMessages.length);
            }
          }}
        >
          <div className="pinned-bar-content">
            <div className="pinned-accent-line" />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Pin size={12} />
                <span>
                  {t(lang, 'pinnedMessage')}
                  {pinnedMessages.length > 1 ? ` (${(pinnedIdx % pinnedMessages.length) + 1}/${pinnedMessages.length})` : ''}
                </span>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {(currentPinned.text || currentPinned.fileName || 'Media').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/__([^_]+)__/g, '$1').replace(/`([^`]+)`/g, '$1')}
              </div>
            </div>
          </div>
          <button
            className="icon-btn"
            onClick={(e) => {
              e.stopPropagation();
              onUnpinMessage(chat.id, currentPinned.id);
            }}
            title={t(lang, 'unpin')}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* In-chat Search Bar */}
      {inChatSearchOpen && (
        <div className="inchat-search-bar">
          <Search size={16} color="var(--text-secondary)" />
          <input
            type="text"
            autoFocus
            placeholder="Chat ichidan qidirish..."
            value={inChatQuery}
            onChange={(e) => {
              setInChatQuery(e.target.value);
              setSearchMatchIdx(0);
            }}
            style={{ flex: 1, fontSize: 14 }}
          />
          {inChatQuery && (
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {searchMatches.length > 0 ? `${searchMatchIdx + 1} / ${searchMatches.length}` : '0'}
            </span>
          )}
          <button className="icon-btn" onClick={() => navigateSearch(-1)} disabled={searchMatches.length === 0}>
            <ArrowUp size={16} />
          </button>
          <button className="icon-btn" onClick={() => navigateSearch(1)} disabled={searchMatches.length === 0}>
            <ArrowDown size={16} />
          </button>
          <button
            className="icon-btn"
            onClick={() => {
              setInChatSearchOpen(false);
              setInChatQuery('');
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Selection Mode Bar */}
      {selectionMode && (
        <div
          style={{
            background: 'var(--bg-primary)',
            borderBottom: '1px solid var(--border)',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontWeight: 600 }}>{selectedIds.length} ta tanlandi</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn-secondary"
              disabled={selectedIds.length === 0}
              onClick={() => onForwardMessages(selectedIds)}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Forward size={15} /> {t(lang, 'forward')}
            </button>
            <button
              className="btn-danger"
              disabled={selectedIds.length === 0}
              onClick={() => onDeleteMessages(selectedIds)}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Trash2 size={15} /> {t(lang, 'delete')}
            </button>
            <button className="btn-secondary" onClick={() => onSetSelectionMode(false)}>
              {t(lang, 'cancel')}
            </button>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="messages-scroll" ref={scrollRef} onScroll={handleScroll}>
        {messages.map((msg) => {
          const dateLabel = formatDateDivider(msg.timestamp, lang);
          const showDate = dateLabel !== lastDateLabel;
          lastDateLabel = dateLabel;
          const replyMsg = msg.replyToId ? messages.find((m) => m.id === msg.replyToId) : undefined;

          return (
            <React.Fragment key={msg.id}>
              {showDate && <div className="date-divider">{dateLabel}</div>}
              <MessageBubble
                message={msg}
                isGroup={chat.type === 'group'}
                replyToMessage={replyMsg}
                highlighted={highlightedId === msg.id}
                selectionMode={selectionMode}
                isSelected={selectedIds.includes(msg.id)}
                lang={lang}
                onSelectToggle={onToggleSelect}
                onJumpToMessage={jumpToMessage}
                onReact={onReact}
                onVotePoll={onVotePoll}
                onOpenImage={onOpenImage}
                onContextMenu={onMessageContextMenu}
                onTagClick={(tag) => {
                  setInChatSearchOpen(true);
                  setInChatQuery(tag);
                }}
              />
            </React.Fragment>
          );
        })}
      </div>

      {showScrollBottom && (
        <button className="scroll-bottom-btn" onClick={scrollToBottom} title="Pastga tushish">
          <ArrowDown size={20} />
        </button>
      )}

      {/* Composer */}
      {chat.type === 'channel' ? (
        <div
          style={{
            background: 'var(--bg-primary)',
            borderTop: '1px solid var(--border)',
            padding: '12px 16px',
            textAlign: 'center',
            color: 'var(--text-secondary)',
            fontSize: 13.5,
          }}
        >
          Kanalda faqat adminlar xabar yozishi mumkin •{' '}
          <button
            onClick={() => onToggleMute(chat.id)}
            style={{ color: 'var(--accent)', fontWeight: 600 }}
          >
            {chat.muted ? t(lang, 'unmute') : t(lang, 'mute')}
          </button>
        </div>
      ) : (
        <div className="composer-wrapper">
          {/* Reply / Edit Banner */}
          {(replyTo || editingMessage) && (
            <div className="composer-banner">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <div className="pinned-accent-line" />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--accent)' }}>
                    {editingMessage ? `${t(lang, 'edit')}` : `${t(lang, 'reply')}: ${replyTo?.senderName}`}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 420 }}>
                    {editingMessage?.text || replyTo?.text || replyTo?.fileName || 'Media'}
                  </div>
                </div>
              </div>
              <button className="icon-btn" onClick={onCancelReplyOrEdit}>
                <X size={17} />
              </button>
            </div>
          )}

          {/* Bot Commands Popup */}
          {showBotCommands && chat.botCommands && (
            <div
              style={{
                position: 'absolute',
                bottom: '100%',
                left: 14,
                right: 14,
                maxWidth: 360,
                background: 'var(--bg-popover)',
                border: '1px solid var(--border-light)',
                borderRadius: 12,
                boxShadow: 'var(--shadow)',
                padding: 6,
                marginBottom: 8,
              }}
            >
              {chat.botCommands.map((cmd) => (
                <button
                  key={cmd.command}
                  className="context-item"
                  onClick={() => {
                    onSendMessage({ type: 'text', text: cmd.command });
                    setShowBotCommands(false);
                  }}
                >
                  <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{cmd.command}</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: 12.5 }}>{cmd.description}</span>
                </button>
              ))}
            </div>
          )}

          {/* Emoji & Sticker Picker */}
          {showEmojiPicker && (
            <div
              style={{
                position: 'absolute',
                bottom: '100%',
                left: 14,
                width: 320,
                height: 310,
                background: 'var(--bg-popover)',
                border: '1px solid var(--border-light)',
                borderRadius: 14,
                boxShadow: 'var(--shadow)',
                marginBottom: 8,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }}
            >
              <div style={{ display: 'flex', borderBottom: '1px solid var(--border-light)' }}>
                <button
                  onClick={() => setPickerTab('emoji')}
                  style={{
                    flex: 1,
                    padding: '9px',
                    fontWeight: 600,
                    fontSize: 13,
                    color: pickerTab === 'emoji' ? 'var(--accent)' : 'var(--text-secondary)',
                    borderBottom: pickerTab === 'emoji' ? '2px solid var(--accent)' : 'none',
                  }}
                >
                  Emoji
                </button>
                <button
                  onClick={() => setPickerTab('sticker')}
                  style={{
                    flex: 1,
                    padding: '9px',
                    fontWeight: 600,
                    fontSize: 13,
                    color: pickerTab === 'sticker' ? 'var(--accent)' : 'var(--text-secondary)',
                    borderBottom: pickerTab === 'sticker' ? '2px solid var(--accent)' : 'none',
                  }}
                >
                  Stikerlar
                </button>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: 10 }}>
                {pickerTab === 'emoji' ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 4 }}>
                    {EMOJI_LIST.map((em) => (
                      <button
                        key={em}
                        onClick={() => handleTextChange(text + em)}
                        style={{ fontSize: 21, padding: 4, borderRadius: 6 }}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                    {STICKERS.map((st) => (
                      <button
                        key={st}
                        onClick={() => {
                          onSendMessage({ type: 'sticker', stickerEmoji: st });
                          setShowEmojiPicker(false);
                        }}
                        style={{ fontSize: 40, padding: 6, borderRadius: 10, background: 'var(--bg-hover)' }}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Attach Menu */}
          {showAttachMenu && (
            <div className="context-menu" style={{ bottom: 64, left: 14, position: 'absolute' }}>
              <button className="context-item" onClick={() => imageInputRef.current?.click()}>
                <ImageIcon size={17} color="#3390ec" />
                <span>{t(lang, 'photo')}</span>
              </button>
              <button className="context-item" onClick={() => fileInputRef.current?.click()}>
                <Paperclip size={17} color="#00b894" />
                <span>{t(lang, 'file')}</span>
              </button>
              <button
                className="context-item"
                onClick={() => {
                  setShowAttachMenu(false);
                  onOpenPollCreator();
                }}
              >
                <BarChart2 size={17} color="#ffa726" />
                <span>{t(lang, 'poll')}</span>
              </button>
              <button
                className="context-item"
                onClick={() => {
                  setShowAttachMenu(false);
                  onSendMessage({
                    type: 'location',
                    location: { lat: 41.2995, lng: 69.2401, address: 'Toshkent shahri, O‘zbekiston' },
                  });
                }}
              >
                <MapPin size={17} color="#e53935" />
                <span>{t(lang, 'location')}</span>
              </button>
            </div>
          )}

          <input ref={imageInputRef} type="file" accept="image/*" hidden onChange={handleImageUpload} />
          <input ref={fileInputRef} type="file" hidden onChange={handleFileUpload} />

          {/* Bar */}
          <div className="composer-bar">
            {recording ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--red)', display: 'inline-block' }} />
                  <span style={{ fontWeight: 600 }}>{formatDuration(recordSeconds)}</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Ovoz yozilmoqda...</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button className="btn-secondary" onClick={() => stopRecording(false)}>
                    {t(lang, 'cancel')}
                  </button>
                  <button className="send-btn recording" onClick={() => stopRecording(true)} title="Yuborish">
                    <Square size={16} fill="#fff" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <button
                  className={`icon-btn ${showAttachMenu ? 'active' : ''}`}
                  onClick={() => {
                    setShowAttachMenu((s) => !s);
                    setShowEmojiPicker(false);
                  }}
                  title="Biriktirish"
                >
                  <Paperclip size={20} />
                </button>

                {chat.type === 'bot' && chat.botCommands && (
                  <button
                    className={`icon-btn ${showBotCommands ? 'active' : ''}`}
                    onClick={() => setShowBotCommands((s) => !s)}
                    title="Bot buyruqlari"
                  >
                    <Slash size={18} />
                  </button>
                )}

                <div className="composer-input-wrap">
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    className="composer-textarea"
                    placeholder={t(lang, 'writeMessage')}
                    value={text}
                    onChange={(e) => handleTextChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                  <button
                    className={`icon-btn ${showEmojiPicker ? 'active' : ''}`}
                    style={{ width: 28, height: 28 }}
                    onClick={() => {
                      setShowEmojiPicker((s) => !s);
                      setShowAttachMenu(false);
                    }}
                  >
                    <Smile size={20} />
                  </button>
                </div>

                {text.trim() ? (
                  <button
                    className="send-btn"
                    onClick={() => handleSend(false)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      handleSend(true);
                    }}
                    title="Yuborish (O‘ng tugma: ovozsiz)"
                  >
                    <Send size={18} style={{ marginLeft: 2 }} />
                  </button>
                ) : (
                  <button className="send-btn" onClick={startRecording} title="Ovozli xabar yozish">
                    <Mic size={20} />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
};
