import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHistory } from 'react-router-dom';
import { ChevronLeft, Phone, Video, Pin, Plus, SmilePlus, Camera, ArrowUp, CornerUpLeft, X, Paperclip } from 'lucide-react';
import Avatar from '../../components/ui/Avatar';
import BottomSheet from '../../components/ui/BottomSheet';
import { MessageSkeleton } from '../../components/ui/LoadingSkeleton';
import { useAuthStore } from '../../store/auth.store';
import { usePairStore } from '../../store/pair.store';
import { useChatStore } from '../../store/chat.store';
import { getSocket } from '../../services/socket';
import api from '../../services/api';
import { Message } from '../../types';
import { formatDistanceToNow, format } from 'date-fns';

const TYPING_TIMEOUT = 2000;

export default function ChatPage() {
  const history = useHistory();
  const { user } = useAuthStore();
  const { pair } = usePairStore();
  const {
    messages, partnerIsTyping, hasMore, nextCursor, isLoading,
    setMessages, prependMessages, addMessage, updateMessage, removeMessage,
    setPartnerTyping, setHasMore, setNextCursor, setLoading,
  } = useChatStore();

  const [input,          setInput]          = useState('');
  const [replyTo,        setReplyTo]        = useState<Message | null>(null);
  const [showMedia,      setShowMedia]      = useState(false);
  const [pinnedMessages, setPinnedMessages] = useState<Message[]>([]);
  const [showPinned,     setShowPinned]     = useState(false);
  const [isUploading,    setIsUploading]    = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const bottomRef   = useRef<HTMLDivElement>(null);
  const inputRef    = useRef<HTMLInputElement>(null);
  const typingTimer = useRef<NodeJS.Timeout | undefined>(undefined);
  const scrollRef   = useRef<HTMLDivElement>(null);
  const fileInputRef   = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const partner = pair
    ? pair.requesterId === user?.id ? pair.owner : pair.requester
    : null;

  useEffect(() => {
    if (!pair?.id) return;
    loadMessages();
    loadPinnedMessages();

    const socket = getSocket();
    socket.on('message:new', (msg: Message) => {
      addMessage(msg);
      scrollToBottom();
      socket.emit('message:read');
    });
    socket.on('message:edited',  (msg: Message)                  => updateMessage(msg.id, msg));
    socket.on('message:deleted', ({ messageId }: { messageId: string }) => removeMessage(messageId));
    socket.on('typing:start',    ({ userId }: { userId: string }) => { if (userId !== user?.id) setPartnerTyping(true);  });
    socket.on('typing:stop',     ({ userId }: { userId: string }) => { if (userId !== user?.id) setPartnerTyping(false); });
    socket.emit('message:read');

    return () => {
      socket.off('message:new');
      socket.off('message:edited');
      socket.off('message:deleted');
      socket.off('typing:start');
      socket.off('typing:stop');
    };
  }, [pair?.id]);

  useEffect(() => { scrollToBottom(); }, [messages.length]);

  const loadMessages = async (cursor?: string) => {
    if (!pair?.id || isLoading) return;
    setLoading(true);
    try {
      const { data } = await api.get('/messages', { params: { cursor, limit: 50 } });
      const { messages: msgs, nextCursor: nc, hasMore: hm } = data.data;
      if (cursor) { prependMessages(msgs); } else { setMessages(msgs); setTimeout(scrollToBottom, 100); }
      setNextCursor(nc); setHasMore(hm);
    } finally { setLoading(false); }
  };

  const loadPinnedMessages = async () => {
    try { const { data } = await api.get('/messages/pinned'); setPinnedMessages(data.data ?? []); } catch {}
  };

  const scrollToBottom = () => bottomRef.current?.scrollIntoView({ behavior: 'smooth' });

  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    if (scrollRef.current.scrollTop < 100 && hasMore && !isLoading) loadMessages(nextCursor ?? undefined);
  }, [hasMore, isLoading, nextCursor]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    const socket = getSocket();
    socket.emit('typing:start');
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket.emit('typing:stop'), TYPING_TIMEOUT);
  };

  const sendMessage = () => {
    const text = input.trim();
    if (!text || !pair?.id) return;
    const socket = getSocket();
    socket.emit('message:send', { content: text, type: 'TEXT', replyToId: replyTo?.id });
    setInput(''); setReplyTo(null);
    clearTimeout(typingTimer.current);
    socket.emit('typing:stop');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const handleFileUpload = async (file: File) => {
    if (!file || !pair?.id) return;
    setIsUploading(true); setShowMedia(false);
    const fd = new FormData(); fd.append('file', file);
    try {
      const { data } = await api.post('/media/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => setUploadProgress(Math.round((e.loaded * 100) / (e.total ?? 1))),
      });
      const media = data.data;
      const msgType = media.type === 'IMAGE' ? 'IMAGE' : media.type === 'VIDEO' ? 'VIDEO' : media.type === 'AUDIO' ? 'AUDIO' : 'DOCUMENT';
      getSocket().emit('message:send', { type: msgType, mediaId: media.id });
    } finally { setIsUploading(false); setUploadProgress(0); }
  };

  return (
    <div className="flex flex-col h-screen" style={{ background: 'var(--bg-0)' }}>
      {/* Header */}
      <div
        className="flex items-center px-4 gap-3 flex-shrink-0"
        style={{
          paddingTop:    'max(12px, env(safe-area-inset-top))',
          paddingBottom: '12px',
          background:    'rgba(10,11,14,0.88)',
          backdropFilter: 'blur(24px)',
          borderBottom:  '1px solid var(--border)',
          WebkitBackdropFilter: 'blur(24px)',
        }}
      >
        <motion.button whileTap={{ scale: 0.88 }} onClick={() => history.goBack()}
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
          <ChevronLeft size={18} style={{ color: 'var(--text-muted)' }} />
        </motion.button>

        {partner && (
          <>
            <Avatar src={partner.avatarUrl} name={partner.displayName} size="sm" online={partner.isOnline} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-tight truncate" style={{ color: 'var(--text-primary)' }}>{partner.displayName}</p>
              <AnimatePresence mode="wait">
                {partnerIsTyping ? (
                  <motion.p key="typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xs" style={{ color: 'var(--silver)' }}>
                    typing…
                  </motion.p>
                ) : (
                  <motion.p key="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xs" style={{ color: 'var(--text-disabled)' }}>
                    {partner.isOnline ? 'Online' : partner.lastSeen ? `Last seen ${formatDistanceToNow(new Date(partner.lastSeen), { addSuffix: true })}` : ''}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </>
        )}

        <div className="flex items-center gap-1.5">
          {pinnedMessages.length > 0 && (
            <motion.button whileTap={{ scale: 0.88 }} onClick={() => setShowPinned(true)}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
              <Pin size={15} style={{ color: 'var(--text-muted)' }} />
            </motion.button>
          )}
          <motion.button whileTap={{ scale: 0.88 }} onClick={() => history.push('/call', { type: 'VOICE' })}
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
            <Phone size={15} style={{ color: 'var(--text-muted)' }} />
          </motion.button>
          <motion.button whileTap={{ scale: 0.88 }} onClick={() => history.push('/call', { type: 'VIDEO' })}
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
            <Video size={15} style={{ color: 'var(--text-muted)' }} />
          </motion.button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {isLoading && messages.length === 0 && <MessageSkeleton />}

        {hasMore && messages.length > 0 && (
          <div className="flex justify-center py-2">
            <button onClick={() => loadMessages(nextCursor ?? undefined)} className="text-xs px-4 py-1.5 rounded-full"
              style={{ color: 'var(--text-muted)', background: 'var(--glass)', border: '1px solid var(--border)' }}>
              Load earlier
            </button>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} isOwn={msg.senderId === user?.id} onReply={() => setReplyTo(msg)} />
        ))}

        {partnerIsTyping && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-end gap-2">
            <Avatar src={partner?.avatarUrl} name={partner?.displayName} size="xs" />
            <div className="rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1 items-center" style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
              {[0, 1, 2].map((i) => (
                <motion.div key={i} className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--silver)' }}
                  animate={{ y: [0, -4, 0] }} transition={{ delay: i * 0.15, repeat: Infinity, duration: 0.6 }} />
              ))}
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Upload progress */}
      <AnimatePresence>
        {isUploading && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="px-4 py-2">
            <div className="rounded-xl p-3 flex items-center gap-3" style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
              <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg, var(--silver-dim), var(--silver-bright))' }}
                  animate={{ width: `${uploadProgress}%` }} />
              </div>
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>{uploadProgress}%</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reply bar */}
      <AnimatePresence>
        {replyTo && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }} className="px-4 pb-2">
            <div className="rounded-xl px-4 py-2.5 flex items-center justify-between gap-3"
              style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-0.5 h-8 rounded-full flex-shrink-0" style={{ background: 'linear-gradient(to bottom, var(--silver-dim), var(--silver))' }} />
                <div className="min-w-0">
                  <p className="text-xs font-medium" style={{ color: 'var(--silver)' }}>{replyTo.sender.displayName}</p>
                  <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{replyTo.content ?? `[${replyTo.type}]`}</p>
                </div>
              </div>
              <motion.button whileTap={{ scale: 0.88 }} onClick={() => setReplyTo(null)}
                className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(255,255,255,0.06)' }}>
                <X size={13} style={{ color: 'var(--text-muted)' }} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input bar */}
      <div
        className="px-4 py-3 flex items-center gap-2 flex-shrink-0"
        style={{
          paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
          background:    'rgba(10,11,14,0.88)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderTop:     '1px solid var(--border)',
        }}
      >
        <motion.button whileTap={{ scale: 0.88 }} onClick={() => setShowMedia(true)}
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
          <Plus size={17} style={{ color: 'var(--text-muted)' }} />
        </motion.button>

        <div className="flex-1 flex items-center gap-2 rounded-2xl px-4 py-2.5" style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
          <input
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Message…"
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: 'var(--text-primary)' }}
          />
          <motion.button whileTap={{ scale: 0.88 }}>
            <SmilePlus size={18} style={{ color: 'var(--text-disabled)' }} />
          </motion.button>
          <motion.button whileTap={{ scale: 0.88 }} onClick={() => cameraInputRef.current?.click()}>
            <Camera size={18} style={{ color: 'var(--text-disabled)' }} />
          </motion.button>
        </div>

        <motion.button
          whileTap={{ scale: 0.88 }}
          onClick={sendMessage}
          disabled={!input.trim()}
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
          style={{
            background: input.trim() ? 'linear-gradient(135deg,#D4D4D4,#888)' : 'var(--glass)',
            border:     input.trim() ? 'none' : '1px solid var(--border)',
            boxShadow:  input.trim() ? '0 4px 14px rgba(192,192,192,0.2)' : 'none',
          }}
        >
          <ArrowUp size={16} style={{ color: input.trim() ? '#0A0A0A' : 'var(--text-disabled)' }} />
        </motion.button>

        <input ref={fileInputRef} type="file" className="hidden" accept="image/*,video/*,audio/*,.pdf,.zip"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileUpload(f); }} />
        <input ref={cameraInputRef} type="file" className="hidden" accept="image/*" capture="environment"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileUpload(f); e.target.value = ''; }} />
      </div>

      {/* Media sheet */}
      <BottomSheet isOpen={showMedia} onClose={() => setShowMedia(false)} title="Add Media">
        <div className="grid grid-cols-3 gap-3 py-2">
          {[
            { icon: '🖼️', label: 'Photo',    accept: 'image/*' },
            { icon: '🎥', label: 'Video',    accept: 'video/*' },
            { icon: '🎵', label: 'Audio',    accept: 'audio/*' },
            { icon: '📄', label: 'Document', accept: '.pdf,.doc,.docx,.txt,.zip' },
            { icon: '🎙️', label: 'Voice',    accept: 'audio/*' },
            { icon: '🌐', label: 'GIF',      accept: 'image/gif' },
          ].map((item) => (
            <motion.button key={item.label} whileTap={{ scale: 0.94 }}
              onClick={() => { if (fileInputRef.current) { fileInputRef.current.accept = item.accept; fileInputRef.current.click(); } }}
              className="flex flex-col items-center gap-2 p-4 rounded-2xl"
              style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
              <span className="text-2xl">{item.icon}</span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{item.label}</span>
            </motion.button>
          ))}
        </div>
      </BottomSheet>

      {/* Pinned sheet */}
      <BottomSheet isOpen={showPinned} onClose={() => setShowPinned(false)} title={`Pinned (${pinnedMessages.length})`}>
        <div className="space-y-3">
          {pinnedMessages.map((msg) => (
            <div key={msg.id} className="rounded-2xl p-4" style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
              <p className="text-xs font-medium mb-1" style={{ color: 'var(--silver)' }}>{msg.sender.displayName}</p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{msg.content}</p>
              <p className="text-xs mt-2" style={{ color: 'var(--text-disabled)' }}>{format(new Date(msg.createdAt), 'MMM d, h:mm a')}</p>
            </div>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}

const MessageBubble: React.FC<{ message: Message; isOwn: boolean; onReply: () => void }> = ({ message, isOwn, onReply }) => {
  const [showActions, setShowActions] = useState(false);

  if (message.isDeleted) {
    return (
      <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} px-2`}>
        <span className="text-xs italic px-3 py-1" style={{ color: 'var(--text-disabled)' }}>Message deleted</span>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`flex items-end gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'} px-2`}
    >
      {!isOwn && (
        <Avatar src={message.sender.avatarUrl} name={message.sender.displayName} size="xs" />
      )}

      <div className="max-w-[78%] relative" onClick={() => setShowActions(false)}>
        {/* Reply preview */}
        {message.replyTo && (
          <div className={`mb-1 px-3 py-1.5 rounded-xl text-xs ${isOwn ? 'ml-auto' : 'mr-auto'}`}
            style={{ background: 'rgba(192,192,192,0.06)', borderLeft: '2px solid var(--silver-dim)' }}>
            <p className="font-medium" style={{ color: 'var(--silver)' }}>{message.replyTo.sender.displayName}</p>
            <p className="truncate" style={{ color: 'var(--text-muted)' }}>{message.replyTo.content}</p>
          </div>
        )}

        {/* Bubble */}
        <div
          className={`rounded-3xl px-4 py-2.5 ${isOwn ? 'rounded-br-sm' : 'rounded-bl-sm'}`}
          style={isOwn ? {
            background:    'linear-gradient(135deg, rgba(212,212,212,0.18) 0%, rgba(140,140,140,0.14) 100%)',
            border:        '1px solid rgba(255,255,255,0.1)',
            backdropFilter: 'blur(12px)',
          } : {
            background:    'var(--glass)',
            border:        '1px solid var(--border)',
            backdropFilter: 'blur(12px)',
          }}
        >
          {message.media && (
            <div className="mb-2 -mx-2 -mt-1">
              {message.media.type === 'IMAGE' ? (
                <img src={message.media.url} alt="media" className="rounded-2xl max-w-full max-h-60 object-cover" />
              ) : message.media.type === 'VIDEO' ? (
                <video src={message.media.url} controls className="rounded-2xl max-w-full max-h-60" />
              ) : (
                <div className="rounded-2xl px-3 py-2.5 flex items-center gap-2" style={{ background: 'var(--glass)' }}>
                  <Paperclip size={14} style={{ color: 'var(--silver)' }} />
                  <span className="text-sm truncate" style={{ color: 'var(--text-secondary)' }}>{message.media.originalName}</span>
                </div>
              )}
            </div>
          )}

          {message.content && (
            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words" style={{ color: 'var(--text-primary)' }}>
              {message.content}
            </p>
          )}

          <div className={`flex items-center gap-1.5 mt-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
            <span className="text-[10px]" style={{ color: 'var(--text-disabled)' }}>{format(new Date(message.createdAt), 'h:mm a')}</span>
            {message.isEdited && <span className="text-[10px]" style={{ color: 'var(--text-disabled)' }}>edited</span>}
            {isOwn && (
              <span className="text-[10px]" style={{ color: message.readAt ? 'var(--silver)' : 'var(--text-disabled)' }}>
                {message.readAt ? '✓✓' : message.deliveredAt ? '✓✓' : '✓'}
              </span>
            )}
          </div>
        </div>

        {/* Reactions */}
        {message.reactions.length > 0 && (
          <div className={`flex gap-0.5 mt-1 flex-wrap ${isOwn ? 'justify-end' : 'justify-start'}`}>
            {Object.entries(
              message.reactions.reduce((acc: Record<string, number>, r) => { acc[r.emoji] = (acc[r.emoji] ?? 0) + 1; return acc; }, {})
            ).map(([emoji, count]) => (
              <span key={emoji} className="rounded-full px-2 py-0.5 text-xs flex items-center gap-0.5"
                style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
                {emoji} {count > 1 && <span style={{ color: 'var(--text-muted)' }}>{count}</span>}
              </span>
            ))}
          </div>
        )}

        {/* Quick reaction bar */}
        <AnimatePresence>
          {showActions && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 4 }}
              animate={{ scale: 1,   opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className={`absolute ${isOwn ? 'right-0' : 'left-0'} -top-11 flex gap-1 z-10`}
            >
              <div className="flex gap-1 px-2 py-1.5 rounded-2xl" style={{ background: 'rgba(22,23,28,0.95)', border: '1px solid var(--border)', backdropFilter: 'blur(20px)' }}>
                {['❤️', '😂', '😮', '😢', '🔥'].map((emoji) => (
                  <motion.button key={emoji} whileTap={{ scale: 0.85 }}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-base hover:bg-white/08"
                    onClick={() => { getSocket().emit('message:react', { messageId: message.id, emoji }); setShowActions(false); }}>
                    {emoji}
                  </motion.button>
                ))}
                <div className="w-px mx-0.5" style={{ background: 'var(--border)' }} />
                <motion.button whileTap={{ scale: 0.85 }}
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ color: 'var(--text-muted)' }}
                  onClick={() => { onReply(); setShowActions(false); }}>
                  <CornerUpLeft size={13} />
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
