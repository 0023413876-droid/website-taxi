import React, { useState, useEffect } from 'react';
import { useTaxi } from '../context/TaxiContext';

const PORTALS = [
  {
    id: 'customer',
    icon: '🛻',
    label: 'Đặt Xe',
    sublabel: 'Khách Hàng',
    color: '#22c55e',
    gradient: 'linear-gradient(135deg, #22c55e, #16a34a)',
    glow: 'rgba(34,197,94,0.4)',
    device: '📱 Mobile Friendly',
  },
  {
    id: 'driver',
    icon: '🎯',
    label: 'Tài Xế',
    sublabel: 'Driver App',
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg, #f59e0b, #d97706)',
    glow: 'rgba(245,158,11,0.4)',
    device: '📱 Phone Optimized',
  },
  {
    id: 'admin',
    icon: '🖥️',
    label: 'Quản Lý',
    sublabel: 'Admin Panel',
    color: '#818cf8',
    gradient: 'linear-gradient(135deg, #818cf8, #6366f1)',
    glow: 'rgba(129,140,248,0.4)',
    device: '💻 Desktop',
  },
];

export default function Navbar() {
  const { activePortal, setActivePortal, userProfile, logoutUser } = useTaxi();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const timeStr = currentTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = currentTime.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
  
  // Filter portals based on role
  const visiblePortals = PORTALS.filter(p => {
    if (!userProfile?.isLoggedIn) return false;
    return p.id === userProfile.role;
  });

  const activePortalData = PORTALS.find(p => p.id === activePortal);

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 1000,
      background: 'rgba(10,10,20,0.95)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.08)',
      boxShadow: `0 4px 30px rgba(0,0,0,0.5), 0 1px 0 ${activePortalData?.glow || 'transparent'}`,
      transition: 'box-shadow 0.4s ease'
    }}>
      <div style={{
        maxWidth: '1600px',
        margin: '0 auto',
        padding: '0 20px',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
      }}>

        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
          <div style={{
            width: '46px', height: '46px',
            background: '#ffffff',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 0 20px ${activePortalData?.glow || 'rgba(34,197,94,0.4)'}, 0 2px 10px rgba(0,0,0,0.3)`,
            border: '2px solid rgba(255,255,255,0.6)',
            overflow: 'hidden',
            flexShrink: 0,
            transition: 'all 0.4s ease'
          }}>
            <img src="/logo.jpg" alt="Logo Taxi Tự Do" style={{ width: '85%', height: '85%', objectFit: 'contain' }} />
          </div>
          <div style={{ lineHeight: 1.15 }}>
            <div style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #38bdf8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 900, fontSize: '18px', letterSpacing: '0.6px', textTransform: 'uppercase',
              filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.5))'
            }}>TAXI TỰ DO</div>
            <div style={{ color: activePortalData?.color || '#22c55e', fontSize: '10px', fontWeight: 700, letterSpacing: '0.5px' }}>HỆ THỐNG ĐẶT XE & ĐIỀU XE</div>
          </div>
        </div>

        {/* Portal Selector Buttons — desktop */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'rgba(255,255,255,0.04)',
          borderRadius: '14px',
          padding: '6px',
          border: '1px solid rgba(255,255,255,0.07)',
          // hide on very small screens
        }} className="portal-selector-desktop">
          {visiblePortals.map(p => {
            const isActive = activePortal === p.id;
            return (
              <button
                key={p.id}
                onClick={() => { setActivePortal(p.id); setMenuOpen(false); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '7px 16px',
                  borderRadius: '10px',
                  border: 'none',
                  cursor: 'pointer',
                  background: isActive ? p.gradient : 'transparent',
                  color: isActive ? '#fff' : 'rgba(255,255,255,0.5)',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '13px',
                  letterSpacing: '0.3px',
                  transition: 'all 0.25s ease',
                  boxShadow: isActive ? `0 4px 20px ${p.glow}` : 'none',
                  transform: isActive ? 'translateY(-1px)' : 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ fontSize: '16px' }}>{p.icon}</span>
                <span>{p.label}</span>
                {isActive && (
                  <span style={{
                    background: 'rgba(255,255,255,0.25)',
                    borderRadius: '6px', fontSize: '9px',
                    padding: '1px 6px', fontWeight: 700, letterSpacing: '0.5px'
                  }}>{p.sublabel}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Clock + Logout + Mobile hamburger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
          {/* Clock — desktop only */}
          <div style={{ textAlign: 'right', lineHeight: 1.2 }} className="clock-desktop">
            <div style={{ color: '#fff', fontSize: '14px', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{timeStr}</div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px' }}>{dateStr}</div>
          </div>

          {/* Logout Button — desktop */}
          <button
            onClick={logoutUser}
            style={{
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '10px',
              color: '#f87171',
              padding: '8px 14px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s',
            }}
            className="clock-desktop"
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
              e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)';
              e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)';
            }}
          >
            🚪 Đăng xuất
          </button>

          {/* Current portal badge on mobile */}
          <div style={{
            width: '34px', height: '34px',
            background: activePortalData?.gradient,
            borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px',
            boxShadow: `0 0 12px ${activePortalData?.glow}`,
            cursor: 'pointer',
            flexShrink: 0,
          }} className="mobile-menu-btn" onClick={() => setMenuOpen(v => !v)}>
            {menuOpen ? '✕' : activePortalData?.icon}
          </div>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div style={{
          position: 'absolute', top: '64px', left: 0, right: 0,
          background: 'rgba(10,10,20,0.98)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          padding: '12px 16px',
          display: 'flex', flexDirection: 'column', gap: '8px',
          zIndex: 999,
        }}>
          {visiblePortals.map(p => {
            const isActive = activePortal === p.id;
            return (
              <button
                key={p.id}
                onClick={() => { setActivePortal(p.id); setMenuOpen(false); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  border: `1px solid ${isActive ? p.color + '60' : 'rgba(255,255,255,0.06)'}`,
                  cursor: 'pointer',
                  background: isActive ? p.gradient : 'rgba(255,255,255,0.03)',
                  color: '#fff',
                  textAlign: 'left',
                }}
              >
                <span style={{ fontSize: '24px' }}>{p.icon}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px' }}>{p.label}</div>
                  <div style={{ fontSize: '11px', opacity: 0.6 }}>{p.device}</div>
                </div>
                {isActive && <span style={{ marginLeft: 'auto', fontSize: '12px', background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '6px' }}>Đang dùng</span>}
              </button>
            );
          })}

          {/* Logout Button — mobile */}
          <button
            onClick={() => { logoutUser(); setMenuOpen(false); }}
            style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '14px 16px',
              borderRadius: '12px',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              cursor: 'pointer',
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#f87171',
              textAlign: 'left',
              fontWeight: 700,
              fontSize: '14px',
            }}
          >
            <span style={{ fontSize: '20px' }}>🚪</span>
            <span>Đăng xuất</span>
          </button>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .portal-selector-desktop { display: none !important; }
          .clock-desktop { display: none !important; }
        }
        @media (min-width: 769px) {
          .mobile-menu-btn { display: none !important; }
        }
      `}</style>
    </nav>
  );
}
