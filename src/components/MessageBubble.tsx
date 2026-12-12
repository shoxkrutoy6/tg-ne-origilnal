import React from 'react';
import {
  Check,
  CheckCheck,
  Clock,
  FileText,
  Forward,
  MapPin,
  Phone,
  Video,
  Download,
} from 'lucide-react';
import type { LanguageCode, Message } from '../types';
import { QUICK_REACTIONS } from '../data/mockData';
import { formatTime } from '../utils/format';
import { RichText } from './RichText';
import { VoiceMessagePlayer } from './VoiceMessagePlayer';
import { t } from '../i18n';

interface MessageBubbleProps {
  message: Message;
  isGroup: boolean;
  replyToMessage?: Message;
  highlighted?: boolean;
  selectionMode: boolean;
  isSelected: boolean;
  lang: LanguageCode;
  onSelectToggle: (id: string) => void;
  onJumpToMessage: (id: string) => void;
  onReact: (msgId: string, emoji: string) => void;
  onVotePoll: (msgId: string, optionId: string) => void;
  onOpenImage: (url: string, caption?: string) => void;
  onContextMenu: (e: React.MouseEvent, msg: Message) => void;
  onTagClick?: (tag: string) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isGroup,
  replyToMessage,
  highlighted,
  selectionMode,
  isSelected,
  lang,
  onSelectToggle,
  onJumpToMessage,
  onReact,
  onVotePoll,
  onOpenImage,
  onContextMenu,
  onTagClick,
}) => {
  const isSticker = message.type === 'sticker';

  const renderStatus = () => {
    if (!message.isOutgoing) return null;
    if (message.status === 'sending') return <Clock size={12} />;
    if (message.status === 'read') return <CheckCheck size={14} color="#4dcd5e" />;
    return <Check size={14} />;
  };

  return (
    <div
      id={`msg-${message.id}`}
      className={`msg-row ${message.isOutgoing ? 'outgoing' : 'incoming'} ${isSelected ? 'selected-row' : ''}`}
      onClick={() => {
        if (selectionMode) onSelectToggle(message.id);
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        onContextMenu(e, message);
      }}
    >
      {selectionMode && (
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelectToggle(message.id)}
          style={{ width: 18, height: 18, accentColor: 'var(--accent)', cursor: 'pointer', flexShrink: 0 }}
        />
      )}

      {!message.isOutgoing && isGroup && (
        <div
          className="avatar sm"
          style={{ background: message.senderAvatarColor || 'linear-gradient(135deg, #3390ec, #6c5ce7)' }}
        >
          {message.senderName.slice(0, 2).toUpperCase()}
        </div>
      )}

      <div
        className={`msg-bubble ${highlighted ? 'highlight-flash' : ''} ${isSticker ? 'sticker-bubble' : ''}`}
      >
        {/* Quick Reaction Hover Bar */}
        {!selectionMode && (
          <div className="msg-hover-actions" onClick={(e) => e.stopPropagation()}>
            {QUICK_REACTIONS.map((emoji) => (
              <button
                key={emoji}
                className="quick-react-btn"
                onClick={() => onReact(message.id, emoji)}
                title={emoji}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        {/* Group Sender Name */}
        {!message.isOutgoing && isGroup && !isSticker && (
          <div className="msg-sender-name">{message.senderName}</div>
        )}

        {/* Forwarded From */}
        {message.forwardedFrom && (
          <div className="msg-forward-header">
            <Forward size={12} />
            <span>Forwarded from {message.forwardedFrom}</span>
          </div>
        )}

        {/* Reply Preview */}
        {replyToMessage && (
          <div
            className="msg-reply-box"
            onClick={(e) => {
              e.stopPropagation();
              onJumpToMessage(replyToMessage.id);
            }}
          >
            <div className="msg-reply-sender">{replyToMessage.senderName}</div>
            <div className="msg-reply-text">
              {replyToMessage.text ||
                (replyToMessage.type === 'image'
                  ? '🖼 Photo'
                  : replyToMessage.type === 'voice'
                  ? '🎤 Voice message'
                  : replyToMessage.type === 'sticker'
                  ? replyToMessage.stickerEmoji
                  : replyToMessage.fileName || 'Message')}
            </div>
          </div>
        )}

        {/* Body by Type */}
        {message.type === 'sticker' && (
          <div style={{ fontSize: 64, lineHeight: 1.1, userSelect: 'none' }}>{message.stickerEmoji}</div>
        )}

        {message.type === 'image' && message.mediaUrl && (
          <div style={{ marginBottom: message.text ? 6 : 0 }}>
            <img
              src={message.mediaUrl}
              alt="attachment"
              onClick={(e) => {
                e.stopPropagation();
                onOpenImage(message.mediaUrl!, message.text);
              }}
              style={{
                maxWidth: '100%',
                maxHeight: 300,
                borderRadius: 10,
                display: 'block',
                cursor: 'zoom-in',
                objectFit: 'cover',
              }}
            />
          </div>
        )}

        {message.type === 'file' && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 4px',
              marginBottom: message.text ? 6 : 0,
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 10,
                background: 'var(--accent)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <FileText size={20} />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 500, fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {message.fileName || 'Document'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {message.fileSize || '1.2 MB'}
              </div>
            </div>
            {message.mediaUrl && (
              <a
                href={message.mediaUrl}
                download={message.fileName || 'file'}
                className="icon-btn"
                onClick={(e) => e.stopPropagation()}
                title="Download"
              >
                <Download size={16} />
              </a>
            )}
          </div>
        )}

        {message.type === 'voice' && (
          <VoiceMessagePlayer
            duration={message.voiceDuration || 8}
            waveform={message.voiceWaveform || []}
            mediaUrl={message.mediaUrl}
          />
        )}

        {message.type === 'poll' && message.poll && (
          <div className="poll-card">
            <div className="poll-question">{message.poll.question}</div>
            <div className="poll-type">
              {message.poll.isAnonymous ? 'Anonim so‘rovnoma' : 'Ochiq so‘rovnoma'} •{' '}
              {message.poll.multipleChoice ? 'Bir nechta tanlov' : 'Bitta tanlov'}
            </div>
            {message.poll.options.map((opt) => {
              const pct =
                message.poll!.totalVotes > 0
                  ? Math.round((opt.votes / message.poll!.totalVotes) * 100)
                  : 0;
              const hasVotedAny = message.poll!.options.some((o) => o.votedByMe);
              return (
                <div
                  key={opt.id}
                  className="poll-option"
                  onClick={(e) => {
                    e.stopPropagation();
                    onVotePoll(message.id, opt.id);
                  }}
                >
                  {hasVotedAny && (
                    <div className="poll-option-fill" style={{ width: `${pct}%` }} />
                  )}
                  <div className="poll-option-content">
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {opt.votedByMe && <Check size={14} color="var(--accent)" />}
                      {opt.text}
                    </span>
                    {hasVotedAny && (
                      <span style={{ fontWeight: 600, fontSize: 12 }}>{pct}%</span>
                    )}
                  </div>
                </div>
              );
            })}
            <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 4 }}>
              {message.poll.totalVotes} ta ovoz
            </div>
          </div>
        )}

        {message.type === 'location' && message.location && (
          <div
            style={{
              background: 'rgba(0,0,0,0.2)',
              borderRadius: 10,
              padding: 10,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              marginBottom: message.text ? 6 : 0,
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: 'var(--red)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <MapPin size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{message.location.address}</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                {message.location.lat.toFixed(4)}, {message.location.lng.toFixed(4)}
              </div>
            </div>
          </div>
        )}

        {message.type === 'call' && message.callInfo && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 4px' }}>
            {message.callInfo.type === 'video' ? <Video size={18} /> : <Phone size={18} />}
            <div>
              <div style={{ fontWeight: 500, fontSize: 13.5 }}>
                {message.callInfo.type === 'video' ? 'Video qo‘ng‘iroq' : 'Ovozli qo‘ng‘iroq'}
              </div>
              <div style={{ fontSize: 12, color: message.callInfo.missed ? 'var(--red)' : 'var(--text-secondary)' }}>
                {message.callInfo.missed ? 'Javobsiz' : message.callInfo.duration || 'Yakunlandi'}
              </div>
            </div>
          </div>
        )}

        {/* Text */}
        {message.text && (
          <div className="msg-text">
            <RichText text={message.text} onTagClick={onTagClick} />
          </div>
        )}

        {/* Reactions */}
        {message.reactions.length > 0 && (
          <div className="reactions-row">
            {message.reactions.map((r) => (
              <button
                key={r.emoji}
                className={`reaction-chip ${r.me ? 'me' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onReact(message.id, r.emoji);
                }}
              >
                <span>{r.emoji}</span>
                <span>{r.count}</span>
              </button>
            ))}
          </div>
        )}

        {/* Footer: edited, time, status */}
        <span className="msg-footer">
          {message.edited && <span style={{ fontStyle: 'italic' }}>{t(lang, 'edited')}</span>}
          <span>{formatTime(message.timestamp)}</span>
          {renderStatus()}
        </span>
      </div>
    </div>
  );
};
