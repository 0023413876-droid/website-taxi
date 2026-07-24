import React, { useState, useEffect, useRef } from 'react';
import { useTaxi } from '../context/TaxiContext';
import { VEHICLE_TYPES } from '../data/vehicleTypes';

const formatVND = (n) => Math.round(n).toLocaleString('vi-VN') + 'đ';

// ─── Big Action Button ─────────────────────────────────────────────────────────
function BigBtn({ children, onClick, color = '#22c55e', glow, disabled, variant = 'solid', style: extraStyle = {} }) {
  const bg = variant === 'solid' ? `linear-gradient(135deg, ${color}, ${color}cc)` : `${color}15`;
  const border = variant === 'outline' ? `2px solid ${color}60` : 'none';
  return (
    <button onClick={onClick} disabled={disabled}
      style={{
        width: '100%', padding: '20px', borderRadius: '18px', border,
        background: disabled ? 'rgba(255,255,255,0.07)' : bg,
        color: disabled ? 'rgba(255,255,255,0.3)' : '#fff',
        fontWeight: 800, fontSize: '17px', cursor: disabled ? 'not-allowed' : 'pointer',
        boxShadow: !disabled && glow ? `0 8px 32px ${glow}` : 'none',
        transition: 'all 0.2s', letterSpacing: '0.3px', fontFamily: 'inherit',
        ...extraStyle,
      }}>
      {children}
    </button>
  );
}

// ─── Check-in Screen ───────────────────────────────────────────────────────────
function CheckInScreen({ onStart }) {
  const { vehicles, addToast } = useTaxi();
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [kmStart, setKmStart] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState(null);
  const fileRef = useRef(null);

  const mockVehicles = [
    { id: 'XE-001', plate: '51A-12345', type: 'Sedan 4 chỗ', model: 'Toyota Vios', color: 'Trắng' },
    { id: 'XE-002', plate: '51A-67890', type: 'SUV 7 chỗ', model: 'Toyota Innova', color: 'Bạc' },
    { id: 'XE-003', plate: '51A-24680', type: 'Sedan Lux', model: 'Toyota Camry', color: 'Đen' },
    { id: 'XE-004', plate: '51A-13579', type: 'Điện 4 chỗ', model: 'VinFast VF5', color: 'Xanh' },
  ];

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setPhotoDataUrl(ev.target.result);
    reader.readAsDataURL(file);
  };

  const canStart = selectedVehicleId && kmStart && Number(kmStart) > 0;

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#0a0a14,#1a0d00,#0a0a14)', padding: '24px 16px 40px', overflowY: 'auto' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ display: 'inline-flex', width: '84px', height: '84px', background: '#ffffff', borderRadius: '50%', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px rgba(0,0,0,0.5)', border: '3px solid rgba(255,255,255,0.8)', overflow: 'hidden', marginBottom: '14px' }}>
          <img src="/logo.jpg" alt="Logo Taxi Tự Do" style={{ width: '85%', height: '85%', objectFit: 'contain' }} />
        </div>
        <h1 style={{
          background: 'linear-gradient(135deg, #ffffff 30%, #f59e0b 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontSize: '25px', fontWeight: 900, margin: '0 0 6px', letterSpacing: '0.6px'
        }}>TAXI TỰ DO - DRIVER APP</h1>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: 0 }}>
          {new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' })}
        </p>
      </div>

      {/* Select vehicle */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '10px' }}>🚗 Chọn xe nhận ca</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {mockVehicles.map(v => {
            const isActive = selectedVehicleId === v.id;
            return (
              <button key={v.id} onClick={() => setSelectedVehicleId(v.id)}
                style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '16px', borderRadius: '16px', border: `2px solid ${isActive ? '#f59e0b' : 'rgba(255,255,255,0.07)'}`, background: isActive ? 'rgba(245,158,11,0.1)' : 'rgba(255,255,255,0.03)', color: '#fff', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}>
                <div style={{ width: '44px', height: '44px', background: isActive ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.07)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0 }}>🚕</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '3px' }}>{v.plate}</div>
                  <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '12px' }}>{v.model} · {v.color} · {v.type}</div>
                </div>
                {isActive && <div style={{ color: '#f59e0b', fontSize: '20px' }}>✓</div>}
              </button>
            );
          })}
        </div>
      </div>

      {/* KM odometer */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '10px' }}>🔢 Số km công-tơ-mét đầu ca</div>
        <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', overflow: 'hidden' }}>
          <span style={{ padding: '0 16px', color: 'rgba(255,255,255,0.4)', fontSize: '14px', borderRight: '1px solid rgba(255,255,255,0.08)' }}>KM</span>
          <input type="number" value={kmStart} onChange={e => setKmStart(e.target.value)} placeholder="VD: 125840"
            style={{ flex: 1, padding: '18px 16px', background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: '22px', fontWeight: 700, fontFamily: 'inherit' }} />
        </div>
      </div>

      {/* Photo */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '10px' }}>📸 Chụp ảnh tình trạng xe (tuỳ chọn)</div>
        <input type="file" accept="image/*" capture="environment" ref={fileRef} onChange={handlePhoto} style={{ display: 'none' }} />
        {photoDataUrl ? (
          <div style={{ position: 'relative', borderRadius: '14px', overflow: 'hidden' }}>
            <img src={photoDataUrl} alt="car" style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
            <button onClick={() => setPhotoDataUrl(null)} style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: '28px', height: '28px', color: '#fff', cursor: 'pointer', fontSize: '14px' }}>✕</button>
          </div>
        ) : (
          <button onClick={() => fileRef.current.click()}
            style={{ width: '100%', padding: '24px', borderRadius: '14px', border: '2px dashed rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.02)', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '32px' }}>📷</span>
            <span>Chụp ảnh xe</span>
          </button>
        )}
      </div>

      <BigBtn onClick={() => canStart && onStart({ vehicleId: selectedVehicleId, vehicle: mockVehicles.find(v => v.id === selectedVehicleId), kmStart: Number(kmStart), startTime: new Date(), cashCollected: 0, tripsCompleted: 0, photoDataUrl })} color="#f59e0b" glow="rgba(245,158,11,0.5)" disabled={!canStart}>
        ✅ BẮT ĐẦU CA LÀM VIỆC
      </BigBtn>
      {!canStart && <div style={{ textAlign: 'center', marginTop: '10px', color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>Chọn xe và nhập số km để tiếp tục</div>}
    </div>
  );
}

