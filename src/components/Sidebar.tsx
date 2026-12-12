import React from 'react';
import {
  Archive,
  BadgeCheck,
  BellOff,
  Check,
  CheckCheck,
  Menu,
  Pin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { Chat, ChatFolder, LanguageCode, Message, Story } from '../types';
import { formatChatListTime } from '../utils/format';
import { t } from '../i18n';

interface SidebarProps {
  chats: Chat[];
  messages: Record<string, Message[]>;
  stories: Story[];
  activeChatId: string | null;
  activeFolder: ChatFolder;
  searchQuery: string;
  showArchived: boolean;
  lang: LanguageCode;
  mobileHidden: boolean;
  onSelectChat: (chatId: string) => void;
  onFolderChange: (folder: ChatFolder) => void;
  onSearchChange: (q: string) => void;
  onToggleDrawer: () => void;
  onToggleArchived: () => void;
  onOpenStory: (storyId: string) => void;
  onChatContextMenu: (e: React.MouseEvent, chat: Chat) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  chats,
  messages,
  stories,
  activeChatId,
  activeFolder,
  searchQuery,
  showArchived,
  lang,
  mobileHidden,
  onSelectChat,
  onFolderChange,
  onSearchChange,
  onToggleDrawer,
  onToggleArchived,
  onOpenStory,
  onChatContextMenu,
}) => {
  const archivedChats = chats.filter((c) => c.archived);
  const visibleChatsBase = showArchived ? archivedChats : chats.filter((c) => !c.archived);

  const getLastMessage = (chatId: string): Message | undefined => {
    const list = messages[chatId];
    if (!list || list.length === 0) return undefined;
    return list[list.length - 1];
  };

  const getFolderUnread = (folder: ChatFolder): number => {
    return chats
      .filter((c) => !c.archived)
      .filter((c) => {
        if (folder === 'all') return true;
        if (folder === 'unread') return c.unreadCount > 0 || c.markedUnread;
        if (folder === 'personal') return c.type === 'private' || c.type === 'saved';
        if (folder === 'groups') return c.type === 'group';
        if (folder === 'channels') return c.type === 'channel';
        if (folder === 'bots') return c.type === 'bot';
        return true;
      })
      .reduce((acc, c) => acc + (c.unreadCount > 0 ? 1 : c.markedUnread ? 1 : 0), 0);
  };

  const filteredChats = visibleChatsBase
    .filter((c) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = c.title.toLowerCase().includes(q) || (c.username?.toLowerCase().includes(q) ?? false);
        const msgMatch = (messages[c.id] || []).some((m) => m.text?.toLowerCase().includes(q));
        return titleMatch || msgMatch;
      }
      if (activeFolder === 'unread') return c.unreadCount > 0 || c.markedUnread;
      if (activeFolder === 'personal') return c.type === 'private' || c.type === 'saved';
      if (activeFolder === 'groups') return c.type === 'group';
      if (activeFolder === 'channels') return c.type === 'channel';
      if (activeFolder === 'bots') return c.type === 'bot';
      return true;
    })
    .sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      const la = getLastMessage(a.id)?.timestamp || 0;
      const lb = getLastMessage(b.id)?.timestamp || 0;
      return lb - la;
    });

  const folders: { id: ChatFolder; label: string }[] = [
    { id: 'all', label: t(lang, 'all') },
    { id: 'unread', label: t(lang, 'unread') },
    { id: 'personal', label: t(lang, 'personal') },
    { id: 'groups', label: t(lang, 'groups') },
    { id: 'channels', label: t(lang, 'channels') },
    { id: 'bots', label: t(lang, 'bots') },
  ];

  const renderPreview = (chat: Chat, lastMsg?: Message) => {
    if (chat.typing) {
      return <span className="typing-text">{chat.typing}</span>;
    }
    if (chat.draft && chat.draft.trim()) {
      return (
        <>
          <span className="draft-prefix">{t(lang, 'draft')}: </span>
          <span>{chat.draft.trim()}</span>
        </>
      );
    }
    if (!lastMsg) return <span>Hozircha xabar yo‘q</span>;

    const prefix =
      chat.type === 'group' && !lastMsg.isOutgoing
        ? `${lastMsg.senderName}: `
        : lastMsg.isOutgoing && chat.type !== 'saved'
        ? 'Siz: '
        : '';

    let body = (lastMsg.text || '').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/__([^_]+)__/g, '$1').replace(/`([^`]+)`/g, '$1');
    if (!body) {
      if (lastMsg.type === 'image') body = `🖼 ${t(lang, 'photo')}`;
      else if (lastMsg.type === 'voice') body = `🎤 ${t(lang, 'voiceMessage')}`;
      else if (lastMsg.type === 'sticker') body = `${lastMsg.stickerEmoji || '✨'} ${t(lang, 'sticker')}`;
      else if (lastMsg.type === 'file') body = `📎 ${lastMsg.fileName || t(lang, 'file')}`;
      else if (lastMsg.type === 'poll') body = `📊 ${lastMsg.poll?.question || t(lang, 'poll')}`;
      else if (lastMsg.type === 'location') body = `📍 ${t(lang, 'location')}`;
      else if (lastMsg.type === 'call') body = `📞 Qo‘ng‘iroq`;
    }

    return (
      <>
        {prefix && <span className="chat-sender-prefix">{prefix}</span>}
        <span>{body.replace(/\n/g, ' ')}</span>
      </>
    );
  };

  return (
    <aside className={`tg-sidebar ${mobileHidden ? 'mobile-hidden' : ''}`}>
      {/* Header */}
      <div className="tg-sidebar-header">
        <button className="icon-btn" onClick={onToggleDrawer} title="Menu">
          <Menu size={21} />
        </button>
        <div className="search-box">
          <Search size={17} color="var(--text-secondary)" />
          <input
            type="text"
            placeholder={t(lang, 'search')}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button onClick={() => onSearchChange('')} style={{ color: 'var(--text-secondary)' }}>
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Stories */}
      {!searchQuery && !showArchived && stories.length > 0 && (
        <div className="stories-bar">
          {stories.map((story) => (
            <div key={story.id} className="story-pill" onClick={() => onOpenStory(story.id)}>
              <div className={`story-ring ${story.viewed ? 'viewed' : ''}`}>
                <div className="story-ring-inner" style={{ background: story.avatarColor }}>
                  {story.initials}
                </div>
              </div>
              <span className="story-name">{story.userName}</span>
            </div>
          ))}
        </div>
      )}

      {/* Folder Tabs */}
      {!searchQuery && !showArchived && (
        <div className="folder-tabs">
          {folders.map((f) => {
            const badge = getFolderUnread(f.id);
            return (
              <button
                key={f.id}
                className={`folder-tab ${activeFolder === f.id ? 'active' : ''}`}
                onClick={() => onFolderChange(f.id)}
              >
                <span>{f.label}</span>
                {badge > 0 && f.id !== 'all' && <span className="folder-badge">{badge}</span>}
              </button>
            );
          })}
        </div>
      )}

      {/* Archived Banner / Back */}
      {showArchived && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 14px',
            borderBottom: '1px solid var(--border)',
            fontWeight: 600,
          }}
        >
          <button className="icon-btn" onClick={onToggleArchived}>
            <X size={18} />
          </button>
          <span>{t(lang, 'archived')} ({archivedChats.length})</span>
        </div>
      )}

      {/* Chat List */}
      <div className="chat-list">
        {!showArchived && !searchQuery && archivedChats.length > 0 && (
          <div className="archived-row" onClick={onToggleArchived}>
            <div
              className="avatar"
              style={{ background: 'var(--text-muted)', width: 44, height: 44 }}
            >
              <Archive size={20} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{t(lang, 'archived')}</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {archivedChats.map((c) => c.title).join(', ')}
              </div>
            </div>
            <span className="unread-badge muted">{archivedChats.length}</span>
          </div>
        )}

        {filteredChats.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-secondary)', fontSize: 13.5 }}>
            Hech narsa topilmadi
          </div>
        ) : (
          filteredChats.map((chat) => {
            const lastMsg = getLastMessage(chat.id);
            const isActive = chat.id === activeChatId;
            return (
              <div
                key={chat.id}
                className={`chat-item ${isActive ? 'active' : ''}`}
                onClick={() => onSelectChat(chat.id)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  onChatContextMenu(e, chat);
                }}
              >
                <div className="avatar" style={{ background: chat.avatarColor }}>
                  {chat.initials}
                  {chat.online && <span className="online-dot" />}
                </div>

                <div className="chat-info">
                  <div className="chat-top">
                    <div className="chat-title-row">
                      <span className="chat-title-text">{chat.title}</span>
                      {chat.verified && <BadgeCheck size={15} color={isActive ? '#fff' : '#3390ec'} style={{ flexShrink: 0 }} />}
                      {chat.premium && <Sparkles size={14} color={isActive ? '#fff' : '#a855f7'} style={{ flexShrink: 0 }} />}
                      {chat.muted && <BellOff size={13} color="var(--text-muted)" style={{ flexShrink: 0 }} />}
                    </div>

                    <div className="chat-meta">
                      {lastMsg && lastMsg.isOutgoing && chat.type !== 'saved' && (
                        lastMsg.status === 'read' ? (
                          <CheckCheck size={14} color={isActive ? '#fff' : '#4dcd5e'} />
                        ) : (
                          <Check size={14} color={isActive ? '#fff' : 'var(--text-secondary)'} />
                        )
                      )}
                      {lastMsg && (
                        <span className="chat-time">{formatChatListTime(lastMsg.timestamp)}</span>
                      )}
                    </div>
                  </div>

                  <div className="chat-bottom">
                    <div className="chat-preview">{renderPreview(chat, lastMsg)}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      {chat.pinned && (
                        <Pin size={13} color={isActive ? '#fff' : 'var(--text-muted)'} style={{ transform: 'rotate(45deg)' }} />
                      )}
                      {(chat.unreadCount > 0 || chat.markedUnread) && (
                        <span className={`unread-badge ${chat.muted ? 'muted' : ''}`}>
                          {chat.unreadCount > 0 ? chat.unreadCount : ''}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};
