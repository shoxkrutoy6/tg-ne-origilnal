import React, { useState } from 'react';
import {
  BadgeCheck,
  Bell,
  BellOff,
  FileText,
  Link2,
  Mic,
  Phone,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { Chat, LanguageCode, Message } from '../types';
import { formatCount, formatTime } from '../utils/format';
import { t } from '../i18n';

interface RightInfoPanelProps {
  chat: Chat;
  messages: Message[];
  lang: LanguageCode;
  onClose: () => void;
  onToggleMute: (chatId: string) => void;
  onOpenImage: (url: string, caption?: string) => void;
  onJumpToMessage: (msgId: string) => void;
}

export const RightInfoPanel: React.FC<RightInfoPanelProps> = ({
  chat,
  messages,
  lang,
  onClose,
  onToggleMute,
  onOpenImage,
  onJumpToMessage,
}) => {
  const [tab, setTab] = useState<'media' | 'files' | 'links' | 'voice' | 'members'>(
    chat.type === 'group' ? 'members' : 'media'
  );

  const mediaMsgs = messages.filter((m) => m.type === 'image' && m.mediaUrl);
  const fileMsgs = messages.filter((m) => m.type === 'file');
  const voiceMsgs = messages.filter((m) => m.type === 'voice');
  const linkMsgs = messages.filter((m) => m.text && /https?:\/\/[^\s]+/.test(m.text));

  return (
    <aside className="tg-right-panel">
      <div className="tg-chat-header" style={{ padding: '0 12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="icon-btn" onClick={onClose}>
            <X size={20} />
          </button>
          <span style={{ fontWeight: 600, fontSize: 15 }}>{t(lang, 'info')}</span>
        </div>
      </div>

      {/* Profile Header */}
      <div style={{ padding: '20px 18px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', borderBottom: '1px solid var(--border-light)' }}>
        <div className="avatar lg" style={{ background: chat.avatarColor, marginBottom: 12 }}>
          {chat.initials}
        </div>
        <div style={{ fontWeight: 700, fontSize: 17, display: 'flex', alignItems: 'center', gap: 6 }}>
          <span>{chat.title}</span>
          {chat.verified && <BadgeCheck size={17} color="#3390ec" />}
          {chat.premium && <Sparkles size={16} color="#a855f7" />}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
          {chat.type === 'group'
            ? `${formatCount(chat.membersCount || 0)} ${t(lang, 'members')}, ${chat.onlineCount || 0} ${t(lang, 'online')}`
            : chat.type === 'channel'
            ? `${formatCount(chat.membersCount || 0)} ${t(lang, 'subscribers')}`
            : chat.type === 'bot'
            ? t(lang, 'bot')
            : chat.online
            ? t(lang, 'online')
            : chat.lastSeen || t(lang, 'lastSeenRecently')}
        </div>
      </div>

      {/* Details */}
      <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {chat.phone && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Phone size={18} color="var(--text-secondary)" />
            <div>
              <div style={{ fontSize: 14 }}>{chat.phone}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Telefon</div>
            </div>
          </div>
        )}
        {chat.username && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 18, textAlign: 'center', color: 'var(--text-secondary)', fontWeight: 600 }}>@</span>
            <div>
              <div style={{ fontSize: 14, color: 'var(--accent)' }}>@{chat.username}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Username</div>
            </div>
          </div>
        )}
        {chat.bio && (
          <div style={{ fontSize: 13.5, lineHeight: 1.45, color: 'var(--text-primary)' }}>
            {chat.bio}
          </div>
        )}

        <button
          onClick={() => onToggleMute(chat.id)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 10px',
            borderRadius: 8,
            background: 'var(--bg-hover)',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
            {chat.muted ? <BellOff size={18} color="var(--text-secondary)" /> : <Bell size={18} color="var(--accent)" />}
            {t(lang, 'notifications')}
          </span>
          <span style={{ fontSize: 12.5, color: chat.muted ? 'var(--text-secondary)' : 'var(--accent)', fontWeight: 600 }}>
            {chat.muted ? 'O‘chiq' : 'Yoniq'}
          </span>
        </button>
      </div>

      {/* Shared Media Tabs */}
      <div className="folder-tabs" style={{ padding: '4px 8px 0' }}>
        {chat.type === 'group' && (
          <button className={`folder-tab ${tab === 'members' ? 'active' : ''}`} onClick={() => setTab('members')}>
            <Users size={14} /> {chat.members?.length || 0}
          </button>
        )}
        <button className={`folder-tab ${tab === 'media' ? 'active' : ''}`} onClick={() => setTab('media')}>
          {t(lang, 'media')}
        </button>
        <button className={`folder-tab ${tab === 'files' ? 'active' : ''}`} onClick={() => setTab('files')}>
          {t(lang, 'files')}
        </button>
        <button className={`folder-tab ${tab === 'links' ? 'active' : ''}`} onClick={() => setTab('links')}>
          {t(lang, 'links')}
        </button>
        <button className={`folder-tab ${tab === 'voice' ? 'active' : ''}`} onClick={() => setTab('voice')}>
          {t(lang, 'voice')}
        </button>
      </div>

      <div style={{ padding: 12, flex: 1 }}>
        {tab === 'members' && chat.members && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {chat.members.map((m) => (
              <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 6px', borderRadius: 8 }}>
                <div className="avatar sm" style={{ background: m.avatarColor }}>
                  {m.initials}
                  {m.online && <span className="online-dot" style={{ width: 9, height: 9 }} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 500 }}>{m.name}</div>
                  <div style={{ fontSize: 11.5, color: m.online ? 'var(--accent)' : 'var(--text-secondary)' }}>
                    {m.online ? t(lang, 'online') : m.lastSeen || t(lang, 'lastSeenRecently')}
                  </div>
                </div>
                {m.role && m.role !== 'member' && (
                  <span style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 500 }}>{m.role}</span>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'media' && (
          mediaMsgs.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 24, fontSize: 13 }}>
              Media fayllar yo‘q
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
              {mediaMsgs.map((m) => (
                <img
                  key={m.id}
                  src={m.mediaUrl}
                  alt=""
                  onClick={() => onOpenImage(m.mediaUrl!, m.text)}
                  style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover', borderRadius: 6, cursor: 'pointer' }}
                />
              ))}
            </div>
          )
        )}

        {tab === 'files' && (
          fileMsgs.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 24, fontSize: 13 }}>
              Fayllar yo‘q
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {fileMsgs.map((m) => (
                <div
                  key={m.id}
                  onClick={() => onJumpToMessage(m.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, borderRadius: 8, background: 'var(--bg-hover)', cursor: 'pointer' }}
                >
                  <FileText size={20} color="var(--accent)" />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {m.fileName}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{m.fileSize}</div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'links' && (
          linkMsgs.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 24, fontSize: 13 }}>
              Havolalar yo‘q
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {linkMsgs.map((m) => (
                <div
                  key={m.id}
                  onClick={() => onJumpToMessage(m.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, borderRadius: 8, background: 'var(--bg-hover)', cursor: 'pointer' }}
                >
                  <Link2 size={18} color="var(--accent)" />
                  <div style={{ minWidth: 0, flex: 1, fontSize: 12.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'voice' && (
          voiceMsgs.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 24, fontSize: 13 }}>
              Ovozli xabarlar yo‘q
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {voiceMsgs.map((m) => (
                <div
                  key={m.id}
                  onClick={() => onJumpToMessage(m.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, borderRadius: 8, background: 'var(--bg-hover)', cursor: 'pointer' }}
                >
                  <Mic size={18} color="var(--accent)" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{m.senderName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                      {m.voiceDuration || 8}s • {formatTime(m.timestamp)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </aside>
  );
};