// ─── Online/Ready Screen ──────────────────────────────────────────────────────
function OnlineScreen({ shift, onIncomingRide, onCheckOut }) {
  const [isOnline, setIsOnline] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [todayEarnings, setTodayEarnings] = useState(shift?.cashCollected || 0);
  const [tripsToday, setTripsToday] = useState(shift?.tripsCompleted || 0);

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Simulate incoming ride after a random time
  useEffect(() => {
    if (!isOnline) return;
    const delay = 8000 + Math.random() * 10000;
    const timer = setTimeout(() => {
      onIncomingRide({
        rideId: `TXP-${Math.floor(1000 + Math.random() * 9000)}`,
        pickup: 'Sân bay Tân Sơn Nhất, Tân Bình',
        dropoff: 'Vincom Đồng Khởi, Q.1',
        distanceKm: 14.5,
        estimatedFare: 186000,
        customerPhone: '0901234567',
        customerName: 'Nguyễn Thị Mai',
      });
    }, delay);
    return () => clearTimeout(timer);
  }, [isOnline]);

  const shiftDuration = shift?.startTime ? Math.floor((currentTime - new Date(shift.startTime)) / 1000 / 60) : 0;
  const hrs = Math.floor(shiftDuration / 60);
  const mins = shiftDuration % 60;

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#0a0a14,#1a0d00,#0a0a14)', display: 'flex', flexDirection: 'column', padding: '20px 16px', overflowY: 'auto' }}>
      {/* Status badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div>
          <div style={{ color: '#fff', fontWeight: 800, fontSize: '18px' }}>Tài Xế Portal</div>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>{shift?.vehicle?.plate} · {shift?.vehicle?.model}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px' }}>{currentTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</div>
          <div style={{ color: isOnline ? '#22c55e' : '#6b7280', fontSize: '11px', fontWeight: 600 }}>{isOnline ? '🟢 Online' : '⚪ Nghỉ'}</div>
        </div>
      </div>

      {/* Online toggle — HUGE */}
      <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '24px', marginBottom: '20px', textAlign: 'center' }}>
        <div style={{ marginBottom: '16px' }}>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', marginBottom: '4px' }}>Trạng thái nhận cuốc</div>
          <div style={{ color: isOnline ? '#22c55e' : 'rgba(255,255,255,0.35)', fontSize: '18px', fontWeight: 800 }}>
            {isOnline ? '🟢 SẴN SÀNG NHẬN CUỐC' : '⚪ ĐANG NGHỈ'}
          </div>
        </div>
        {/* Big toggle */}
        <div onClick={() => setIsOnline(v => !v)}
          style={{ display: 'inline-flex', width: '90px', height: '48px', background: isOnline ? 'linear-gradient(90deg,#22c55e,#16a34a)' : 'rgba(255,255,255,0.1)', borderRadius: '24px', position: 'relative', cursor: 'pointer', transition: 'background 0.3s', boxShadow: isOnline ? '0 4px 20px rgba(34,197,94,0.4)' : 'none' }}>
          <div style={{ position: 'absolute', top: '6px', left: isOnline ? '46px' : '6px', width: '36px', height: '36px', background: '#fff', borderRadius: '50%', transition: 'left 0.3s', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
            {isOnline ? '✓' : '—'}
          </div>
        </div>
      </div>

      {/* Earnings stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '20px' }}>
        {[
          { l: 'Doanh thu hôm nay', v: formatVND(todayEarnings), c: '#22c55e', icon: '💰' },
          { l: 'Số cuốc', v: `${tripsToday} cuốc`, c: '#f59e0b', icon: '🚕' },
          { l: 'Thời gian ca', v: `${hrs}h${mins}m`, c: '#818cf8', icon: '⏱️' },
        ].map(s => (
          <div key={s.l} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '14px', padding: '14px 10px', textAlign: 'center' }}>
            <div style={{ fontSize: '22px', marginBottom: '6px' }}>{s.icon}</div>
            <div style={{ color: s.c, fontWeight: 800, fontSize: '15px', marginBottom: '3px' }}>{s.v}</div>
            <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '10px', lineHeight: 1.2 }}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* Km info */}
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '14px', padding: '14px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>KM đầu ca</div>
          <div style={{ color: '#fff', fontWeight: 700 }}>{shift?.kmStart?.toLocaleString()}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>Bắt đầu</div>
          <div style={{ color: '#fff', fontWeight: 700 }}>{shift?.startTime ? new Date(shift.startTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '--:--'}</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>Hoa hồng</div>
          <div style={{ color: '#f59e0b', fontWeight: 700 }}>85%</div>
        </div>
      </div>

      <div style={{ marginTop: 'auto', paddingTop: '10px' }}>
        <BigBtn onClick={onCheckOut} color="#6b7280" variant="outline" style={{ fontSize: '14px', padding: '16px' }}>
          🔚 Kết thúc ca & Chốt sổ
        </BigBtn>
      </div>
    </div>
  );
}

// ─── Incoming Ride Screen ──────────────────────────────────────────────────────
function IncomingRideScreen({ ride, onAccept, onReject }) {
  const [countdown, setCountdown] = useState(15);

  useEffect(() => {
    if (countdown <= 0) { onReject(); return; }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const pct = (countdown / 15) * 100;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.97)', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', animation: 'slideIn 0.3s ease-out' }}>
      {/* Pulse */}
      <div style={{ position: 'relative', marginBottom: '28px' }}>
        {[1, 2].map(i => (
          <div key={i} style={{ position: 'absolute', inset: `-${i * 20}px`, borderRadius: '50%', border: '2px solid rgba(245,158,11,0.3)', animation: `pulse-ring2 1.5s ease-out ${i * 0.3}s infinite` }} />
        ))}
        <div style={{ width: '90px', height: '90px', background: 'linear-gradient(135deg,#f59e0b,#d97706)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '42px', boxShadow: '0 0 50px rgba(245,158,11,0.6)', position: 'relative', zIndex: 1 }}>🚕</div>
      </div>

      <div style={{ color: '#f59e0b', fontWeight: 800, fontSize: '24px', marginBottom: '6px', textAlign: 'center' }}>CUỐC XE MỚI!</div>
      <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginBottom: '28px' }}>Tự động từ chối sau {countdown}s</div>

      {/* Countdown ring */}
      <div style={{ width: '60px', height: '60px', position: 'relative', marginBottom: '28px' }}>
        <svg viewBox="0 0 60 60" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="30" cy="30" r="26" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" />
          <circle cx="30" cy="30" r="26" fill="none" stroke={countdown > 7 ? '#f59e0b' : '#f87171'} strokeWidth="6"
            strokeDasharray={`${2 * Math.PI * 26}`}
            strokeDashoffset={`${2 * Math.PI * 26 * (1 - pct / 100)}`}
            strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.5s' }} />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: countdown > 7 ? '#f59e0b' : '#f87171', fontWeight: 800, fontSize: '18px' }}>{countdown}</div>
      </div>

      {/* Ride info */}
      <div style={{ width: '100%', maxWidth: '380px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '18px', padding: '20px', marginBottom: '28px' }}>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '14px', paddingBottom: '14px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <span style={{ fontSize: '20px' }}>🟢</span>
          <div>
            <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '11px' }}>ĐIỂM ĐÓN</div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: '14px', marginTop: '2px' }}>{ride?.pickup}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <span style={{ fontSize: '20px' }}>🔴</span>
          <div>
            <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '11px' }}>ĐIỂM ĐẾN</div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: '14px', marginTop: '2px' }}>{ride?.dropoff}</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', textAlign: 'center' }}>
          <div><div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px' }}>Khoảng cách</div><div style={{ color: '#fff', fontWeight: 700, fontSize: '16px' }}>{ride?.distanceKm} km</div></div>
          <div><div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px' }}>Cước ước tính</div><div style={{ color: '#f59e0b', fontWeight: 800, fontSize: '16px' }}>{(ride?.estimatedFare || 0).toLocaleString('vi-VN')}đ</div></div>
          <div><div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px' }}>Khách hàng</div><div style={{ color: '#fff', fontWeight: 600, fontSize: '12px' }}>{ride?.customerName}</div></div>
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ width: '100%', maxWidth: '380px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <button onClick={onAccept}
          style={{ padding: '22px 16px', borderRadius: '18px', border: 'none', background: 'linear-gradient(135deg,#22c55e,#16a34a)', color: '#fff', fontWeight: 800, fontSize: '18px', cursor: 'pointer', boxShadow: '0 8px 32px rgba(34,197,94,0.5)' }}>
          ✅ NHẬN CUỐC
        </button>
        <button onClick={onReject}
          style={{ padding: '22px 16px', borderRadius: '18px', border: '1px solid rgba(248,113,113,0.3)', background: 'rgba(248,113,113,0.08)', color: '#f87171', fontWeight: 700, fontSize: '14px', cursor: 'pointer' }}>
          ❌ Từ chối
        </button>
      </div>

      <style>{`
        @keyframes slideIn { from { opacity:0; transform:translateY(30px); } to { opacity:1; transform:none; } }
        @keyframes pulse-ring2 { 0% { transform:scale(0.8); opacity:0.8; } 100% { transform:scale(1.4); opacity:0; } }
      `}</style>
    </div>
  );
}

