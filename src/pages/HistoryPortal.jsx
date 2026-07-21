import React, { useState } from 'react';
import { useTaxi } from '../context/TaxiContext';
import { History, FileText, Star, MapPin, Navigation, Calendar, CreditCard, Download, Mail, CheckCircle2 } from 'lucide-react';
import { formatVnd } from '../utils/geoUtils';

export default function HistoryPortal() {
  const { tripHistory, setInvoiceData, setInvoiceModalOpen, submitRating, addToast } = useTaxi();
  const [ratingModalTrip, setRatingModalTrip] = useState(null);
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState('');

  const handleOpenRating = (trip) => {
    setRatingModalTrip(trip);
    setStars(trip.rating || 5);
    setComment(trip.reviewText || '');
  };

  const handleSaveRating = () => {
    if (!ratingModalTrip) return;
    submitRating(ratingModalTrip.id, stars, comment);
    setRatingModalTrip(null);
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem', minHeight: 'calc(100vh - 80px)' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <History size={26} color="#8b5cf6" /> Lịch Sử Cuốc Xe & Biên Nhận Hóa Đơn VAT
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#9ca3af', marginTop: '0.2rem' }}>
            Xem lại danh sách tất cả cuốc xe đã đi, tải hóa đơn GTGT điện tử hoặc đánh giá lại tài xế.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {tripHistory.map((trip) => (
          <div
            key={trip.id}
            className="glass-card"
            style={{ padding: '1.5rem', border: '1px solid rgba(255, 255, 255, 0.1)', transition: 'all 0.2s' }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '1rem', marginBottom: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#8b5cf6' }}>{trip.id}</span>
                  <span className="badge badge-emerald">✓ Hoàn thành</span>
                  <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>{trip.date}</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#9ca3af', marginTop: '0.2rem' }}>
                  Tài xế đón: <strong style={{ color: '#fff' }}>{trip.driverName}</strong> ({trip.licensePlate}) • {trip.vehicleName}
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#10b981' }}>
                  {formatVnd(trip.finalFare)}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#9ca3af' }}>Thanh toán: {trip.paymentMethod}</div>
              </div>
            </div>

            {/* Route Details */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem', fontSize: '0.88rem' }}>
              <div style={{ background: 'rgba(15,23,42,0.5)', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ color: '#3b82f6', fontWeight: 700, fontSize: '0.8rem', marginBottom: '0.2rem' }}>● ĐIỂM ĐÓN (PICKUP)</div>
                <div>{trip.pickup}</div>
              </div>

              <div style={{ background: 'rgba(15,23,42,0.5)', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ color: '#f43f5e', fontWeight: 700, fontSize: '0.8rem', marginBottom: '0.2rem' }}>● ĐIỂM ĐẾN (DESTINATION)</div>
                <div>{trip.dropoff}</div>
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {trip.rating ? (
                  <span className="badge badge-amber" style={{ fontSize: '0.82rem' }}>
                    ★ {trip.rating} Sao - "{trip.reviewText || 'Tốt'}"
                  </span>
                ) : (
                  <button
                    onClick={() => handleOpenRating(trip)}
                    style={{ padding: '0.4rem 0.85rem', background: 'rgba(245, 158, 11, 0.15)', border: '1px solid #f59e0b', color: '#fbbf24', borderRadius: '8px', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                  >
                    <Star size={14} /> Chấm Sao Đánh Giá
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => {
                    setInvoiceData(trip);
                    setInvoiceModalOpen(true);
                  }}
                  className="btn-secondary"
                  style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                >
                  <FileText size={15} /> Tải Hóa Đơn Điện Tử VAT
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* RATING MODAL */}
      {ratingModalTrip && (
        <div className="modal-overlay">
          <div className="glass-card" style={{ maxWidth: '440px', width: '100%', padding: '2rem', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Đánh Giá Tài Xế: {ratingModalTrip.driverName}
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#9ca3af', marginBottom: '1.25rem' }}>
              Chuyến xe ID {ratingModalTrip.id} - Biển số {ratingModalTrip.licensePlate}
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={34}
                  fill={star <= stars ? '#f59e0b' : 'none'}
                  color={star <= stars ? '#f59e0b' : '#6b7280'}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setStars(star)}
                />
              ))}
            </div>

            <textarea
              className="input-field"
              rows={3}
              placeholder="Viết nhận xét..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              style={{ marginBottom: '1.25rem', resize: 'none' }}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <button onClick={() => setRatingModalTrip(null)} className="btn-secondary">Hủy</button>
              <button onClick={handleSaveRating} className="btn-primary">Lưu Đánh Giá</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
