import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHistory, useLocation } from 'react-router-dom';
import { Mic, MicOff, Camera, CameraOff, Volume2, VolumeX, PhoneOff, Phone } from 'lucide-react';
import { useAuthStore } from '../../store/auth.store';
import { usePairStore } from '../../store/pair.store';
import { getSocket } from '../../services/socket';
import Avatar from '../../components/ui/Avatar';
import api from '../../services/api';

interface LocationState {
  type: 'VOICE' | 'VIDEO';
  callId?: string;
  isIncoming?: boolean;
  caller?: any;
}

export default function CallPage() {
  const history  = useHistory();
  const location = useLocation<LocationState>();
  const { user } = useAuthStore();
  const { pair } = usePairStore();
  const { type, callId: incomingCallId, isIncoming, caller } = location.state ?? {};

  const [callStatus, setCallStatus] = useState<'ringing' | 'connecting' | 'ongoing' | 'ended'>('ringing');
  const [isMuted,     setIsMuted]     = useState(false);
  const [isSpeaker,   setIsSpeaker]   = useState(true);
  const [isCameraOn,  setIsCameraOn]  = useState(type === 'VIDEO');
  const [callDuration, setCallDuration] = useState(0);
  const [activeCallId, setActiveCallId] = useState(incomingCallId ?? '');

  const localVideoRef  = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerRef        = useRef<RTCPeerConnection | null>(null);
  const streamRef      = useRef<MediaStream | null>(null);
  const durationTimer  = useRef<NodeJS.Timeout | undefined>(undefined);

  const partner = pair
    ? pair.requesterId === user?.id ? pair.owner : pair.requester
    : caller;

  useEffect(() => {
    if (isIncoming) { setupWebRTC(); } else { initiateCall(); }
    return () => cleanup();
  }, []);

  useEffect(() => {
    if (callStatus === 'ongoing') {
      durationTimer.current = setInterval(() => setCallDuration((d) => d + 1), 1000);
    }
    return () => clearInterval(durationTimer.current);
  }, [callStatus]);

  const initiateCall = async () => {
    try {
      const { data } = await api.post('/calls/initiate', { type });
      const callId = data.data.id;
      setActiveCallId(callId);
      await setupWebRTC();

      const socket = getSocket();
      socket.on('call:accepted', async ({ callId: cid }: { callId: string }) => {
        if (cid === callId) { setCallStatus('connecting'); await createOffer(callId); }
      });
      socket.on('call:declined', ({ callId: cid }: { callId: string }) => {
        if (cid === callId) endCall('declined');
      });
    } catch { endCall('error'); }
  };

  const setupWebRTC = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: type === 'VIDEO' ? { width: 1280, height: 720 } : false,
      });
      streamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;

      const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
      stream.getTracks().forEach((t) => pc.addTrack(t, stream));

      pc.ontrack = (e) => {
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = e.streams[0];
        setCallStatus('ongoing');
      };
      pc.onicecandidate = (e) => {
        if (e.candidate) getSocket().emit('webrtc:ice-candidate', { candidate: e.candidate, callId: activeCallId });
      };
      peerRef.current = pc;

      const socket = getSocket();
      socket.on('webrtc:offer', async ({ offer, callId: cid }: any) => {
        if (!peerRef.current) return;
        await peerRef.current.setRemoteDescription(offer);
        const answer = await peerRef.current.createAnswer();
        await peerRef.current.setLocalDescription(answer);
        socket.emit('webrtc:answer', { answer, callId: cid });
        setCallStatus('ongoing');
      });
      socket.on('webrtc:answer', async ({ answer }: any) => {
        await peerRef.current?.setRemoteDescription(answer);
        setCallStatus('ongoing');
      });
      socket.on('webrtc:ice-candidate', async ({ candidate }: any) => {
        await peerRef.current?.addIceCandidate(candidate);
      });
      socket.on('call:ended', () => endCall('remote'));
    } catch { endCall('error'); }
  };

  const createOffer = async (callId: string) => {
    if (!peerRef.current) return;
    const offer = await peerRef.current.createOffer();
    await peerRef.current.setLocalDescription(offer);
    getSocket().emit('webrtc:offer', { offer, callId });
  };

  const toggleMute = () => {
    streamRef.current?.getAudioTracks().forEach((t) => (t.enabled = isMuted));
    setIsMuted(!isMuted);
  };
  const toggleCamera = () => {
    streamRef.current?.getVideoTracks().forEach((t) => (t.enabled = !isCameraOn));
    setIsCameraOn(!isCameraOn);
  };

  const endCall = async (reason?: string) => {
    setCallStatus('ended');
    cleanup();
    if (activeCallId) {
      const status = reason === 'declined' ? 'DECLINED' : reason === 'missed' ? 'MISSED' : 'ENDED';
      try { await api.put(`/calls/${activeCallId}/status`, { status }); } catch {}
      getSocket().emit('call:end', { callId: activeCallId });
    }
    setTimeout(() => history.goBack(), 1500);
  };

  const acceptCall = async () => {
    if (!activeCallId) return;
    getSocket().emit('call:accept', { callId: activeCallId });
    await api.put(`/calls/${activeCallId}/status`, { status: 'ONGOING' });
    setCallStatus('connecting');
    await createOffer(activeCallId);
  };

  const cleanup = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    peerRef.current?.close();
    peerRef.current = null;
    clearInterval(durationTimer.current);
    const socket = getSocket();
    ['webrtc:offer','webrtc:answer','webrtc:ice-candidate','call:accepted','call:declined','call:ended'].forEach((e) => socket.off(e));
  };

  const fmt = (s: number) => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;

  return (
    <div className="fixed inset-0 flex flex-col" style={{ background: 'var(--bg-0)' }}>
      {/* Remote video / Voice background */}
      {type === 'VIDEO' ? (
        <video ref={remoteVideoRef} autoPlay playsInline className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 30%, rgba(160,160,180,0.07) 0%, var(--bg-0) 65%)' }} />
      )}

      {/* Local PiP */}
      {type === 'VIDEO' && (
        <div className="absolute top-[calc(env(safe-area-inset-top)+80px)] right-4 w-28 h-44 rounded-2xl overflow-hidden z-20"
          style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.6)', border: '1.5px solid rgba(255,255,255,0.12)' }}>
          <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
        </div>
      )}

      {/* Dark overlay for readability */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(to bottom, rgba(9,9,9,0.55) 0%, transparent 40%, transparent 60%, rgba(9,9,9,0.75) 100%)' }} />

      {/* Content */}
      <div className="relative z-10 flex flex-col flex-1 items-center" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 80px)' }}>
        {/* Avatar */}
        <motion.div
          animate={callStatus === 'ringing' ? { scale: [1, 1.04, 1] } : {}}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <div className="relative">
            {callStatus === 'ringing' && (
              <>
                <motion.div className="absolute -inset-4 rounded-full" style={{ background: 'rgba(192,192,192,0.05)', border: '1px solid rgba(192,192,192,0.08)' }}
                  animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0, 0.5] }} transition={{ duration: 2, repeat: Infinity }} />
                <motion.div className="absolute -inset-8 rounded-full" style={{ background: 'rgba(192,192,192,0.03)', border: '1px solid rgba(192,192,192,0.05)' }}
                  animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0, 0.4] }} transition={{ duration: 2, repeat: Infinity, delay: 0.4 }} />
              </>
            )}
            <Avatar src={partner?.avatarUrl} name={partner?.displayName} size="2xl" />
          </div>
        </motion.div>

        <div className="mt-6 text-center">
          <h2 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>{partner?.displayName}</h2>
          <AnimatePresence mode="wait">
            <motion.p key={callStatus} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="text-sm mt-1.5" style={{ color: 'var(--text-muted)' }}>
              {callStatus === 'ringing'    && (isIncoming ? 'Incoming call…'  : 'Ringing…')}
              {callStatus === 'connecting' && 'Connecting…'}
              {callStatus === 'ongoing'    && fmt(callDuration)}
              {callStatus === 'ended'      && 'Call ended'}
            </motion.p>
          </AnimatePresence>
          {type === 'VIDEO' && callStatus === 'ongoing' && (
            <p className="text-xs mt-1" style={{ color: 'rgba(192,192,192,0.4)' }}>HD Video</p>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="relative z-10 w-full pb-[calc(env(safe-area-inset-bottom)+40px)] px-8">
        <AnimatePresence mode="wait">
          {callStatus === 'ringing' && isIncoming ? (
            <motion.div key="incoming" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center justify-center gap-20">
              {/* Decline */}
              <div className="flex flex-col items-center gap-3">
                <motion.button whileTap={{ scale: 0.9 }} onClick={() => endCall('declined')}
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ background: 'rgba(255,69,58,0.2)', border: '1.5px solid rgba(255,69,58,0.4)', boxShadow: '0 8px 24px rgba(255,69,58,0.2)' }}>
                  <PhoneOff size={26} style={{ color: 'rgba(255,100,90,0.9)' }} />
                </motion.button>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Decline</span>
              </div>
              {/* Accept */}
              <div className="flex flex-col items-center gap-3">
                <motion.button whileTap={{ scale: 0.9 }} onClick={acceptCall}
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ background: 'rgba(52,199,89,0.2)', border: '1.5px solid rgba(52,199,89,0.4)', boxShadow: '0 8px 24px rgba(52,199,89,0.2)' }}
                  animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 1.2 }}>
                  <Phone size={26} style={{ color: 'rgba(52,199,89,0.9)' }} />
                </motion.button>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Accept</span>
              </div>
            </motion.div>
          ) : (
            <motion.div key="controls" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {/* Control row */}
              <div className="flex items-center justify-center gap-5 mb-6">
                <CtrlBtn icon={isMuted ? <MicOff /> : <Mic />} label={isMuted ? 'Unmute' : 'Mute'} onClick={toggleMute} active={isMuted} />
                {type === 'VIDEO' && (
                  <CtrlBtn icon={isCameraOn ? <Camera /> : <CameraOff />} label={isCameraOn ? 'Camera' : 'Off'} onClick={toggleCamera} active={!isCameraOn} />
                )}
                <CtrlBtn icon={isSpeaker ? <Volume2 /> : <VolumeX />} label="Speaker" onClick={() => setIsSpeaker(!isSpeaker)} active={!isSpeaker} />
              </div>
              {/* End call */}
              <div className="flex justify-center">
                <div className="flex flex-col items-center gap-3">
                  <motion.button whileTap={{ scale: 0.88 }} onClick={() => endCall()}
                    className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(255,69,58,0.18)', border: '1.5px solid rgba(255,69,58,0.35)', boxShadow: '0 8px 28px rgba(255,69,58,0.2)' }}>
                    <PhoneOff size={24} style={{ color: 'rgba(255,100,90,0.9)' }} />
                  </motion.button>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>End Call</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function CtrlBtn({ icon, label, onClick, active }: { icon: React.ReactNode; label: string; onClick: () => void; active?: boolean }) {
  return (
    <motion.button whileTap={{ scale: 0.88 }} onClick={onClick} className="flex flex-col items-center gap-2">
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center transition-all"
        style={{
          background:    active ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.07)',
          border:        `1.5px solid ${active ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)'}`,
          backdropFilter: 'blur(12px)',
          color:         active ? 'var(--text-primary)' : 'var(--text-muted)',
        }}
      >
        <span style={{ display: 'contents' }}>{icon}</span>
      </div>
      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
    </motion.button>
  );
}
