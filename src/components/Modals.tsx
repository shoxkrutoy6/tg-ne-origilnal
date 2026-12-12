import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  Heart,
  Lock,
  Megaphone,
  Mic,
  MicOff,
  Moon,
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOff,
  PhoneOutgoing,
  Plus,
  Send,
  Settings,
  Sun,
  Users,
  Video,
  VideoOff,
  Volume2,
  X,
} from 'lucide-react';
import type {
  CallRecord,
  Chat,
  LanguageCode,
  PollData,
  Story,
  ThemeMode,
  UserSettings,
  WallpaperId,
} from '../types';
import { formatDuration, formatTime } from '../utils/format';
import { playRingTone } from '../utils/sound';
import { t } from '../i18n';

/* 1. Hamburger Drawer */
export const DrawerMenu: React.FC<{
  settings: UserSettings;
  onClose: () => void;
  onOpenSaved: () => void;
  onOpenNewGroup: () => void;
  onOpenNewChannel: () => void;
  onOpenContacts: () => void;
  onOpenCalls: () => void;
  onOpenSettings: () => void;
  onToggleNightMode: () => void;
  onLockApp: () => void;
}> = ({
  settings,
  onClose,
  onOpenSaved,
  onOpenNewGroup,
  onOpenNewChannel,
  onOpenContacts,
  onOpenCalls,
  onOpenSettings,
  onToggleNightMode,
  onLockApp,
}) => {
  const lang = settings.language;
  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            padding: '20px 18px 16px',
            background: 'var(--bg-tertiary)',
            borderBottom: '1px solid var(--border-light)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
            <div className="avatar" style={{ background: settings.avatarColor, width: 54, height: 54, fontSize: 18 }}>
              {settings.name.slice(0, 2).toUpperCase()}
            </div>
            <button className="icon-btn" onClick={onToggleNightMode} title={t(lang, 'nightMode')}>
              {settings.theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
          </div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{settings.name}</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>{settings.phone}</div>
        </div>

        <div style={{ padding: '8px', flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <button className="context-item" onClick={() => { onOpenSaved(); onClose(); }}>
            <Bookmark size={18} color="var(--text-secondary)" />
            <span>{t(lang, 'savedMessages')}</span>
          </button>
          <button className="context-item" onClick={() => { onOpenNewGroup(); onClose(); }}>
            <Users size={18} color="var(--text-secondary)" />
            <span>{t(lang, 'newGroup')}</span>
          </button>
          <button className="context-item" onClick={() => { onOpenNewChannel(); onClose(); }}>
            <Megaphone size={18} color="var(--text-secondary)" />
            <span>{t(lang, 'newChannel')}</span>
          </button>
          <button className="context-item" onClick={() => { onOpenContacts(); onClose(); }}>
            <Users size={18} color="var(--text-secondary)" />
            <span>{t(lang, 'contacts')}</span>
          </button>
          <button className="context-item" onClick={() => { onOpenCalls(); onClose(); }}>
            <Phone size={18} color="var(--text-secondary)" />
            <span>{t(lang, 'calls')}</span>
          </button>
          <button className="context-item" onClick={() => { onOpenSettings(); onClose(); }}>
            <Settings size={18} color="var(--text-secondary)" />
            <span>{t(lang, 'settings')}</span>
          </button>
          {settings.passcodeEnabled && (
            <button className="context-item" onClick={() => { onLockApp(); onClose(); }}>
              <Lock size={18} color="var(--accent)" />
              <span>{t(lang, 'lockApp')}</span>
            </button>
          )}
        </div>

        <div style={{ padding: '12px 18px', fontSize: 12, color: 'var(--text-muted)', borderTop: '1px solid var(--border-light)' }}>
          Telegram Web Analog • v2.0
        </div>
      </div>
    </div>
  );
};

/* 2. Settings Modal */
export const SettingsModal: React.FC<{
  settings: UserSettings;
  onUpdate: (patch: Partial<UserSettings>) => void;
  onResetDemo: () => void;
  onClose: () => void;
}> = ({ settings, onUpdate, onResetDemo, onClose }) => {
  const [tab, setTab] = useState<'profile' | 'appearance' | 'privacy'>('appearance');
  const lang = settings.language;

  const themes: { id: ThemeMode; label: string; bg: string }[] = [
    { id: 'dark', label: 'Tungi', bg: '#17212b' },
    { id: 'light', label: 'Kunduzgi', bg: '#ffffff' },
    { id: 'midnight', label: 'Midnight', bg: '#0f0f17' },
    { id: 'forest', label: 'Forest', bg: '#111b18' },
  ];

  const accents = ['#3390ec', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#ef4444'];

  const wallpapers: { id: WallpaperId; label: string }[] = [
    { id: 'pattern-dark', label: 'Dark Pattern' },
    { id: 'pattern-light', label: 'Classic Green' },
    { id: 'ocean', label: 'Ocean' },
    { id: 'sunset', label: 'Sunset' },
    { id: 'emerald', label: 'Emerald' },
    { id: 'minimal', label: 'Minimal' },
  ];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span>{t(lang, 'settings')}</span>
          <button className="icon-btn" onClick={onClose}><X size={19} /></button>
        </div>

        <div className="folder-tabs" style={{ padding: '0 14px' }}>
          <button className={`folder-tab ${tab === 'profile' ? 'active' : ''}`} onClick={() => setTab('profile')}>
            {t(lang, 'profile')}
          </button>
          <button className={`folder-tab ${tab === 'appearance' ? 'active' : ''}`} onClick={() => setTab('appearance')}>
            {t(lang, 'appearance')}
          </button>
          <button className={`folder-tab ${tab === 'privacy' ? 'active' : ''}`} onClick={() => setTab('privacy')}>
            {t(lang, 'privacy')}
          </button>
        </div>

        <div className="modal-body">
          {tab === 'profile' && (
            <div>
              <div className="form-field">
                <label>Ism</label>
                <input className="form-input" value={settings.name} onChange={(e) => onUpdate({ name: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Username</label>
                <input className="form-input" value={settings.username} onChange={(e) => onUpdate({ username: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Bio</label>
                <textarea className="form-input" rows={2} value={settings.bio} onChange={(e) => onUpdate({ bio: e.target.value })} />
              </div>
              <div className="form-field">
                <label>{t(lang, 'language')}</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(['uz', 'en', 'ru'] as LanguageCode[]).map((l) => (
                    <button
                      key={l}
                      className={settings.language === l ? 'btn-primary' : 'btn-secondary'}
                      onClick={() => onUpdate({ language: l })}
                    >
                      {l === 'uz' ? "O'zbekcha" : l === 'en' ? 'English' : 'Русский'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'appearance' && (
            <div>
              <div className="form-field">
                <label>Mavzu (Theme)</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                  {themes.map((th) => (
                    <button
                      key={th.id}
                      onClick={() => onUpdate({ theme: th.id })}
                      style={{
                        padding: '10px 6px',
                        borderRadius: 10,
                        border: settings.theme === th.id ? '2px solid var(--accent)' : '1px solid var(--border-light)',
                        background: th.bg,
                        color: th.id === 'light' ? '#000' : '#fff',
                        fontSize: 12.5,
                        fontWeight: 600,
                      }}
                    >
                      {th.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-field">
                <label>Asosiy rang (Accent)</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  {accents.map((c) => (
                    <button
                      key={c}
                      onClick={() => onUpdate({ accentColor: c })}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: '50%',
                        background: c,
                        border: settings.accentColor === c ? '3px solid #fff' : 'none',
                        boxShadow: settings.accentColor === c ? '0 0 0 2px var(--accent)' : 'none',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="form-field">
                <label>Chat orqa foni (Wallpaper)</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {wallpapers.map((wp) => (
                    <button
                      key={wp.id}
                      onClick={() => onUpdate({ wallpaper: wp.id })}
                      className={`wallpaper-${wp.id}`}
                      style={{
                        height: 48,
                        borderRadius: 8,
                        border: settings.wallpaper === wp.id ? '2px solid var(--accent)' : '1px solid var(--border-light)',
                        color: '#fff',
                        fontSize: 12,
                        fontWeight: 600,
                        textShadow: '0 1px 3px rgba(0,0,0,0.8)',
                      }}
                    >
                      {wp.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-field">
                <label>Shrift o‘lchami: {settings.fontSize}px</label>
                <input
                  type="range"
                  min={12}
                  max={18}
                  value={settings.fontSize}
                  onChange={(e) => onUpdate({ fontSize: Number(e.target.value) })}
                />
              </div>

              <div className="form-field">
                <label>Xabar burchaklari: {settings.bubbleRadius}px</label>
                <input
                  type="range"
                  min={4}
                  max={22}
                  value={settings.bubbleRadius}
                  onChange={(e) => onUpdate({ bubbleRadius: Number(e.target.value) })}
                />
              </div>
            </div>
          )}

          {tab === 'privacy' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                <span>Ovozli bildirishnomalar</span>
                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={(e) => onUpdate({ soundEnabled: e.target.checked })}
                  style={{ width: 18, height: 18, accentColor: 'var(--accent)' }}
                />
              </label>

              <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                <span>PIN-kod qulfi (Passcode Lock)</span>
                <input
                  type="checkbox"
                  checked={settings.passcodeEnabled}
                  onChange={(e) => onUpdate({ passcodeEnabled: e.target.checked })}
                  style={{ width: 18, height: 18, accentColor: 'var(--accent)' }}
                />
              </label>

              {settings.passcodeEnabled && (
                <div className="form-field">
                  <label>PIN-kod (4 raqam)</label>
                  <input
                    className="form-input"
                    maxLength={6}
                    value={settings.passcode}
                    onChange={(e) => onUpdate({ passcode: e.target.value })}
                  />
                </div>
              )}

              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 14 }}>
                <button className="btn-danger" onClick={onResetDemo} style={{ width: '100%' }}>
                  {t(lang, 'resetDemo')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* 3. Voice / Video Call Modal */
export const CallModal: React.FC<{
  chat: Chat;
  type: 'voice' | 'video';
  soundEnabled: boolean;
  onEnd: (durationSec: number) => void;
}> = ({ chat, type, soundEnabled, onEnd }) => {
  const [connected, setConnected] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(type === 'voice');

  useEffect(() => {
    const stopRing = playRingTone(soundEnabled);
    const connectTimer = setTimeout(() => {
      stopRing();
      setConnected(true);
    }, 2400);

    return () => {
      stopRing();
      clearTimeout(connectTimer);
    };
  }, [soundEnabled]);

  useEffect(() => {
    if (!connected) return;
    const iv = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(iv);
  }, [connected]);

  return (
    <div className="modal-backdrop">
      <div
        className="modal-card"
        style={{
          maxWidth: 360,
          background: 'linear-gradient(160deg, #1b2836 0%, #0e1621 100%)',
          color: '#fff',
          textAlign: 'center',
          padding: '32px 24px',
        }}
      >
        <div className="avatar lg" style={{ background: chat.avatarColor, margin: '0 auto 16px', width: 88, height: 88, fontSize: 28 }}>
          {chat.initials}
        </div>
        <h3 style={{ fontSize: 20, marginBottom: 6 }}>{chat.title}</h3>
        <p style={{ fontSize: 13.5, color: connected ? '#4dcd5e' : '#8e9ba8', marginBottom: 28 }}>
          {connected ? formatDuration(seconds) : 'Chaqirilmoqda...'}
        </p>

        {!camOff && (
          <div
            style={{
              height: 140,
              borderRadius: 12,
              background: 'rgba(255,255,255,0.06)',
              marginBottom: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 13,
              color: '#8e9ba8',
            }}
          >
            📹 Video oqim faol
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: 18 }}>
          <button
            onClick={() => setMuted((m) => !m)}
            style={{
              width: 50,
              height: 50,
              borderRadius: '50%',
              background: muted ? '#fff' : 'rgba(255,255,255,0.12)',
              color: muted ? '#000' : '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {muted ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
          <button
            onClick={() => setCamOff((c) => !c)}
            style={{
              width: 50,
              height: 50,
              borderRadius: '50%',
              background: !camOff ? '#fff' : 'rgba(255,255,255,0.12)',
              color: !camOff ? '#000' : '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {camOff ? <VideoOff size={20} /> : <Video size={20} />}
          </button>
          <button
            style={{
              width: 50,
              height: 50,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.12)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Volume2 size={20} />
          </button>
          <button
            onClick={() => onEnd(seconds)}
            style={{
              width: 50,
              height: 50,
              borderRadius: '50%',
              background: '#e53935',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PhoneOff size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

/* 4. Story Viewer Modal */
export const StoryViewerModal: React.FC<{
  story: Story;
  onClose: () => void;
  onReplyStory: (userId: string, text: string) => void;
}> = ({ story, onClose, onReplyStory }) => {
  const [idx, setIdx] = useState(0);
  const [liked, setLiked] = useState(false);
  const [replyText, setReplyText] = useState('');
  const item = story.items[idx] || story.items[0];

  useEffect(() => {
    const timer = setTimeout(() => {
      if (idx < story.items.length - 1) setIdx(idx + 1);
      else onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [idx, story.items.length, onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: 380, height: '80vh', background: item.bgGradient, color: '#fff', position: 'relative' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Progress bars */}
        <div style={{ display: 'flex', gap: 4, padding: '10px 12px 0' }}>
          {story.items.map((it, i) => (
            <div key={it.id} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= idx ? '#fff' : 'rgba(255,255,255,0.35)' }} />
          ))}
        </div>

        {/* Top User */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="avatar sm" style={{ background: story.avatarColor }}>{story.initials}</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{story.userName}</div>
              <div style={{ fontSize: 11.5, opacity: 0.8 }}>{formatTime(item.timestamp)}</div>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} style={{ color: '#fff' }}><X size={20} /></button>
        </div>

        {/* Center Content */}
        <div
          style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 28, textAlign: 'center', cursor: 'pointer' }}
          onClick={() => {
            if (idx < story.items.length - 1) setIdx(idx + 1);
            else onClose();
          }}
        >
          {item.emoji && <div style={{ fontSize: 64, marginBottom: 16 }}>{item.emoji}</div>}
          <div style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.4 }}>{item.text}</div>
        </div>

        {/* Bottom Reply */}
        <div style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,0,0,0.25)' }}>
          <input
            type="text"
            placeholder="Hikoyaga javob yozish..."
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && replyText.trim()) {
                onReplyStory(story.userId, replyText.trim());
                onClose();
              }
            }}
            style={{
              flex: 1,
              background: 'rgba(255,255,255,0.18)',
              borderRadius: 20,
              padding: '8px 14px',
              color: '#fff',
              fontSize: 13.5,
            }}
          />
          <button onClick={() => setLiked((l) => !l)} style={{ padding: 6 }}>
            <Heart size={22} fill={liked ? '#ff4757' : 'none'} color={liked ? '#ff4757' : '#fff'} />
          </button>
          {replyText.trim() && (
            <button
              onClick={() => {
                onReplyStory(story.userId, replyText.trim());
                onClose();
              }}
              style={{ padding: 6 }}
            >
              <Send size={20} color="#fff" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* 5. Poll Creator Modal */
export const PollModal: React.FC<{
  onCreate: (poll: PollData) => void;
  onClose: () => void;
}> = ({ onCreate, onClose }) => {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [multipleChoice, setMultipleChoice] = useState(false);

  const handleSubmit = () => {
    const validOpts = options.map((o) => o.trim()).filter(Boolean);
    if (!question.trim() || validOpts.length < 2) return;
    onCreate({
      question: question.trim(),
      multipleChoice,
      isAnonymous: true,
      totalVotes: 0,
      options: validOpts.map((text, idx) => ({ id: `opt-${Date.now()}-${idx}`, text, votes: 0 })),
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span>Yangi so‘rovnoma</span>
          <button className="icon-btn" onClick={onClose}><X size={19} /></button>
        </div>
        <div className="modal-body">
          <div className="form-field">
            <label>Savol</label>
            <input className="form-input" placeholder="Savolingizni yozing..." value={question} onChange={(e) => setQuestion(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Variantlar</label>
            {options.map((opt, idx) => (
              <input
                key={idx}
                className="form-input"
                style={{ marginBottom: 6 }}
                placeholder={`${idx + 1}-variant`}
                value={opt}
                onChange={(e) => {
                  const next = [...options];
                  next[idx] = e.target.value;
                  setOptions(next);
                }}
              />
            ))}
            {options.length < 6 && (
              <button className="btn-secondary" onClick={() => setOptions([...options, ''])} style={{ display: 'flex', alignItems: 'center', gap: 6, width: 'fit-content' }}>
                <Plus size={15} /> Variant qo‘shish
              </button>
            )}
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13.5 }}>
            <input type="checkbox" checked={multipleChoice} onChange={(e) => setMultipleChoice(e.target.checked)} />
            <span>Bir nechta javob tanlash</span>
          </label>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Bekor qilish</button>
          <button className="btn-primary" onClick={handleSubmit}>Yaratish</button>
        </div>
      </div>
    </div>
  );
};

/* 6. New Group / Channel Modal */
export const NewChatModal: React.FC<{
  mode: 'group' | 'channel';
  contacts: Chat[];
  onCreate: (title: string, bio: string, mode: 'group' | 'channel') => void;
  onClose: () => void;
}> = ({ mode, contacts, onCreate, onClose }) => {
  const [title, setTitle] = useState('');
  const [bio, setBio] = useState('');
  const [selected, setSelected] = useState<string[]>([]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span>{mode === 'group' ? 'Yangi guruh' : 'Yangi kanal'}</span>
          <button className="icon-btn" onClick={onClose}><X size={19} /></button>
        </div>
        <div className="modal-body">
          <div className="form-field">
            <label>Nomi</label>
            <input className="form-input" placeholder={mode === 'group' ? 'Guruh nomi...' : 'Kanal nomi...'} value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Tavsif (ixtiyoriy)</label>
            <input className="form-input" placeholder="Qisqacha ma'lumot..." value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>
          {mode === 'group' && (
            <div className="form-field">
              <label>A’zolarni tanlash</label>
              <div style={{ maxHeight: 180, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {contacts.map((c) => {
                  const active = selected.includes(c.id);
                  return (
                    <div
                      key={c.id}
                      onClick={() => setSelected((s) => (active ? s.filter((id) => id !== c.id) : [...s, c.id]))}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '6px 10px',
                        borderRadius: 8,
                        background: active ? 'var(--accent-alpha)' : 'var(--bg-hover)',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar sm" style={{ background: c.avatarColor }}>{c.initials}</div>
                        <span>{c.title}</span>
                      </div>
                      {active && <Check size={16} color="var(--accent)" />}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Bekor qilish</button>
          <button
            className="btn-primary"
            disabled={!title.trim()}
            onClick={() => {
              onCreate(title.trim(), bio.trim(), mode);
              onClose();
            }}
          >
            Yaratish
          </button>
        </div>
      </div>
    </div>
  );
};

/* 7. Forward Modal */
export const ForwardModal: React.FC<{
  chats: Chat[];
  onSelectChat: (targetChatId: string) => void;
  onClose: () => void;
}> = ({ chats, onSelectChat, onClose }) => {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span>Xabarni uzatish...</span>
          <button className="icon-btn" onClick={onClose}><X size={19} /></button>
        </div>
        <div className="modal-body" style={{ padding: 8 }}>
          {chats
            .filter((c) => c.type !== 'channel')
            .map((c) => (
              <div
                key={c.id}
                className="chat-item"
                onClick={() => {
                  onSelectChat(c.id);
                  onClose();
                }}
              >
                <div className="avatar sm" style={{ background: c.avatarColor }}>{c.initials}</div>
                <span style={{ fontWeight: 500 }}>{c.title}</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

/* 8. Calls History Modal */
export const CallsHistoryModal: React.FC<{
  calls: CallRecord[];
  onCallChat: (chatId: string, type: 'voice' | 'video') => void;
  onClose: () => void;
}> = ({ calls, onCallChat, onClose }) => (
  <div className="modal-backdrop" onClick={onClose}>
    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
      <div className="modal-header">
        <span>Qo‘ng‘iroqlar tarixi</span>
        <button className="icon-btn" onClick={onClose}><X size={19} /></button>
      </div>
      <div className="modal-body" style={{ padding: 8 }}>
        {calls.map((c) => (
          <div key={c.id} className="chat-item" onClick={() => { onCallChat(c.chatId, c.type); onClose(); }}>
            <div className="avatar sm" style={{ background: c.avatarColor }}>{c.initials}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 14, color: c.direction === 'missed' ? 'var(--red)' : 'inherit' }}>
                {c.name}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 5 }}>
                {c.direction === 'incoming' && <PhoneIncoming size={12} color="var(--green)" />}
                {c.direction === 'outgoing' && <PhoneOutgoing size={12} color="var(--accent)" />}
                {c.direction === 'missed' && <PhoneMissed size={12} color="var(--red)" />}
                <span>{c.duration || 'Javobsiz'} • {formatTime(c.timestamp)}</span>
              </div>
            </div>
            <Phone size={17} color="var(--accent)" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

/* 9. Contacts Modal */
export const ContactsModal: React.FC<{
  contacts: Chat[];
  onSelectChat: (chatId: string) => void;
  onClose: () => void;
}> = ({ contacts, onSelectChat, onClose }) => (
  <div className="modal-backdrop" onClick={onClose}>
    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
      <div className="modal-header">
        <span>Kontaktlar</span>
        <button className="icon-btn" onClick={onClose}><X size={19} /></button>
      </div>
      <div className="modal-body" style={{ padding: 8 }}>
        {contacts.map((c) => (
          <div
            key={c.id}
            className="chat-item"
            onClick={() => {
              onSelectChat(c.id);
              onClose();
            }}
          >
            <div className="avatar sm" style={{ background: c.avatarColor }}>
              {c.initials}
              {c.online && <span className="online-dot" style={{ width: 10, height: 10 }} />}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{c.title}</div>
              <div style={{ fontSize: 12, color: c.online ? 'var(--accent)' : 'var(--text-secondary)' }}>
                {c.online ? 'onlayn' : c.lastSeen || 'yaqinda tarmoqda edi'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

/* 10. Lightbox */
export const LightboxModal: React.FC<{
  image: { url: string; caption?: string };
  onClose: () => void;
}> = ({ image, onClose }) => (
  <div className="modal-backdrop" onClick={onClose} style={{ background: 'rgba(0,0,0,0.9)' }}>
    <button
      className="icon-btn"
      onClick={onClose}
      style={{ position: 'fixed', top: 18, right: 20, color: '#fff', background: 'rgba(255,255,255,0.12)' }}
    >
      <X size={22} />
    </button>
    <div style={{ textAlign: 'center', maxWidth: '90vw', maxHeight: '88vh' }} onClick={(e) => e.stopPropagation()}>
      <img src={image.url} alt="" style={{ maxWidth: '90vw', maxHeight: '80vh', borderRadius: 10, objectFit: 'contain' }} />
      {image.caption && <div style={{ color: '#fff', marginTop: 12, fontSize: 14 }}>{image.caption}</div>}
    </div>
  </div>
);

/* 11. Lock Screen */
export const LockScreen: React.FC<{
  expectedCode: string;
  onUnlock: () => void;
}> = ({ expectedCode, onUnlock }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  const check = (val: string) => {
    setCode(val);
    setError(false);
    if (val === expectedCode) {
      onUnlock();
    } else if (val.length >= expectedCode.length) {
      setError(true);
      setTimeout(() => setCode(''), 400);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'var(--bg-secondary)',
        zIndex: 999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
      }}
    >
      <div
        style={{
          width: 68,
          height: 68,
          borderRadius: '50%',
          background: 'var(--accent-alpha)',
          color: 'var(--accent)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Lock size={32} />
      </div>
      <h2 style={{ fontSize: 20 }}>Telegram qulflangan</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>PIN-kodni kiriting (standart: {expectedCode})</p>
      <input
        type="password"
        autoFocus
        className="form-input"
        style={{
          width: 200,
          textAlign: 'center',
          fontSize: 20,
          letterSpacing: 6,
          borderColor: error ? 'var(--red)' : undefined,
        }}
        value={code}
        onChange={(e) => check(e.target.value)}
      />
    </div>
  );
};