// ─── Active Trip Screen ────────────────────────────────────────────────────────
function ActiveTripScreen({ ride, onComplete }) {
  const [tripStep, setTripStep] = useState('en_route'); // en_route | picked_up | dropped_off
  const { addToast } = useTaxi();

  const steps = [
    { key: 'en_route', label: 'Đang đến đón', icon: '🚗', color: '#f59e0b', action: 'ĐÃ ĐẾN ĐÓN KHÁCH' },
    { key: 'picked_up', label: 'Đang chở khách', icon: '🏃', color: '#818cf8', action: 'HOÀN THÀNH CHUYẾN ĐI' },
    { key: 'dropped_off', label: 'Hoàn thành', icon: '🏁', color: '#22c55e', action: null },
  ];
  const currentStepIdx = steps.findIndex(s => s.key === tripStep);
  const currentStep = steps[currentStepIdx];

  const advanceStep = () => {
    if (tripStep === 'en_route') {
      setTripStep('picked_up');
      addToast('Đã đón khách! Chúc đi đường an toàn.', 'success');
    } else if (tripStep === 'picked_up') {
      setTripStep('dropped_off');
      addToast('Chuyến đi hoàn thành!', 'success');
      setTimeout(onComplete, 2000);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#0a0a14,#0d001a,#0a0a14)', display: 'flex', flexDirection: 'column', padding: '20px 16px 32px', overflowY: 'auto' }}>
      <div style={{ color: '#fff', fontWeight: 800, fontSize: '18px', marginBottom: '20px' }}>🚕 Đang thực hiện cuốc xe</div>

      {/* Status pipeline */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
        {steps.map((s, i) => (
          <React.Fragment key={s.key}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: i <= currentStepIdx ? s.color : 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', marginBottom: '6px', transition: 'background 0.3s', border: i === currentStepIdx ? `3px solid ${s.color}` : 'none', boxSizing: 'border-box' }}>
                {i < currentStepIdx ? '✓' : s.icon}
              </div>
              <div style={{ fontSize: '10px', color: i <= currentStepIdx ? '#fff' : 'rgba(255,255,255,0.3)', textAlign: 'center', lineHeight: 1.3, maxWidth: '70px' }}>{s.label}</div>
            </div>
            {i < steps.length - 1 && <div style={{ height: '3px', flex: 1, background: i < currentStepIdx ? '#22c55e' : 'rgba(255,255,255,0.07)', marginTop: '-20px', borderRadius: '2px', transition: 'background 0.4s' }} />}
          </React.Fragment>
        ))}
      </div>

      {/* Customer info */}
      <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', padding: '18px', marginBottom: '20px' }}>
        <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>Thông tin khách hàng</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
          <div style={{ width: '48px', height: '48px', background: 'rgba(34,197,94,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>👤</div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: '16px' }}>{ride?.customerName}</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>{ride?.customerPhone}</div>
          </div>
          <button onClick={() => window.open(`tel:${ride?.customerPhone}`)}
            style={{ marginLeft: 'auto', width: '52px', height: '52px', borderRadius: '50%', background: 'linear-gradient(135deg,#22c55e,#16a34a)', border: 'none', color: '#fff', fontSize: '22px', cursor: 'pointer', boxShadow: '0 4px 16px rgba(34,197,94,0.4)' }}>
            📞
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', gap: '10px', padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px' }}>
            <span>🟢</span>
            <div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px' }}>Đón tại</div>
              <div style={{ color: '#fff', fontSize: '13px', fontWeight: 600 }}>{ride?.pickup}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px' }}>
            <span>🔴</span>
            <div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px' }}>Điểm đến</div>
              <div style={{ color: '#fff', fontSize: '13px', fontWeight: 600 }}>{ride?.dropoff}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Fare */}
      <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '14px', padding: '14px 16px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>Khoảng cách</div>
          <div style={{ color: '#fff', fontWeight: 700 }}>{ride?.distanceKm} km</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>Cước phí</div>
          <div style={{ color: '#f59e0b', fontWeight: 800, fontSize: '20px' }}>{(ride?.estimatedFare || 0).toLocaleString('vi-VN')}đ</div>
        </div>
      </div>

      {/* Google Maps Button */}
      <button onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(tripStep === 'en_route' ? ride?.pickup : ride?.dropoff)}`)}
        style={{ width: '100%', padding: '18px', borderRadius: '16px', border: 'none', background: 'linear-gradient(135deg,#1a73e8,#0d47a1)', color: '#fff', fontWeight: 800, fontSize: '16px', cursor: 'pointer', boxShadow: '0 6px 24px rgba(26,115,232,0.4)', marginBottom: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
        🗺️ MỞ GOOGLE MAPS CHỈ ĐƯỜNG
      </button>

      {/* Advance step button */}
      {tripStep !== 'dropped_off' && (
        <BigBtn onClick={advanceStep} color={currentStep.color} glow={`${currentStep.color}60`} style={{ fontSize: '18px', padding: '22px' }}>
          {currentStep.action}
        </BigBtn>
      )}

      {tripStep === 'dropped_off' && (
        <div style={{ textAlign: 'center', padding: '24px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '18px' }}>
          <div style={{ fontSize: '48px', marginBottom: '8px' }}>✅</div>
          <div style={{ color: '#22c55e', fontWeight: 800, fontSize: '18px' }}>Cuốc xe hoàn thành!</div>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginTop: '4px' }}>Đang quay về màn hình chờ...</div>
        </div>
      )}
    </div>
  );
}

// ─── Check-out Screen ──────────────────────────────────────────────────────────
function CheckOutScreen({ shift, onDone }) {
  const [kmEnd, setKmEnd] = useState('');
  const [cashCollected, setCashCollected] = useState(String(shift?.cashCollected || ''));
  const { addToast } = useTaxi();

  const kmDriven = kmEnd && shift?.kmStart ? Number(kmEnd) - shift.kmStart : 0;
  const totalRevenue = Number(cashCollected) || 0;
  const myWage = Math.round(totalRevenue * 0.85);
  const companyShare = totalRevenue - myWage;

  const canClose = kmEnd && Number(kmEnd) >= shift?.kmStart;

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#0a0a14,#001a0a,#0a0a14)', padding: '24px 16px 40px', overflowY: 'auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '28px' }}>
        <div style={{ fontSize: '48px', marginBottom: '8px' }}>🔚</div>
        <h2 style={{ color: '#fff', fontSize: '22px', fontWeight: 800, margin: '0 0 4px' }}>Kết thúc ca làm việc</h2>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px', margin: 0 }}>{shift?.vehicle?.plate} · {shift?.vehicle?.model}</p>
      </div>

      {/* Shift summary */}
      <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', padding: '18px', marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {[
            { l: 'KM đầu ca', v: shift?.kmStart?.toLocaleString() || '--' },
            { l: 'Số cuốc', v: `${shift?.tripsCompleted || 0} cuốc` },
            { l: 'Bắt đầu', v: shift?.startTime ? new Date(shift.startTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '--' },
            { l: 'Kết thúc', v: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) },
          ].map(item => (
            <div key={item.l} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '12px' }}>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', marginBottom: '4px' }}>{item.l}</div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: '15px' }}>{item.v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* KM end */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px' }}>🔢 KM công-tơ-mét cuối ca</div>
        <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', overflow: 'hidden' }}>
          <span style={{ padding: '0 16px', color: 'rgba(255,255,255,0.4)', fontSize: '13px', borderRight: '1px solid rgba(255,255,255,0.08)', whiteSpace: 'nowrap' }}>KM cuối</span>
          <input type="number" value={kmEnd} onChange={e => setKmEnd(e.target.value)} placeholder={`> ${shift?.kmStart?.toLocaleString()}`}
            style={{ flex: 1, padding: '16px', background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: '20px', fontWeight: 700, fontFamily: 'inherit' }} />
        </div>
        {kmDriven > 0 && <div style={{ color: '#22c55e', fontSize: '12px', marginTop: '6px', paddingLeft: '4px' }}>✓ Đã chạy {kmDriven.toLocaleString()} km trong ca này</div>}
      </div>

      {/* Cash collected */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px' }}>💵 Tổng tiền mặt đã thu</div>
        <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', overflow: 'hidden' }}>
          <span style={{ padding: '0 16px', color: '#f59e0b', fontSize: '13px', borderRight: '1px solid rgba(255,255,255,0.08)' }}>VNĐ</span>
          <input type="number" value={cashCollected} onChange={e => setCashCollected(e.target.value)} placeholder="0"
            style={{ flex: 1, padding: '16px', background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: '20px', fontWeight: 700, fontFamily: 'inherit' }} />
        </div>
      </div>

      {/* Wage calculation */}
      {totalRevenue > 0 && (
        <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '16px', padding: '16px', marginBottom: '24px' }}>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>Bảng thanh toán ca</div>
          {[
            { l: 'Tổng doanh thu', v: formatVND(totalRevenue), c: '#fff' },
            { l: 'Hoa hồng tài xế (85%)', v: formatVND(myWage), c: '#22c55e', big: true },
            { l: 'Nộp về công ty (15%)', v: formatVND(companyShare), c: '#f87171' },
          ].map(row => (
            <div key={row.l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: row.big ? `1px solid rgba(255,255,255,0.08)` : 'none' }}>
              <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px' }}>{row.l}</span>
              <span style={{ color: row.c, fontWeight: row.big ? 800 : 600, fontSize: row.big ? '18px' : '14px' }}>{row.v}</span>
            </div>
          ))}
        </div>
      )}

      <BigBtn onClick={() => canClose && onDone({ kmEnd: Number(kmEnd), cashCollected: totalRevenue, myWage })} color="#22c55e" glow="rgba(34,197,94,0.5)" disabled={!canClose}>
        ✅ KẾT THÚC CA VÀ BÀN GIAO XE
      </BigBtn>
      {!canClose && <div style={{ textAlign: 'center', marginTop: '8px', color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>Nhập km cuối ca để tiếp tục</div>}
    </div>
  );
}

// ─── Summary Screen ────────────────────────────────────────────────────────────
function ShiftSummaryScreen({ summary, onNew }) {
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#0a0a14,#001a0a,#0a0a14)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: '380px', textAlign: 'center' }}>
        <div style={{ fontSize: '64px', marginBottom: '12px' }}>🎉</div>
        <h2 style={{ color: '#fff', fontSize: '24px', fontWeight: 800, margin: '0 0 6px' }}>Ca làm việc kết thúc!</h2>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', margin: '0 0 28px' }}>Cảm ơn bạn đã làm việc chăm chỉ</p>
        <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', borderRadius: '20px', padding: '24px', marginBottom: '24px' }}>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', marginBottom: '6px' }}>Lương ca hôm nay</div>
          <div style={{ color: '#22c55e', fontWeight: 800, fontSize: '36px', marginBottom: '16px' }}>{formatVND(summary?.myWage || 0)}</div>
          {[
            { l: 'Tổng doanh thu', v: formatVND(summary?.cashCollected || 0) },
            { l: 'Số km đã chạy', v: `${((summary?.kmEnd || 0) - (summary?.kmStart || 0)).toLocaleString()} km` },
          ].map(row => (
            <div key={row.l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>{row.l}</span>
              <span style={{ color: '#fff', fontWeight: 600, fontSize: '13px' }}>{row.v}</span>
            </div>
          ))}
        </div>
        <BigBtn onClick={onNew} color="#f59e0b" glow="rgba(245,158,11,0.4)">
          🎯 Bắt đầu ca mới
        </BigBtn>
      </div>
    </div>
  );
}

// ─── Main Driver Portal ────────────────────────────────────────────────────────
export default function DriverPortal() {
  const [screen, setScreen] = useState('checkin'); // checkin | online | incoming | active | checkout | summary
  const [shift, setShift] = useState(null);
  const [activeRide, setActiveRide] = useState(null);
  const [shiftSummary, setShiftSummary] = useState(null);
  const [pendingRideData, setPendingRideData] = useState(null);
  const { addToast } = useTaxi();

  const handleStart = (shiftData) => {
    setShift(shiftData);
    setScreen('online');
    addToast(`Bắt đầu ca làm việc · Xe ${shiftData.vehicle.plate}`, 'success');
  };

  const handleIncoming = (ride) => {
    setPendingRideData(ride);
    setScreen('incoming');
  };

  const handleAccept = () => {
    setActiveRide(pendingRideData);
    setScreen('active');
    addToast('Đã nhận cuốc! Đang điều hướng đến điểm đón.', 'success');
  };

  const handleReject = () => {
    setPendingRideData(null);
    setScreen('online');
    addToast('Đã từ chối cuốc.', 'warning');
  };

  const handleTripComplete = () => {
    setShift(prev => prev ? { ...prev, tripsCompleted: (prev.tripsCompleted || 0) + 1, cashCollected: (prev.cashCollected || 0) + (activeRide?.estimatedFare || 0) } : prev);
    setActiveRide(null);
    setScreen('online');
    addToast('Cuốc xe hoàn thành! Tiếp tục nhận cuốc mới.', 'success');
  };

  const handleCheckOut = () => setScreen('checkout');

  const handleDone = (summary) => {
    setShiftSummary({ ...summary, kmStart: shift?.kmStart });
    setScreen('summary');
  };

  const handleNew = () => {
    setShift(null);
    setActiveRide(null);
    setShiftSummary(null);
    setScreen('checkin');
  };

  if (screen === 'checkin') return <CheckInScreen onStart={handleStart} />;
  if (screen === 'online') return (
    <>
      <OnlineScreen shift={shift} onIncomingRide={handleIncoming} onCheckOut={handleCheckOut} />
      {/* Still show incoming overlay if it pops */}
    </>
  );
  if (screen === 'incoming') return <IncomingRideScreen ride={pendingRideData} onAccept={handleAccept} onReject={handleReject} />;
  if (screen === 'active') return <ActiveTripScreen ride={activeRide} onComplete={handleTripComplete} />;
  if (screen === 'checkout') return <CheckOutScreen shift={shift} onDone={handleDone} />;
  if (screen === 'summary') return <ShiftSummaryScreen summary={shiftSummary} onNew={handleNew} />;
  return null;
}
