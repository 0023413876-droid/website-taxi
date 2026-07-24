import React, { useState, useRef, useEffect } from 'react';
import { useTaxi } from '../context/TaxiContext';
import { VEHICLE_TYPES } from '../data/vehicleTypes';
import MapView from '../components/MapView';

// ─── Address suggestions (local geocoding simulation) ─────────────────────────
// ─── Address suggestions (local geocoding simulation) ─────────────────────────
const ADDRESS_SUGGESTIONS = [
  // 🎓 Trường học & Đại học
  { name: 'Trường Đại học Đồng Tháp (DTHU)', address: '783 Phạm Hữu Lầu, Phường 6, TP. Cao Lãnh, Đồng Tháp', coords: [10.4572, 105.6290], category: 'school', icon: '🎓' },
  { name: 'Trường Cao đẳng Đồng Tháp', address: '259 Thiên Hộ Dương, Phường 4, TP. Cao Lãnh, Đồng Tháp', coords: [10.4520, 105.6360], category: 'school', icon: '🏫' },
  { name: 'Trường Cao đẳng Y tế Đồng Tháp', address: '312 Nguyễn Thái Học, Phường 4, TP. Cao Lãnh, Đồng Tháp', coords: [10.4490, 105.6315], category: 'school', icon: '🏥' },
  { name: 'Trường THPT Chuyên Nguyễn Quang Diêu', address: 'Tân Việt Hòa, Phường 6, TP. Cao Lãnh, Đồng Tháp', coords: [10.4605, 105.6355], category: 'school', icon: '🏫' },
  { name: 'Trường THPT Chuyên Nguyễn Đình Chiểu', address: 'Đường Hùng Vương, Phường 1, TP. Sa Đéc, Đồng Tháp', coords: [10.3015, 105.7535], category: 'school', icon: '🏫' },
  { name: 'Trường THPT Thành phố Cao Lãnh', address: 'Đường 30/4, Phường 1, TP. Cao Lãnh, Đồng Tháp', coords: [10.4540, 105.6340], category: 'school', icon: '🏫' },

  // 🌾 Du lịch & Di tích
  { name: 'Làng hoa Sa Đéc', address: 'Tân Quy Đông, TP. Sa Đéc, Đồng Tháp', coords: [10.3060, 105.7485], category: 'tourist', icon: '🌺' },
  { name: 'Khu di tích Cụ Phó bảng Nguyễn Sinh Sắc', address: 'Phạm Hữu Lầu, Phường 4, TP. Cao Lãnh, Đồng Tháp', coords: [10.4485, 105.6268], category: 'tourist', icon: '🏛️' },
  { name: 'Vườn Quốc gia Tràm Chim', address: 'Thị trấn Tràm Chim, Huyện Tam Nông, Đồng Tháp', coords: [10.7412, 105.5180], category: 'tourist', icon: '🌿' },
  { name: 'Công viên Văn Miếu Cao Lãnh', address: 'Đường Lý Thường Kiệt, Phường 1, TP. Cao Lãnh, Đồng Tháp', coords: [10.4552, 105.6325], category: 'tourist', icon: '🌳' },
  { name: 'Khu du lịch Sinh thái Xẻo Quýt', address: 'Mỹ Long, Huyện Cao Lãnh, Đồng Tháp', coords: [10.4285, 105.7350], category: 'tourist', icon: '🚣' },
  { name: 'Khu du lịch Sinh thái Gáo Giồng', address: 'Xã Gáo Giồng, Huyện Cao Lãnh, Đồng Tháp', coords: [10.5480, 105.5900], category: 'tourist', icon: '🏞️' },
  { name: 'Khu du lịch Đồng Sen Tháp Mười', address: 'Xã Mỹ Hòa, Huyện Tháp Mười, Đồng Tháp', coords: [10.5350, 105.8120], category: 'tourist', icon: '🪷' },
  { name: 'Nhà cổ Huỳnh Thủy Lê', address: '255A Nguyễn Huệ, Phường 2, TP. Sa Đéc, Đồng Tháp', coords: [10.2975, 105.7592], category: 'tourist', icon: '⛩️' },

  // 🚍 Tiện ích & Bến xe
  { name: 'Siêu thị Co.opmart Cao Lãnh', address: '30 Tháng 4, Phường 1, TP. Cao Lãnh, Đồng Tháp', coords: [10.4530, 105.6310], category: 'utility', icon: '🛒' },
  { name: 'Bến xe Khách TP. Cao Lãnh', address: '71 Nguyễn Huệ, Phường 2, TP. Cao Lãnh, Đồng Tháp', coords: [10.4578, 105.6385], category: 'utility', icon: '🚍' },
  { name: 'Bến xe Khách TP. Sa Đéc', address: 'Đường Nguyễn Sinh Sắc, TP. Sa Đéc, Đồng Tháp', coords: [10.2950, 105.7520], category: 'utility', icon: '🚌' },
  { name: 'Cầu Cao Lãnh', address: 'Nối TP. Cao Lãnh & Huyện Lấp Vò, Đồng Tháp', coords: [10.4120, 105.6420], category: 'utility', icon: '🌉' }
];

const formatVND = (n) => Math.round(n).toLocaleString('vi-VN') + 'đ';

function calcFare(vehicleType, distKm) {
  if (!vehicleType || !distKm) return 0;
  const v = VEHICLE_TYPES.find(vt => vt.id === vehicleType) || VEHICLE_TYPES[0];
  const base = v.baseFare || 15000;
  const perKm = v.perKmRate || 14000;
  const raw = base + Math.max(0, distKm - 1) * perKm;
  return Math.round(raw / 1000) * 1000;
}

function calcDist(a, b) {
  if (!a || !b) return 0;
  const R = 6371;
  const dLat = (b[0] - a[0]) * Math.PI / 180;
  const dLon = (b[1] - a[1]) * Math.PI / 180;
  const sin = Math.sin;
  const cos = Math.cos;
  const av = sin(dLat / 2) ** 2 + cos(a[0] * Math.PI / 180) * cos(b[0] * Math.PI / 180) * sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(av), Math.sqrt(1 - av));
}

