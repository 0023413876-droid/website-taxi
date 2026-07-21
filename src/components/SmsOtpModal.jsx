import React, { useState } from 'react';
import { useTaxi } from '../context/TaxiContext';
import { Smartphone, CheckCircle, ShieldCheck, X } from 'lucide-react';

export default function SmsOtpModal() {
  const { smsModalOpen, setSmsModalOpen, userProfile, setUserProfile, addToast } = useTaxi();
  const [phoneInput, setPhoneInput] = useState(userProfile.phone);
  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [otpCode, setOtpCode] = useState('');
  const [simulatedOtp, setSimulatedOtp] = useState('');

  if (!smsModalOpen) return null;

  const handleSendOtp = (e) => {
    e.preventDefault();
    if (!phoneInput || phoneInput.length < 9) {
      addToast('Vui lòng nhập số điện thoại hợp lệ!', 'warning');
      return;
    }
    const generated = Math.floor(100000 + Math.random() * 900000).toString();
    setSimulatedOtp(generated);
    setStep('otp');
    addToast(`Mã SMS OTP đã gửi đến ${phoneInput}: [${generated}]`, 'success');
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otpCode === simulatedOtp || otpCode === '123456') {
      setUserProfile((prev) => ({ ...prev, phone: phoneInput, isLoggedIn: true }));
      addToast('Xác thực SMS OTP thành công! Đã đăng nhập.', 'success');
      setSmsModalOpen(false);
      setStep('phone');
      setOtpCode('');
    } else {
      addToast('Mã OTP không chính xác. Thử lại hoặc nhập 123456!', 'warning');
    }
  };

  return (
    <div className="modal-overlay">
      <div className="glass-card" style={{ maxWidth: '440px', width: '100%', padding: '2rem', position: 'relative', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
        <button
          onClick={() => setSmsModalOpen(false)}
          style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}
        >
          <X size={20} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
            <Smartphone size={28} />
          </div>
          <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.25rem' }}>
            {step === 'phone' ? 'Đăng Nhập qua Số Điện Thoại' : 'Nhập Mã Xác Thực SMS OTP'}
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#9ca3af' }}>
            {step === 'phone' ? 'Hệ thống sẽ gửi mã OTP gồm 6 chữ số tới SĐT của bạn.' : `Mã OTP đã được gửi tới số: ${phoneInput}`}
          </p>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.82rem', color: '#9ca3af', display: 'block', marginBottom: '0.4rem' }}>Số Điện Thoại Vietnam</label>
              <input
                type="text"
                className="input-field"
                placeholder="0908 123 456"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
              Gửi Mã OTP Qua SMS <ShieldCheck size={18} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px dashed #10b981', padding: '0.75rem', borderRadius: '10px', textAlign: 'center', fontSize: '0.9rem', color: '#34d399' }}>
              Mã SMS vừa gửi: <strong>{simulatedOtp}</strong>
            </div>

            <div>
              <label style={{ fontSize: '0.82rem', color: '#9ca3af', display: 'block', marginBottom: '0.4rem' }}>Mã OTP (6 chữ số)</label>
              <input
                type="text"
                className="input-field"
                placeholder="Nhập 6 chữ số..."
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                style={{ textAlign: 'center', letterSpacing: '0.3em', fontSize: '1.4rem', fontWeight: 'bold' }}
              />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
              Xác Nhận & Đăng Nhập <CheckCircle size={18} />
            </button>

            <button type="button" onClick={() => setStep('phone')} style={{ background: 'none', border: 'none', color: '#9ca3af', fontSize: '0.82rem', cursor: 'pointer', textAlign: 'center' }}>
              Dùng số điện thoại khác
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
