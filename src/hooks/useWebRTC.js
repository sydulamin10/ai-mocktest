import { useCallback, useState } from 'react';

const STUN_SERVERS = [{ urls: ['stun:stun.l.google.com:19302'] }];

export default function useWebRTC() {
  const [localStream, setLocalStream] = useState(null);
  const [peerConnection, setPeerConnection] = useState(null);

  const connectPeer = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    setLocalStream(stream);

    const pc = new RTCPeerConnection({ iceServers: STUN_SERVERS });
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        console.log('ICE candidate', event.candidate);
      }
    };
    setPeerConnection(pc);
  }, []);

  return { connectPeer, localStream, peerConnection };
}