// ─── Reusable styled input ─────────────────────────────────────────────────────
function GlassInput({ label, value, onChange, placeholder, prefix, type = 'text' }) {
  return (
    <div style={{ marginBottom: '0' }}>
      {label && <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginBottom: '5px', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase' }}>{label}</div>}
      <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', overflow: 'hidden' }}>
        {prefix && <span style={{ padding: '0 12px', fontSize: '18px', borderRight: '1px solid rgba(255,255,255,0.08)' }}>{prefix}</span>}
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          style={{
            flex: 1, padding: '13px 14px', background: 'transparent', border: 'none', outline: 'none',
            color: '#fff', fontSize: '14px', fontFamily: 'inherit',
          }}
        />
      </div>
    </div>
  );
}

// ─── Address Input with autocomplete ──────────────────────────────────────────
function AddressInput({ label, value, onChange, onSelect, placeholder, prefix }) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleChange = (v) => {
    onChange(v);
    if (v.length > 1) {
      const filtered = ADDRESS_SUGGESTIONS.filter(s =>
        s.name.toLowerCase().includes(v.toLowerCase()) || s.address.toLowerCase().includes(v.toLowerCase())
      );
      setSuggestions(filtered);
      setOpen(filtered.length > 0);
    } else {
      setOpen(false);
    }
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {label && <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginBottom: '5px', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase' }}>{label}</div>}
      <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', overflow: 'hidden' }}>
        {prefix && <span style={{ padding: '0 12px', fontSize: '18px', borderRight: '1px solid rgba(255,255,255,0.08)', minWidth: '44px', textAlign: 'center' }}>{prefix}</span>}
        <input
          value={value}
          onChange={e => handleChange(e.target.value)}
          onFocus={() => value.length > 1 && setOpen(suggestions.length > 0)}
          placeholder={placeholder}
          style={{ flex: 1, padding: '13px 14px', background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: '14px', fontFamily: 'inherit' }}
        />
        {value && (
          <button onClick={() => { onChange(''); setSuggestions([]); setOpen(false); }}
            style={{ padding: '0 12px', background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '16px' }}>✕</button>
        )}
      </div>
      {open && (
        <div style={{ position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, background: 'rgba(18,18,35,0.98)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '12px', overflow: 'hidden', zIndex: 200, maxHeight: '240px', overflowY: 'auto' }}>
          {suggestions.map((s, i) => (
            <button key={i}
              onClick={() => { onChange(s.name); onSelect(s); setOpen(false); }}
              style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%', padding: '11px 14px', background: 'none', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#fff', cursor: 'pointer', textAlign: 'left' }}>
              <span style={{ fontSize: '16px' }}>📍</span>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600 }}>{s.name}</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)' }}>{s.address}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Star Rating ──────────────────────────────────────────────────────────────
function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: 'flex', gap: '8px' }}>
      {[1, 2, 3, 4, 5].map(star => (
        <button key={star}
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          style={{ fontSize: '36px', background: 'none', border: 'none', cursor: 'pointer', filter: (hover || value) >= star ? 'none' : 'grayscale(1) opacity(0.3)', transform: (hover || value) >= star ? 'scale(1.1)' : 'scale(1)', transition: 'all 0.15s' }}>
          ⭐
        </button>
      ))}
    </div>
  );
}

// ─── OTP Login Screen ─────────────────────────────────────────────────────────
function LoginScreen({ onSuccess }) {
  const { loginUser } = useTaxi();
  const [step, setStep] = useState('phone'); // phone | otp
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const otpRefs = useRef([]);

  const sendOtp = () => {
    if (phone.length < 9) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep('otp'); }, 1200);
  };

  const autofillAndSend = (num) => {
    setPhone(num);
    setLoading(true);
    setTimeout(() => { 
      setStep('otp');
      setOtp(['1', '2', '3', '4', '5', '6']);
      setTimeout(() => {
        const res = loginUser(num);
        if (res && res.success) {
          onSuccess({ phone: num, name: res.name || 'Người dùng', verified: true });
        }
        setLoading(false);
      }, 600);
    }, 600);
  };

  const handleOtpChange = (idx, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    if (val && idx < 5) otpRefs.current[idx + 1]?.focus();
    if (next.every(d => d !== '')) {
      setTimeout(() => verifyOtp(next), 200);
    }
  };

  const verifyOtp = (otpArr) => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const res = loginUser(phone);
      if (res && res.success) {
        onSuccess({ phone, name: res.name || 'Người dùng', verified: true });
      }
    }, 1000);
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(160deg, #0a0a14 0%, #0d1a0d 50%, #0a0a14 100%)',
      padding: '24px',
    }}>
      <div style={{ width: '100%', maxWidth: '380px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ display: 'inline-flex', width: '96px', height: '96px', background: '#ffffff', borderRadius: '50%', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 40px rgba(0,0,0,0.6), 0 0 25px rgba(59, 130, 246, 0.4)', border: '3px solid rgba(255,255,255,0.8)', overflow: 'hidden', marginBottom: '16px' }}>
            <img src="/logo.jpg" alt="Logo Taxi Tự Do" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <h1 style={{
            background: 'linear-gradient(135deg, #ffffff 30%, #38bdf8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontSize: '30px', fontWeight: 900, margin: 0, letterSpacing: '1.2px'
          }}>TAXI TỰ DO</h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px', margin: '6px 0 0' }}>Đặt xe nhanh, an toàn & minh bạch</p>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '28px 24px' }}>
          {step === 'phone' ? (
            <>
              <h2 style={{ color: '#fff', fontSize: '18px', fontWeight: 700, margin: '0 0 6px' }}>Đăng nhập nhanh</h2>
              <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '13px', margin: '0 0 24px' }}>Nhập số điện thoại để nhận mã OTP</p>
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginBottom: '6px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Số Điện Thoại</div>
                <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '12px', overflow: 'hidden' }}>
                  <span style={{ padding: '13px 14px', color: '#22c55e', fontWeight: 700, fontSize: '14px', borderRight: '1px solid rgba(255,255,255,0.08)' }}>🇻🇳 +84</span>
                  <input value={phone} onChange={e => setPhone(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendOtp()} type="tel" placeholder="090 xxx xxxx"
                    style={{ flex: 1, padding: '13px 14px', background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: '16px', fontFamily: 'inherit' }} />
                </div>
              </div>
              <button onClick={sendOtp} disabled={loading || phone.length < 9}
                style={{ width: '100%', padding: '15px', borderRadius: '12px', border: 'none', background: phone.length >= 9 ? 'linear-gradient(135deg,#22c55e,#16a34a)' : 'rgba(255,255,255,0.1)', color: '#fff', fontWeight: 700, fontSize: '15px', cursor: phone.length >= 9 ? 'pointer' : 'not-allowed', boxShadow: phone.length >= 9 ? '0 6px 24px rgba(34,197,94,0.4)' : 'none', transition: 'all 0.2s', marginBottom: '16px' }}>
                {loading ? '⏳ Đang gửi...' : '📱 Gửi Mã OTP'}
              </button>
              <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>Hoặc</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '12px' }}>
                {[{ icon: '🔵', label: 'Facebook' }, { icon: '🔴', label: 'Google' }].map(({ icon, label }) => (
                  <button key={label} onClick={() => {
                    const res = loginUser('0945 666 777');
                    if (res && res.success) {
                      onSuccess({ phone: '0945 666 777', name: label + ' User', verified: true });
                    }
                  }}
                    style={{ padding: '11px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: '13px', fontWeight: 500 }}>
                    {icon} {label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <button onClick={() => setStep('phone')} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '13px', marginBottom: '16px', padding: 0 }}>← Quay lại</button>
              <h2 style={{ color: '#fff', fontSize: '18px', fontWeight: 700, margin: '0 0 6px' }}>Nhập mã OTP</h2>
              <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '13px', margin: '0 0 24px' }}>Mã 6 chữ số đã gửi tới <strong style={{ color: '#22c55e' }}>{phone}</strong></p>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '24px' }}>
                {otp.map((d, i) => (
                  <input key={i}
                    ref={el => otpRefs.current[i] = el}
                    value={d}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    onKeyDown={e => { if (e.key === 'Backspace' && !d && i > 0) { otpRefs.current[i - 1]?.focus(); } }}
                    maxLength={1} type="tel"
                    style={{ width: '44px', height: '52px', textAlign: 'center', background: 'rgba(255,255,255,0.06)', border: `2px solid ${d ? '#22c55e' : 'rgba(255,255,255,0.12)'}`, borderRadius: '10px', color: '#fff', fontSize: '22px', fontWeight: 700, fontFamily: 'inherit', outline: 'none', transition: 'border-color 0.2s' }}
                  />
                ))}
              </div>
              {loading && <div style={{ textAlign: 'center', color: '#22c55e', marginBottom: '12px', fontSize: '14px' }}>✅ Đang xác thực...</div>}
              <button onClick={() => verifyOtp(otp)} disabled={loading}
                style={{ width: '100%', padding: '15px', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg,#22c55e,#16a34a)', color: '#fff', fontWeight: 700, fontSize: '15px', cursor: 'pointer', boxShadow: '0 6px 24px rgba(34,197,94,0.4)' }}>
                {loading ? '⏳ Đang xác thực...' : '✅ Xác Nhận OTP'}
              </button>
              <div style={{ textAlign: 'center', marginTop: '12px' }}>
                <button onClick={sendOtp} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.45)', cursor: 'pointer', fontSize: '12px' }}>Chưa nhận được? Gửi lại</button>
              </div>
            </>
          )}
        </div>

        {/* Sample Accounts for testing */}
        <div style={{
          marginTop: '20px',
          background: 'rgba(255, 255, 255, 0.03)',
          backdropFilter: 'blur(10px)',
          border: '1px dashed rgba(255, 255, 255, 0.12)',
          borderRadius: '16px',
          padding: '16px',
          color: 'rgba(255, 255, 255, 0.7)',
          fontSize: '13px',
          lineHeight: '1.5'
        }}>
          <div style={{ fontWeight: 700, color: '#22c55e', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            💡 TÀI KHOẢN MẪU DÙNG THỬ (DEMO)
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>🖥️ Quản Lý:</span>
              <button 
                onClick={() => autofillAndSend('0909 999 999')} 
                style={{ background: 'rgba(129, 140, 248, 0.15)', border: '1px solid rgba(129, 140, 248, 0.3)', color: '#a5b4fc', padding: '4px 10px', borderRadius: '8px', fontSize: '11px', cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s' }}
              >
                0909 999 999 ⚡
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>🎯 Tài Xế:</span>
              <button 
                onClick={() => autofillAndSend('0908 123 456')} 
                style={{ background: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.3)', color: '#fcd34d', padding: '4px 10px', borderRadius: '8px', fontSize: '11px', cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s' }}
              >
                0908 123 456 ⚡
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>📱 Khách Hàng:</span>
              <button 
                onClick={() => {
                  const fallbackCoords = [10.7769, 106.7009];
                  const gpsLoc = {
                    id: 'gps-current',
                    name: `📍 Vị trí mô phỏng (Trung Tâm TP.HCM)`,
                    address: `Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh (mô phỏng)`,
                    coords: fallbackCoords
                  };
                  autofillAndSend('0945 666 777');
                }} 
                style={{ background: 'rgba(34, 197, 94, 0.15)', border: '1px solid rgba(34, 197, 94, 0.3)', color: '#86efac', padding: '4px 10px', borderRadius: '8px', fontSize: '11px', cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s' }}
              >
                0945 666 777 ⚡
              </button>
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '6px', color: 'rgba(255,255,255,0.4)', fontSize: '10px', textAlign: 'center' }}>
              * Click chọn số để tự động điền & xác thực nhanh!
            </div>
          </div>
        </div>

        {/* Quick demo access */}
        <button onClick={() => {
          const res = loginUser('0945 666 777');
          if (res && res.success) {
            onSuccess({ phone: '0945 666 777', name: 'Demo User', verified: true });
          }
        }}
          style={{ width: '100%', marginTop: '12px', padding: '12px', background: 'transparent', border: '1px dashed rgba(255,255,255,0.15)', borderRadius: '12px', color: 'rgba(255,255,255,0.4)', fontSize: '12px', cursor: 'pointer' }}>
          🎭 Demo — Vào thẳng không cần đăng nhập
        </button>
      </div>
    </div>
  );
}

// ─── Booking Screen ────────────────────────────────────────────────────────────
function BookingScreen({ user, onBook }) {
  const { pickupLocation, setPickupLocation, dropoffLocation, setDropoffLocation, customerGpsCoords, locateCustomerGps, isLocatingGps, addToast } = useTaxi();
  const [selectedVehicleId, setSelectedVehicleId] = useState('car_4s');
  const [pickupInput, setPickupInput] = useState(pickupLocation?.name || '');
  const [dropoffInput, setDropoffInput] = useState(dropoffLocation?.name || '');
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');
  const [notes, setNotes] = useState('');
  const [payMethod, setPayMethod] = useState('cash');
  const [gpsJustSet, setGpsJustSet] = useState(false);
  const [locCategory, setLocCategory] = useState('all'); // 'all' | 'school' | 'tourist' | 'utility'
  const dropoffRef = useRef(null);

  // Target selection mode for quick chips: 'dropoff' | 'pickup'
  const [targetMode, setTargetMode] = useState('dropoff');

  // Auto-request GPS on mount if no pickup selected yet
  useEffect(() => {
    if (!pickupLocation || pickupLocation.id === 'tsn') {
      locateCustomerGps();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync pickupInput text whenever pickupLocation changes
  useEffect(() => {
    if (pickupLocation?.name) {
      setPickupInput(pickupLocation.name);
    }
  }, [pickupLocation]);

  // Sync dropoffInput text whenever dropoffLocation changes
  useEffect(() => {
    if (dropoffLocation?.name) {
      setDropoffInput(dropoffLocation.name);
    }
  }, [dropoffLocation]);

  // Handle smart location selection (prevents pickup == dropoff conflict)
  const handleSelectLoc = (loc, forceMode = null) => {
    const mode = forceMode || targetMode;
    if (mode === 'dropoff') {
      if (pickupLocation && (pickupLocation.name === loc.name || (pickupLocation.coords && Math.abs(pickupLocation.coords[0] - loc.coords[0]) < 0.0001))) {
        // Same as pickup! Set pickup to customer GPS location
        const gpsLoc = {
          id: 'gps-current',
          name: `📍 Vị trí GPS hiện tại`,
          address: `Định vị thực tế thiết bị`,
          coords: customerGpsCoords || [10.4552, 105.6325]
        };
        setPickupLocation(gpsLoc);
        addToast(`🎯 Đã chọn điểm đến: ${loc.name} (Điểm đón tự động là vị trí GPS hiện tại)`, 'info');
      } else {
        addToast(`🎯 Đã chọn điểm đến: ${loc.name}`, 'success');
      }
      setDropoffLocation({ name: loc.name, address: loc.address, coords: loc.coords });
      setDropoffInput(loc.name);
    } else {
      if (dropoffLocation && (dropoffLocation.name === loc.name || (dropoffLocation.coords && Math.abs(dropoffLocation.coords[0] - loc.coords[0]) < 0.0001))) {
        setDropoffLocation(null);
      }
      setPickupLocation({ name: loc.name, address: loc.address, coords: loc.coords });
      setPickupInput(loc.name);
      addToast(`🟢 Đã chọn điểm đón: ${loc.name}`, 'success');
    }
  };

  const swapLocations = () => {
    if (pickupLocation && dropoffLocation) {
      const tempP = pickupLocation;
      const tempD = dropoffLocation;
      setPickupLocation(tempD);
      setDropoffLocation(tempP);
      addToast('⇄ Đã đảo điểm đón ↔ điểm đến!', 'info');
    } else if (pickupLocation) {
      setDropoffLocation(pickupLocation);
      setPickupLocation(null);
      addToast('⇄ Đã chuyển điểm đón thành điểm đến!', 'info');
    }
  };

  const pickup = pickupLocation;
  const dropoff = dropoffLocation;
  const distKm = (pickup?.coords && dropoff?.coords) ? calcDist(pickup.coords, dropoff.coords) : 0;
  const etaMins = Math.ceil(distKm / 0.4);
  const selectedVehicle = VEHICLE_TYPES.find(v => v.id === selectedVehicleId);
  const fare = calcFare(selectedVehicleId, distKm);

  const handleGps = () => {
    locateCustomerGps();
  };

  const canBook = pickup && dropoff && distKm > 0.1;

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #0a0a14 0%, #0d1a0d 40%, #0a0a14 100%)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '34px', height: '34px', background: 'linear-gradient(135deg,#22c55e,#16a34a)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px', fontWeight: 700, color: '#fff' }}>
            {user.name?.[0] || '👤'}
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: '13px' }}>Xin chào, {user.name}!</div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>{user.phone}</div>
          </div>
          <div style={{ marginLeft: 'auto', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '20px', padding: '4px 10px', color: '#22c55e', fontSize: '11px', fontWeight: 600 }}>🟢 Online</div>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, flexDirection: 'column' }}>

        {/* ── Address Inputs ABOVE Map ── */}
        <div style={{ padding: '12px 14px 0', background: 'rgba(10,10,20,0.95)' }}>
          <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '18px', overflow: 'hidden' }}>

            {/* Pickup row */}
            <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ padding: '0 14px', fontSize: '18px', flexShrink: 0 }}>🟢</div>
              <div style={{ flex: 1, position: 'relative' }}>
                <input
                  value={pickupInput}
                  onChange={e => {
                    setPickupInput(e.target.value);
                  }}
                  placeholder={isLocatingGps ? '⏳ Đang xác định vị trí GPS...' : '📍 Điểm đón của bạn...'}
                  style={{
                    width: '100%', padding: '15px 0', background: 'transparent',
                    border: 'none', outline: 'none', color: '#fff', fontSize: '14px',
                    fontFamily: 'inherit', boxSizing: 'border-box',
                  }}
                />
              </div>
              {/* GPS button inline */}
              <button
                onClick={handleGps}
                disabled={isLocatingGps}
                title="Lấy vị trí GPS thực của bạn"
                style={{
                  flexShrink: 0, marginRight: '10px',
                  background: isLocatingGps ? 'rgba(34,197,94,0.1)' : 'linear-gradient(135deg,#22c55e,#16a34a)',
                  border: 'none', borderRadius: '10px', padding: '7px 12px',
                  color: '#fff', fontWeight: 700, fontSize: '11px', cursor: isLocatingGps ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: '5px',
                  boxShadow: isLocatingGps ? 'none' : '0 2px 10px rgba(34,197,94,0.4)',
                  opacity: isLocatingGps ? 0.6 : 1,
                  transition: 'all 0.2s',
                  animation: isLocatingGps ? 'pulse 1.2s infinite' : 'none',
                }}
              >
                {isLocatingGps ? '⏳' : '📍'} {isLocatingGps ? 'Định vị...' : 'Vị trí tôi'}
              </button>
            </div>

            {/* Swap button bar */}
            <div style={{ display: 'flex', justifyContent: 'center', background: 'rgba(255,255,255,0.02)', padding: '2px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <button
                onClick={swapLocations}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#38bdf8',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '2px 12px'
                }}
              >
                ⇄ Đổi vị trí Đón ↔ Đến
              </button>
            </div>

            {/* Dropoff row */}
            <div style={{
              display: 'flex', alignItems: 'center',
              background: !dropoffInput ? 'rgba(244,63,94,0.06)' : 'transparent',
              transition: 'background 0.3s',
            }}>
              <div style={{ padding: '0 14px', fontSize: '18px', flexShrink: 0 }}>🔴</div>
              <input
                ref={dropoffRef}
                value={dropoffInput}
                onChange={e => {
                  setDropoffInput(e.target.value);
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter' && dropoffInput.length > 2) {
                    const match = ADDRESS_SUGGESTIONS.find(s =>
                      s.name.toLowerCase().includes(dropoffInput.toLowerCase()) ||
                      s.address.toLowerCase().includes(dropoffInput.toLowerCase())
                    );
                    if (match) {
                      handleSelectLoc(match, 'dropoff');
                    }
                  }
                }}
                placeholder={gpsJustSet ? '👆 Nhập nơi bạn muốn đến...' : 'Bạn muốn đi đâu?'}
                style={{
                  flex: 1, padding: '15px 0', background: 'transparent',
                  border: 'none', outline: 'none', fontSize: '14px',
                  fontFamily: 'inherit', boxSizing: 'border-box',
                  color: dropoffInput ? '#fff' : 'rgba(255,255,255,0.6)',
                  fontWeight: dropoffInput ? 500 : 400,
                }}
              />
              {dropoffInput && (
                <button onClick={() => { setDropoffInput(''); setDropoffLocation(null); }}
                  style={{ padding: '0 14px', background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '16px' }}>✕</button>
              )}
            </div>

            {/* Autocomplete dropdown for dropoff */}
            {dropoffInput.length > 1 && dropoffInput !== dropoffLocation?.name && (() => {
              const filtered = ADDRESS_SUGGESTIONS.filter(s =>
                s.name.toLowerCase().includes(dropoffInput.toLowerCase()) ||
                s.address.toLowerCase().includes(dropoffInput.toLowerCase())
              );
              return filtered.length > 0 ? (
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', maxHeight: '200px', overflowY: 'auto' }}>
                  {filtered.map((s, i) => (
                    <button key={i}
                      onClick={() => handleSelectLoc(s, 'dropoff')}
                      style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%', padding: '11px 14px', background: 'none', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.04)', color: '#fff', cursor: 'pointer', textAlign: 'left' }}
                    >
                      <span style={{ fontSize: '16px', flexShrink: 0 }}>{s.icon || '📍'}</span>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 600 }}>{s.name}</div>
                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>{s.address}</div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : null;
            })()}
          </div>

          {/* Quick Select Dong Thap Destination Chips */}
          <div style={{ marginTop: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(34,197,94,0.25)', borderRadius: '14px', padding: '10px 12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <div style={{ color: '#22c55e', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                📍 CHỌN NHANH ĐIỂM ĐẾN TẠI ĐỒNG THÁP
              </div>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button
                  onClick={() => setTargetMode('dropoff')}
                  style={{
                    padding: '2px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 700, cursor: 'pointer',
                    background: targetMode === 'dropoff' ? '#f43f5e' : 'rgba(255,255,255,0.08)', color: '#fff', border: 'none'
                  }}
                >
                  🔴 Đặt Điểm Đến
                </button>
                <button
                  onClick={() => setTargetMode('pickup')}
                  style={{
                    padding: '2px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 700, cursor: 'pointer',
                    background: targetMode === 'pickup' ? '#22c55e' : 'rgba(255,255,255,0.08)', color: '#fff', border: 'none'
                  }}
                >
                  🟢 Đặt Điểm Đón
                </button>
              </div>
            </div>

            {/* Category tabs */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', overflowX: 'auto', scrollbarWidth: 'none' }}>
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'school', label: '🎓 Trường học & ĐH' },
                { id: 'tourist', label: '🌾 Du lịch & Di tích' },
                { id: 'utility', label: '🚍 Bến xe & Tiện ích' }
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setLocCategory(cat.id)}
                  style={{
                    padding: '3px 10px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: locCategory === cat.id ? 'rgba(34,197,94,0.25)' : 'rgba(255,255,255,0.05)',
                    border: locCategory === cat.id ? '1px solid #22c55e' : '1px solid rgba(255,255,255,0.08)',
                    color: locCategory === cat.id ? '#86efac' : 'rgba(255,255,255,0.6)',
                    transition: 'all 0.2s',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Chips List */}
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px', scrollbarWidth: 'thin' }}>
              {ADDRESS_SUGGESTIONS.filter(loc => locCategory === 'all' || loc.category === locCategory).map((loc, idx) => {
                const isSelectedDropoff = dropoffLocation?.name === loc.name;
                const isSelectedPickup = pickupLocation?.name === loc.name;
                const isSelected = isSelectedDropoff || isSelectedPickup;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectLoc(loc)}
                    style={{
                      flexShrink: 0,
                      padding: '7px 12px',
                      borderRadius: '20px',
                      background: isSelectedDropoff ? 'linear-gradient(135deg, #f43f5e, #e11d48)' : isSelectedPickup ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'rgba(255, 255, 255, 0.08)',
                      border: isSelectedDropoff ? '1.5px solid #fda4af' : isSelectedPickup ? '1.5px solid #86efac' : '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#fff',
                      fontSize: '12px',
                      fontWeight: isSelected ? 700 : 500,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.2s',
                      boxShadow: isSelectedDropoff ? '0 2px 12px rgba(244,63,94,0.5)' : isSelectedPickup ? '0 2px 12px rgba(34,197,94,0.5)' : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    <span>{isSelectedDropoff ? '🔴' : isSelectedPickup ? '🟢' : (loc.icon || '📍')}</span>
                    <span>{loc.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price preview bar */}
          {distKm > 0.1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '12px', padding: '10px 14px', marginTop: '10px' }}>
              <div style={{ display: 'flex', gap: '20px' }}>
                <div>
                  <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase' }}>Khoảng cách</div>
                  <div style={{ color: '#fff', fontWeight: 700, fontSize: '15px' }}>{distKm.toFixed(1)} km</div>
                </div>
                <div>
                  <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase' }}>Thời gian</div>
                  <div style={{ color: '#fff', fontWeight: 700, fontSize: '15px' }}>~{etaMins} phút</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase' }}>Giá ước tính</div>
                <div style={{ color: '#22c55e', fontWeight: 800, fontSize: '18px' }}>{formatVND(fare)}</div>
              </div>
            </div>
          )}
        </div>

        {/* Map */}
        <div style={{ height: '200px', position: 'relative', marginTop: '10px' }}>
          <MapView mode="customer" />
        </div>

        {/* Booking Panel */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 14px 24px' }}>

          {/* Vehicle types */}
          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>Chọn Loại Xe</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {VEHICLE_TYPES.map(v => {
                const isActive = selectedVehicleId === v.id;
                const vFare = calcFare(v.id, distKm);
                return (
                  <button key={v.id} onClick={() => setSelectedVehicleId(v.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '12px', border: `2px solid ${isActive ? '#22c55e' : 'rgba(255,255,255,0.07)'}`, background: isActive ? 'rgba(34,197,94,0.08)' : 'rgba(255,255,255,0.03)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}>
                    <img src={v.image} alt={v.name} style={{ width: '56px', height: '40px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                        <span style={{ color: '#fff', fontWeight: 700, fontSize: '13px' }}>{v.name}</span>
                        {v.badge && <span style={{ fontSize: '10px', background: 'rgba(34,197,94,0.2)', color: '#22c55e', borderRadius: '6px', padding: '1px 6px', fontWeight: 600 }}>{v.badge}</span>}
                      </div>
                      <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '11px' }}>{v.capacity} · {v.tagline}</div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ color: isActive ? '#22c55e' : '#fff', fontWeight: 800, fontSize: '14px' }}>{distKm > 0.1 ? formatVND(vFare) : formatVND(v.baseFare)}</div>
                      <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '10px' }}>{distKm > 0.1 ? 'ước tính' : 'mở cửa'}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Schedule toggle */}
          <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '14px', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: isScheduled ? '12px' : 0 }}>
              <div>
                <div style={{ color: '#fff', fontWeight: 600, fontSize: '13px' }}>🕐 Hẹn giờ đặt xe</div>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>Chọn thời gian đón trước</div>
              </div>
              <div onClick={() => setIsScheduled(v => !v)} style={{ width: '44px', height: '24px', background: isScheduled ? 'linear-gradient(90deg,#22c55e,#16a34a)' : 'rgba(255,255,255,0.12)', borderRadius: '12px', position: 'relative', cursor: 'pointer', transition: 'background 0.25s' }}>
                <div style={{ position: 'absolute', top: '3px', left: isScheduled ? '22px' : '3px', width: '18px', height: '18px', background: '#fff', borderRadius: '50%', transition: 'left 0.25s', boxShadow: '0 2px 4px rgba(0,0,0,0.3)' }} />
              </div>
            </div>
            {isScheduled && (
              <input type="datetime-local" value={scheduledTime} onChange={e => setScheduledTime(e.target.value)}
                style={{ width: '100%', padding: '11px 12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#fff', fontSize: '14px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' }} />
            )}
          </div>

          {/* Notes */}
          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>📝 Ghi chú cho tài xế</div>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="VD: Mang theo hành lý lớn, có trẻ em, gọi điện khi đến..."
              rows={2} style={{ width: '100%', padding: '12px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', fontSize: '13px', fontFamily: 'inherit', outline: 'none', resize: 'none', boxSizing: 'border-box' }} />
          </div>

          {/* Payment method */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>💳 Phương thức thanh toán</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              {[{ id: 'cash', icon: '💵', label: 'Tiền mặt' }, { id: 'momo', icon: '💜', label: 'MoMo' }, { id: 'vnpay', icon: '🔵', label: 'VNPay' }].map(m => (
                <button key={m.id} onClick={() => setPayMethod(m.id)}
                  style={{ padding: '10px', borderRadius: '10px', border: `2px solid ${payMethod === m.id ? '#22c55e' : 'rgba(255,255,255,0.08)'}`, background: payMethod === m.id ? 'rgba(34,197,94,0.1)' : 'rgba(255,255,255,0.03)', color: '#fff', cursor: 'pointer', fontSize: '12px', fontWeight: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '20px' }}>{m.icon}</span>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Book CTA */}
          <button onClick={() => canBook && onBook({ vehicle: selectedVehicle, pickup, dropoff, distKm, fare, isScheduled, scheduledTime, notes, payMethod })}
            disabled={!canBook}
            style={{ width: '100%', padding: '18px', borderRadius: '16px', border: 'none', background: canBook ? 'linear-gradient(135deg,#22c55e,#16a34a)' : 'rgba(255,255,255,0.08)', color: '#fff', fontWeight: 800, fontSize: '18px', cursor: canBook ? 'pointer' : 'not-allowed', boxShadow: canBook ? '0 8px 32px rgba(34,197,94,0.45)' : 'none', transition: 'all 0.2s', letterSpacing: '0.5px' }}>
            {canBook ? `🚕 ĐẶT XE NGAY — ${formatVND(fare)}` : '🗺️ Chọn điểm đón & điểm đến'}
          </button>
          <div style={{ textAlign: 'center', marginTop: '8px', color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>Giá cố định · Không phụ thu ẩn · Thanh toán sau khi đến nơi</div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

// ─── Searching Screen ──────────────────────────────────────────────────────────
function SearchingScreen({ bookingData, onCancel, onFound }) {
  const [progress, setProgress] = useState(0);
  const [dots, setDots] = useState('');
  const [nearbyDrivers, setNearbyDrivers] = useState(3);

  useEffect(() => {
    const prog = setInterval(() => setProgress(p => Math.min(p + 2, 100)), 100);
    const dot = setInterval(() => setDots(d => d.length >= 3 ? '' : d + '.'), 500);
    const found = setTimeout(() => {
      clearInterval(prog);
      clearInterval(dot);
      onFound({ name: 'Nguyễn Văn Tài', phone: '0912345678', licensePlate: '51A-23456', rating: 4.8, avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80', etaToPickup: 4 });
    }, 5000);
    return () => { clearInterval(prog); clearInterval(dot); clearTimeout(found); };
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#0a0a14,#0d1a0d,#0a0a14)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', textAlign: 'center' }}>
      {/* Pulsing animation */}
      <div style={{ position: 'relative', marginBottom: '32px' }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{
            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
            width: `${80 + i * 40}px`, height: `${80 + i * 40}px`,
            borderRadius: '50%', border: '2px solid rgba(34,197,94,0.2)',
            animation: `pulse-ring 2s ease-out ${i * 0.3}s infinite`,
          }} />
        ))}
        <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg,#22c55e,#16a34a)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px', boxShadow: '0 0 40px rgba(34,197,94,0.5)', position: 'relative', zIndex: 1 }}>🚕</div>
      </div>
      <h2 style={{ color: '#fff', fontSize: '22px', fontWeight: 800, margin: '0 0 8px' }}>Đang tìm tài xế{dots}</h2>
      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: '0 0 24px' }}>{nearbyDrivers} tài xế đang hoạt động gần bạn</p>

      {/* Progress bar */}
      <div style={{ width: '100%', maxWidth: '300px', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden', marginBottom: '24px' }}>
        <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg,#22c55e,#86efac)', borderRadius: '3px', transition: 'width 0.1s' }} />
      </div>

      {/* Trip summary */}
      <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '16px', width: '100%', maxWidth: '340px', marginBottom: '24px', textAlign: 'left' }}>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '10px' }}>
          <span>🟢</span>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px' }}>{bookingData?.pickup?.name}</div>
        </div>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '10px' }}>
          <span>🔴</span>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px' }}>{bookingData?.dropoff?.name}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>Giá ước tính</span>
          <span style={{ color: '#22c55e', fontWeight: 700, fontSize: '14px' }}>{formatVND(bookingData?.fare || 0)}</span>
        </div>
      </div>

      <button onClick={onCancel} style={{ padding: '12px 32px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: '13px' }}>
        Hủy tìm kiếm
      </button>

      <style>{`
        @keyframes pulse-ring {
          0% { transform: translate(-50%,-50%) scale(0.8); opacity:0.8; }
          100% { transform: translate(-50%,-50%) scale(1.5); opacity:0; }
        }
      `}</style>
    </div>
  );
}

// ─── Tracking Screen ───────────────────────────────────────────────────────────
function TrackingScreen({ bookingData, driver, onComplete, onCancel }) {
  const [tripStatus, setTripStatus] = useState('arriving'); // arriving | picking | riding | done
  const [elapsed, setElapsed] = useState(0);
  const { addToast } = useTaxi();

  const statuses = [
    { key: 'arriving', label: 'Tài xế đang đến đón', icon: '🚕', color: '#f59e0b' },
    { key: 'picking', label: 'Tài xế đã đến', icon: '✅', color: '#22c55e' },
    { key: 'riding', label: 'Đang di chuyển', icon: '🏃', color: '#818cf8' },
    { key: 'done', label: 'Đã đến nơi', icon: '🏁', color: '#22c55e' },
  ];
  const currentStatusIdx = statuses.findIndex(s => s.key === tripStatus);

  useEffect(() => {
    const timer = setInterval(() => setElapsed(e => e + 1), 1000);
    const t1 = setTimeout(() => { setTripStatus('picking'); addToast('Tài xế đã đến điểm đón!', 'info'); }, 8000);
    const t2 = setTimeout(() => { setTripStatus('riding'); addToast('Chuyến đi bắt đầu!', 'info'); }, 14000);
    const t3 = setTimeout(() => { setTripStatus('done'); addToast('Đã đến nơi! Cảm ơn bạn.', 'success'); }, 30000);
    return () => { clearInterval(timer); clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  const etaToPickup = Math.max(0, driver.etaToPickup - Math.floor(elapsed / 60));
  const fmtElapsed = `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`;

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a14', display: 'flex', flexDirection: 'column' }}>
      {/* Map takes 55% */}
      <div style={{ flex: '0 0 55vh', position: 'relative' }}>
        <MapView mode="tracking" />
        {/* ETA pill */}
        <div style={{ position: 'absolute', top: '16px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(10,10,20,0.9)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '20px', padding: '6px 16px', zIndex: 10, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '8px', height: '8px', background: tripStatus === 'arriving' ? '#f59e0b' : '#22c55e', borderRadius: '50%', animation: 'blink 1s infinite' }} />
          <span style={{ color: '#fff', fontSize: '13px', fontWeight: 600 }}>
            {tripStatus === 'arriving' ? `Tài xế đến trong ~${driver.etaToPickup} phút` : statuses.find(s => s.key === tripStatus)?.label}
          </span>
        </div>
      </div>

      {/* Bottom sheet */}
      <div style={{ flex: 1, background: 'rgba(14,14,28,0.98)', borderRadius: '24px 24px 0 0', marginTop: '-24px', padding: '20px 16px', overflowY: 'auto' }}>
        {/* Progress Steps */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
          {statuses.map((s, i) => (
            <React.Fragment key={s.key}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: i <= currentStatusIdx ? s.color : 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', marginBottom: '4px', transition: 'background 0.3s' }}>
                  {i < currentStatusIdx ? '✓' : s.icon}
                </div>
                <div style={{ fontSize: '9px', color: i <= currentStatusIdx ? '#fff' : 'rgba(255,255,255,0.3)', textAlign: 'center', lineHeight: 1.2, maxWidth: '60px' }}>{s.label}</div>
              </div>
              {i < statuses.length - 1 && <div style={{ height: '2px', flex: 1, background: i < currentStatusIdx ? '#22c55e' : 'rgba(255,255,255,0.08)', transition: 'background 0.4s', marginTop: '-20px' }} />}
            </React.Fragment>
          ))}
        </div>

        {/* Driver Card */}
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '14px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src={driver.avatar} alt={driver.name} style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #22c55e' }} />
          <div style={{ flex: 1 }}>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: '15px' }}>{driver.name}</div>
            <div style={{ color: '#f59e0b', fontSize: '12px' }}>⭐ {driver.rating} · Tài xế Xuất sắc</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', marginTop: '2px' }}>🚗 {driver.licensePlate}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px' }}>Thời gian</div>
            <div style={{ color: '#818cf8', fontWeight: 700, fontSize: '18px', fontVariantNumeric: 'tabular-nums' }}>{fmtElapsed}</div>
          </div>
        </div>

        {/* Trip details */}
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '12px', marginBottom: '16px', display: 'flex', gap: '16px' }}>
          {[{ l: 'Điểm đón', v: bookingData?.pickup?.name?.slice(0, 22) + '...', c: '#22c55e' },
            { l: 'Điểm đến', v: bookingData?.dropoff?.name?.slice(0, 22) + '...', c: '#f87171' },
            { l: 'Cước phí', v: formatVND(bookingData?.fare || 0), c: '#22c55e' }
          ].map(item => (
            <div key={item.l} style={{ flex: 1 }}>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '3px' }}>{item.l}</div>
              <div style={{ color: item.c, fontWeight: 700, fontSize: '11px' }}>{item.v}</div>
            </div>
          ))}
        </div>

        {/* Action buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '14px' }}>
          {[
            { icon: '📞', label: 'Gọi tài xế', color: '#22c55e', action: () => window.open(`tel:${driver.phone}`) },
            { icon: '💬', label: 'Nhắn tin', color: '#818cf8', action: () => addToast('Tính năng nhắn tin đang phát triển', 'info') },
            { icon: '🚨', label: 'Báo cấp cứu', color: '#f87171', action: () => addToast('Đã gửi tín hiệu khẩn cấp!', 'error') },
          ].map(btn => (
            <button key={btn.label} onClick={btn.action}
              style={{ padding: '12px 8px', borderRadius: '12px', border: `1px solid ${btn.color}40`, background: `${btn.color}10`, color: '#fff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
              <span style={{ fontSize: '22px' }}>{btn.icon}</span>
              <span style={{ fontSize: '10px', fontWeight: 600 }}>{btn.label}</span>
            </button>
          ))}
        </div>

        {tripStatus === 'done' ? (
          <button onClick={onComplete} style={{ width: '100%', padding: '16px', borderRadius: '14px', border: 'none', background: 'linear-gradient(135deg,#22c55e,#16a34a)', color: '#fff', fontWeight: 800, fontSize: '16px', cursor: 'pointer', boxShadow: '0 6px 24px rgba(34,197,94,0.4)' }}>
            ✅ Hoàn thành · Đánh giá tài xế
          </button>
        ) : (
          <button onClick={onCancel} style={{ width: '100%', padding: '14px', borderRadius: '14px', border: '1px solid rgba(248,113,113,0.3)', background: 'rgba(248,113,113,0.08)', color: '#f87171', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>
            Hủy chuyến
          </button>
        )}
      </div>
      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0.3}}`}</style>
    </div>
  );
}

// ─── Rating Screen ─────────────────────────────────────────────────────────────
function RatingScreen({ bookingData, driver, onDone }) {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [payStep, setPayStep] = useState('rating'); // rating | payment | done
  const { addToast } = useTaxi();

  const quickReviews = ['Lái xe ổn định', 'Đúng giờ', 'Thân thiện', 'Xe sạch sẽ', 'Đi đúng đường'];

  const submitRating = () => {
    if (bookingData?.payMethod === 'cash') {
      setPayStep('done');
      addToast('Cảm ơn bạn đã đánh giá! Hẹn gặp lại!', 'success');
      setTimeout(onDone, 1500);
    } else {
      setPayStep('payment');
    }
  };

  if (payStep === 'payment') {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#0a0a14,#0d1a0d,#0a0a14)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div style={{ width: '100%', maxWidth: '360px', textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>{bookingData?.payMethod === 'momo' ? '💜' : '🔵'}</div>
          <h2 style={{ color: '#fff', fontSize: '20px', fontWeight: 800, margin: '0 0 6px' }}>Thanh toán {bookingData?.payMethod === 'momo' ? 'MoMo' : 'VNPay'}</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: '0 0 20px' }}>Quét mã QR để thanh toán</p>
          {/* Mock QR */}
          <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', display: 'inline-block', marginBottom: '16px' }}>
            <div style={{ width: '160px', height: '160px', background: 'repeating-conic-gradient(#333 0% 25%, #fff 0% 50%) 0 0/20px 20px', position: 'relative' }}>
              <div style={{ position: 'absolute', inset: '30%', background: bookingData?.payMethod === 'momo' ? '#ae2c8e' : '#0066CC', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                {bookingData?.payMethod === 'momo' ? 'M' : 'V'}
              </div>
            </div>
          </div>
          <div style={{ color: '#22c55e', fontWeight: 800, fontSize: '28px', marginBottom: '6px' }}>{formatVND(bookingData?.fare || 0)}</div>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', marginBottom: '24px' }}>Cước taxi #{Math.floor(Math.random() * 9000) + 1000}</div>
          <button onClick={() => { setPayStep('done'); addToast('Thanh toán thành công!', 'success'); setTimeout(onDone, 1500); }}
            style={{ width: '100%', padding: '16px', borderRadius: '14px', border: 'none', background: bookingData?.payMethod === 'momo' ? 'linear-gradient(135deg,#ae2c8e,#d14fa3)' : 'linear-gradient(135deg,#0066CC,#0052a3)', color: '#fff', fontWeight: 700, fontSize: '15px', cursor: 'pointer', boxShadow: '0 6px 24px rgba(0,0,0,0.4)', marginBottom: '12px' }}>
            ✅ Đã thanh toán xong
          </button>
          <button onClick={() => { setPayStep('done'); setTimeout(onDone, 500); }} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.35)', cursor: 'pointer', fontSize: '13px' }}>
            Trả tiền mặt thay thế
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#0a0a14,#0d1a0d,#0a0a14)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: '380px' }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ fontSize: '52px', marginBottom: '8px' }}>🎉</div>
          <h2 style={{ color: '#fff', fontSize: '22px', fontWeight: 800, margin: '0 0 4px' }}>Đã đến nơi an toàn!</h2>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '13px', margin: 0 }}>Chuyến đi hoàn thành · {formatVND(bookingData?.fare || 0)}</p>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '24px', marginBottom: '16px', textAlign: 'center' }}>
          <img src={driver?.avatar} alt={driver?.name} style={{ width: '70px', height: '70px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #22c55e', marginBottom: '12px' }} />
          <div style={{ color: '#fff', fontWeight: 700, fontSize: '16px', marginBottom: '4px' }}>{driver?.name}</div>
          <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '13px', marginBottom: '20px' }}>{driver?.licensePlate}</div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', marginBottom: '10px' }}>Đánh giá chuyến đi này</div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <StarRating value={rating} onChange={setRating} />
            </div>
          </div>

          {/* Quick review tags */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center', marginBottom: '14px' }}>
            {quickReviews.map(tag => (
              <button key={tag} onClick={() => setReview(r => r ? r + ', ' + tag : tag)}
                style={{ padding: '6px 12px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: '12px' }}>
                {tag}
              </button>
            ))}
          </div>

          <textarea value={review} onChange={e => setReview(e.target.value)} placeholder="Nhận xét thêm..."
            rows={2} style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', color: '#fff', fontSize: '13px', fontFamily: 'inherit', outline: 'none', resize: 'none', boxSizing: 'border-box' }} />
        </div>

        <button onClick={submitRating} disabled={!rating}
          style={{ width: '100%', padding: '16px', borderRadius: '14px', border: 'none', background: rating ? 'linear-gradient(135deg,#22c55e,#16a34a)' : 'rgba(255,255,255,0.08)', color: '#fff', fontWeight: 800, fontSize: '15px', cursor: rating ? 'pointer' : 'not-allowed', boxShadow: rating ? '0 6px 24px rgba(34,197,94,0.4)' : 'none', marginBottom: '10px' }}>
          {bookingData?.payMethod !== 'cash' ? '💳 Tiếp tục thanh toán' : '✅ Hoàn tất & Thoát'}
        </button>

        <button onClick={onDone} style={{ width: '100%', padding: '12px', background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: '13px' }}>
          Bỏ qua đánh giá
        </button>
      </div>
    </div>
  );
}

// ─── History Tab ───────────────────────────────────────────────────────────────
function HistoryTab({ onBack }) {
  const { tripHistory } = useTaxi();

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#0a0a14,#0d1a0d,#0a0a14)', padding: '0 0 24px' }}>
      <div style={{ padding: '16px 16px 8px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: '20px' }}>←</button>
        <h2 style={{ color: '#fff', fontSize: '18px', fontWeight: 800, margin: 0 }}>Lịch sử chuyến đi</h2>
      </div>
      {tripHistory.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 24px', color: 'rgba(255,255,255,0.3)' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🗺️</div>
          <div style={{ fontSize: '15px' }}>Chưa có chuyến đi nào</div>
        </div>
      ) : (
        <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {tripHistory.map(trip => (
            <div key={trip.id} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '14px', display: 'flex', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', background: 'rgba(34,197,94,0.15)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>🚕</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                  <div style={{ color: '#fff', fontWeight: 700, fontSize: '13px' }}>{trip.vehicleName || 'Taxi 4 Chỗ'}</div>
                  <div style={{ color: '#22c55e', fontWeight: 700, fontSize: '13px', flexShrink: 0 }}>{formatVND(trip.finalFare || trip.fare || 0)}</div>
                </div>
                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', marginBottom: '3px' }}>📍 {trip.pickup} → {trip.dropoff}</div>
                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px' }}>{trip.date} · {trip.driverName}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main Customer Portal ──────────────────────────────────────────────────────
export default function CustomerPortal() {
  const { userProfile, loginUser } = useTaxi();
  const [screen, setScreen] = useState(userProfile.isLoggedIn ? 'booking' : 'login'); // login | booking | searching | tracking | rating | history
  const [user, setUser] = useState(userProfile.isLoggedIn ? userProfile : null);
  const [bookingData, setBookingData] = useState(null);
  const [activeDriver, setActiveDriverLocal] = useState(null);

  useEffect(() => {
    if (userProfile.isLoggedIn) {
      setUser(userProfile);
      setScreen('booking');
    } else {
      setUser(null);
      setScreen('login');
    }
  }, [userProfile.isLoggedIn]);

  const handleLogin = (userData) => {
    setUser(userData);
    setScreen('booking');
  };

  const handleBook = (data) => {
    setBookingData(data);
    setScreen('searching');
  };

  const handleDriverFound = (driver) => {
    setActiveDriverLocal(driver);
    setScreen('tracking');
  };

  const handleTripComplete = () => {
    setScreen('rating');
  };

  const handleRatingDone = () => {
    setBookingData(null);
    setActiveDriverLocal(null);
    setScreen('booking');
  };

  if (screen === 'login') return <LoginScreen onSuccess={handleLogin} />;
  if (screen === 'booking') return (
    <div>
      {/* History shortcut */}
      <div style={{ position: 'fixed', bottom: '24px', right: '16px', zIndex: 100 }}>
        <button onClick={() => setScreen('history')}
          style={{ width: '48px', height: '48px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(20,20,40,0.95)', backdropFilter: 'blur(10px)', color: '#fff', fontSize: '22px', cursor: 'pointer', boxShadow: '0 4px 20px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          🗓️
        </button>
      </div>
      <BookingScreen user={user || { phone: '0901234567', name: 'Khách hàng' }} onBook={handleBook} />
    </div>
  );
  if (screen === 'searching') return <SearchingScreen bookingData={bookingData} onCancel={() => setScreen('booking')} onFound={handleDriverFound} />;
  if (screen === 'tracking') return <TrackingScreen bookingData={bookingData} driver={activeDriver} onComplete={handleTripComplete} onCancel={() => setScreen('booking')} />;
  if (screen === 'rating') return <RatingScreen bookingData={bookingData} driver={activeDriver} onDone={handleRatingDone} />;
  if (screen === 'history') return <HistoryTab onBack={() => setScreen('booking')} />;
  return null;
}
