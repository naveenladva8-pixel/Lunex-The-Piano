import { useRef, useState, useCallback } from 'react';
import { getSocket } from '../services/socket';

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

export function useWebRTC(callId: string) {
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const init = useCallback(async (isVideo: boolean) => {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: isVideo ? { width: 1280, height: 720 } : false,
    });
    localStreamRef.current = stream;

    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    peerRef.current = pc;

    stream.getTracks().forEach((t) => pc.addTrack(t, stream));

    pc.onicecandidate = ({ candidate }) => {
      if (candidate) {
        getSocket().emit('webrtc:ice-candidate', { candidate, callId });
      }
    };

    pc.onconnectionstatechange = () => {
      setIsConnected(pc.connectionState === 'connected');
    };

    const socket = getSocket();

    socket.on('webrtc:ice-candidate', async ({ candidate }: any) => {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    });

    return stream;
  }, [callId]);

  const createOffer = useCallback(async () => {
    if (!peerRef.current) return;
    const offer = await peerRef.current.createOffer();
    await peerRef.current.setLocalDescription(offer);
    getSocket().emit('webrtc:offer', { offer, callId });
  }, [callId]);

  const handleOffer = useCallback(async (offer: RTCSessionDescriptionInit) => {
    if (!peerRef.current) return;
    await peerRef.current.setRemoteDescription(offer);
    const answer = await peerRef.current.createAnswer();
    await peerRef.current.setLocalDescription(answer);
    getSocket().emit('webrtc:answer', { answer, callId });
  }, [callId]);

  const handleAnswer = useCallback(async (answer: RTCSessionDescriptionInit) => {
    await peerRef.current?.setRemoteDescription(answer);
  }, []);

  const cleanup = useCallback(() => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    peerRef.current?.close();
    peerRef.current = null;
    setIsConnected(false);
  }, []);

  const toggleAudio = useCallback((enabled: boolean) => {
    localStreamRef.current?.getAudioTracks().forEach((t) => { t.enabled = enabled; });
  }, []);

  const toggleVideo = useCallback((enabled: boolean) => {
    localStreamRef.current?.getVideoTracks().forEach((t) => { t.enabled = enabled; });
  }, []);

  return {
    localStream: localStreamRef,
    remoteStream: remoteStreamRef,
    isConnected,
    init,
    createOffer,
    handleOffer,
    handleAnswer,
    cleanup,
    toggleAudio,
    toggleVideo,
  };
}
