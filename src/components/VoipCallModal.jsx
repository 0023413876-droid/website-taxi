import React, { useState, useEffect } from 'react';
import { useTaxi } from '../context/TaxiContext';
import { PhoneCall, PhoneOff, Mic, MicOff, Volume2, Shield } from 'lucide-react';

export default function VoipCallModal() {
  const { voipModalOpen, setVoipModalOpen, voipTarget } = useTaxi();
  const [callStatus, setCallStatus] = useState('ringing'); // 'ringing' | 'connected' | 'ended'
  const [seconds, setSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    let timer;
    if (voipModalOpen) {
      setCallStatus('ringing');
      setSeconds(0);
      
      // Auto connect after 2 seconds ringing
      const connectTimeout = setTimeout(() => {
        setCallStatus('connected');
      }, 2500);

      return () => clearTimeout(connectTimeout);
    }
  }, [voipModalOpen]);

  useEffect(() => {
    let interval;
    if (callStatus === 'connected') {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callStatus]);

  if (!voipModalOpen || !voipTarget) return null;

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const endCall = () => {
    setCallStatus('ended');
    setTimeout(() => {
      setVoipModalOpen(false);
    }, 600);
  };

  return (
    <div className="modal-overlay">
      <div
        className="glass-card"
        style={{
          maxWidth: '380px',
          width: '100%',
          padding: '2.5rem 1.5rem',
          textAlign: 'center',
          background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.95), rgba(11, 15, 25, 0.98))',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.8)'
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, marginBottom: '1.5rem' }}>
          <Shield size={14} /> Tổng đài mã hóa VoIP - Ẩn số thật
        </div>

        {/* Avatar */}
        <div style={{ position: 'relative', width: '100px', height: '100px', margin: '0 auto 1.5rem auto' }}>
          <img
            src={voipTarget.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'}
            alt={voipTarget.name}
            style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '3px solid #10b981' }}
          />
          {callStatus === 'ringing' && (
            <div style={{ position: 'absolute', inset: -6, borderRadius: '50%', border: '2px solid #10b981', animation: 'ping 1.5s infinite' }} />
          )}
        </div>

        <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.25rem' }}>{voipTarget.name}</h3>
        <p style={{ fontSize: '0.85rem', color: '#9ca3af', marginBottom: '0.5rem' }}>{voipTarget.role} • {voipTarget.phone}</p>

        {/* Status indicator */}
        <div style={{ fontSize: '1rem', fontWeight: 600, color: callStatus === 'connected' ? '#34d399' : '#fbbf24', marginBottom: '2rem' }}>
          {callStatus === 'ringing' && 'Đang đổ chuông cuộc gọi...'}
          {callStatus === 'connected' && `Đang thoại cuộc gọi: ${formatTime(seconds)}`}
          {callStatus === 'ended' && 'Cuộc gọi đã kết thúc.'}
        </div>

        {/* Call Actions */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.5rem' }}>
          <button
            onClick={() => setIsMuted(!isMuted)}
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '50%',
              background: isMuted ? '#f43f5e' : 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            {isMuted ? <MicOff size={22} /> : <Mic size={22} />}
          </button>

          <button
            onClick={endCall}
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #f43f5e, #be123c)',
              border: 'none',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 0 20px rgba(244, 63, 94, 0.5)'
            }}
          >
            <PhoneOff size={28} />
          </button>

          <button
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <Volume2 size={22} />
          </button>
        </div>
      </div>
    </div>
  );
}
