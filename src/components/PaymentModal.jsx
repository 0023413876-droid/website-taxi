import React, { useState } from 'react';
import { useTaxi } from '../context/TaxiContext';
import { QrCode, CreditCard, Wallet, CheckCircle, ShieldCheck, X } from 'lucide-react';
import { formatVnd } from '../utils/geoUtils';

export default function PaymentModal() {
  const { paymentModalOpen, setPaymentModalOpen, paymentMethod, finalFare, addToast } = useTaxi();
  const [isProcessing, setIsProcessing] = useState(false);

  if (!paymentModalOpen) return null;

  const handleSimulatePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      addToast(`Thanh toán ${formatVnd(finalFare)} thành công qua Cổng ${paymentMethod.toUpperCase()}!`, 'success');
      setPaymentModalOpen(false);
    }, 1800);
  };

  return (
    <div className="modal-overlay">
      <div className="glass-card" style={{ maxWidth: '460px', width: '100%', padding: '2rem', position: 'relative' }}>
        <button
          onClick={() => setPaymentModalOpen(false)}
          style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}
        >
          <X size={20} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.85rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Cổng Thanh Toán Điện Tử</div>
          <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#10b981', margin: '0.25rem 0' }}>
            {formatVnd(finalFare)}
          </h3>
          <span className="badge badge-emerald">
            <ShieldCheck size={14} /> Mã hóa Bảo mật 256-bit SSL
          </span>
        </div>

        {/* Payment Type Displays */}
        {paymentMethod === 'momo' && (
          <div style={{ textCenter: 'center', background: 'rgba(165, 0, 100, 0.1)', border: '1px solid rgba(165, 0, 100, 0.3)', padding: '1.5rem', borderRadius: '16px', marginBottom: '1.5rem' }}>
            <div style={{ color: '#d946ef', fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem', textAlign: 'center' }}>
              Ví MoMo QR Code Pay
            </div>
            <div style={{ background: '#fff', padding: '1rem', borderRadius: '12px', display: 'inline-block', margin: '0 auto', textAlign: 'center' }}>
              <img
                src="https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=MOMO_FAST_TAXI_PAY"
                alt="MoMo QR"
                style={{ width: '150px', height: '150px', display: 'block', margin: '0 auto' }}
              />
            </div>
            <p style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.75rem', textAlign: 'center' }}>
              Mở app MoMo trên điện thoại & quét mã QR để thanh toán cuốc xe.
            </p>
          </div>
        )}

        {paymentMethod === 'vnpay' && (
          <div style={{ textCenter: 'center', background: 'rgba(0, 102, 204, 0.1)', border: '1px solid rgba(0, 102, 204, 0.3)', padding: '1.5rem', borderRadius: '16px', marginBottom: '1.5rem' }}>
            <div style={{ color: '#3b82f6', fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem', textAlign: 'center' }}>
              Cổng Thanh Toán VNPay Sandbox
            </div>
            <div style={{ background: '#fff', padding: '1rem', borderRadius: '12px', textAlign: 'center' }}>
              <img
                src="https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=VNPAY_TAXI_TRANSACTION"
                alt="VNPay QR"
                style={{ width: '150px', height: '150px', display: 'block', margin: '0 auto' }}
              />
            </div>
            <p style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.75rem', textAlign: 'center' }}>
              Hỗ trợ 40+ Ngân hàng Việt Nam (Vietcombank, Techcombank, MB, BIDV, Agribank...).
            </p>
          </div>
        )}

        {paymentMethod === 'card' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: '#9ca3af' }}>Số Thẻ Quốc Tế (Visa / Mastercard)</label>
              <input type="text" className="input-field" defaultValue="4111 2222 3333 4444" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: '#9ca3af' }}>Hạn Thẻ (MM/YY)</label>
                <input type="text" className="input-field" defaultValue="12/28" />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: '#9ca3af' }}>Mã CVV</label>
                <input type="password" className="input-field" defaultValue="888" />
              </div>
            </div>
          </div>
        )}

        {paymentMethod === 'cash' && (
          <div style={{ padding: '1.25rem', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)', borderRadius: '14px', marginBottom: '1.5rem', textAlign: 'center' }}>
            <Wallet size={32} color="#fbbf24" style={{ margin: '0 auto 0.5rem auto' }} />
            <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>Thanh Toán Tiền Mặt Trực Tiếp</h4>
            <p style={{ fontSize: '0.82rem', color: '#9ca3af', marginTop: '0.25rem' }}>
              Quý khách vui lòng chuẩn bị tiền mặt trả trực tiếp cho tài xế khi kết thúc chuyến đi.
            </p>
          </div>
        )}

        <button
          onClick={handleSimulatePayment}
          disabled={isProcessing}
          className="btn-primary"
          style={{ width: '100%', padding: '0.9rem', fontSize: '1rem' }}
        >
          {isProcessing ? 'Đang xác thực giao dịch...' : 'Xác Nhận Giả Lập Thanh Toán'} <CheckCircle size={18} />
        </button>
      </div>
    </div>
  );
}
