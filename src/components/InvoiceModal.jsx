import React from 'react';
import { useTaxi } from '../context/TaxiContext';
import { FileText, Download, Mail, CheckCircle, X, Printer, ShieldCheck } from 'lucide-react';
import { formatVnd } from '../utils/geoUtils';

export default function InvoiceModal() {
  const { invoiceModalOpen, setInvoiceModalOpen, invoiceData, addToast } = useTaxi();

  if (!invoiceModalOpen || !invoiceData) return null;

  const handleDownload = () => {
    addToast(`Đã tải xuống Hóa đơn Điện tử E-Invoice PDF (${invoiceData.id}.pdf)`, 'success');
  };

  const handleSendEmail = () => {
    addToast(`Đã gửi Hóa đơn điện tử VAT về Email: ${invoiceData.customerName || 'khachhang@gmail.com'}`, 'success');
  };

  const subtotal = invoiceData.fare || 0;
  const vatAmount = Math.round(subtotal * 0.08); // 8% VAT
  const totalWithVat = subtotal + vatAmount;

  return (
    <div className="modal-overlay">
      <div
        className="glass-card"
        style={{
          maxWidth: '560px',
          width: '100%',
          padding: '2.5rem',
          position: 'relative',
          background: '#ffffff',
          color: '#1e293b',
          borderRadius: '16px',
          boxShadow: '0 25px 60px rgba(0,0,0,0.6)'
        }}
      >
        <button
          onClick={() => setInvoiceModalOpen(false)}
          style={{ position: 'absolute', top: '16px', right: '16px', background: '#f1f5f9', border: 'none', color: '#64748b', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
        >
          <X size={18} />
        </button>

        {/* E-Invoice Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '1.25rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '52px', height: '52px', background: '#ffffff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #cbd5e1', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', overflow: 'hidden', flexShrink: 0 }}>
              <img src="/logo.jpg" alt="Taxi Tự Do Logo" style={{ width: '85%', height: '85%', objectFit: 'contain' }} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>HÓA ĐƠN ĐIỆN TỬ GTGT</h2>
              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1e3a8a' }}>CÔNG TY CỔ PHẦN TAXI TỰ DO</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Mã số thuế: 0318899221 - Ký hiệu: C26T-TAXITUDO</div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 700, color: '#10b981', fontSize: '1rem' }}>{invoiceData.id}</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Ngày: {invoiceData.date}</div>
          </div>
        </div>

        {/* Customer & Trip Details */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem', fontSize: '0.85rem' }}>
          <div>
            <div style={{ fontWeight: 600, color: '#475569' }}>Khách hàng:</div>
            <div style={{ fontWeight: 700 }}>{invoiceData.customerName}</div>
            <div>SĐT: {invoiceData.customerPhone}</div>
          </div>
          <div>
            <div style={{ fontWeight: 600, color: '#475569' }}>Tài xế đón:</div>
            <div style={{ fontWeight: 700 }}>{invoiceData.driverName} ({invoiceData.licensePlate})</div>
            <div>Loại xe: {invoiceData.vehicleName}</div>
          </div>
        </div>

        {/* Route Details */}
        <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '10px', marginBottom: '1.25rem', fontSize: '0.85rem' }}>
          <div style={{ marginBottom: '0.35rem' }}>
            <span style={{ color: '#3b82f6', fontWeight: 700 }}>● Điểm đón:</span> {invoiceData.pickup}
          </div>
          <div>
            <span style={{ color: '#f43f5e', fontWeight: 700 }}>● Điểm đến:</span> {invoiceData.dropoff}
          </div>
          <div style={{ marginTop: '0.5rem', fontSize: '0.78rem', color: '#64748b' }}>
            Quãng đường: {invoiceData.distanceKm} km • Phương thức: {invoiceData.paymentMethod}
          </div>
        </div>

        {/* Line Items Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1.25rem', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #cbd5e1', textAlign: 'left' }}>
              <th style={{ padding: '0.5rem' }}>Nội dung</th>
              <th style={{ padding: '0.5rem', textAlign: 'right' }}>Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
              <td style={{ padding: '0.5rem' }}>Cước di chuyển thực tế ({invoiceData.distanceKm} km)</td>
              <td style={{ padding: '0.5rem', textAlign: 'right' }}>{formatVnd(subtotal)}</td>
            </tr>
            {invoiceData.voucherApplied !== 'Không' && (
              <tr style={{ borderBottom: '1px solid #f1f5f9', color: '#10b981' }}>
                <td style={{ padding: '0.5rem' }}>Khuyến mãi Voucher áp dụng</td>
                <td style={{ padding: '0.5rem', textAlign: 'right' }}>-{invoiceData.voucherApplied}</td>
              </tr>
            )}
            <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
              <td style={{ padding: '0.5rem' }}>Thuế GTGT (VAT 8%)</td>
              <td style={{ padding: '0.5rem', textAlign: 'right' }}>{formatVnd(vatAmount)}</td>
            </tr>
            <tr style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>
              <td style={{ padding: '0.75rem 0.5rem' }}>TỔNG CỘNG THANH TOÁN:</td>
              <td style={{ padding: '0.75rem 0.5rem', textAlign: 'right', color: '#10b981' }}>
                {formatVnd(totalWithVat)}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Stamp footer */}
        <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', background: '#f0fdf4', border: '1px dashed #22c55e', padding: '0.75rem', borderRadius: '10px', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#15803d', fontSize: '0.82rem', fontWeight: 600 }}>
            <ShieldCheck size={20} /> Hóa đơn điện tử có chữ ký số hợp lệ theo Nghị định 123/2020/NĐ-CP
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <button onClick={handleDownload} className="btn-secondary" style={{ color: '#0f172a', borderColor: '#cbd5e1' }}>
            <Download size={16} /> Tải PDF
          </button>
          <button onClick={handleSendEmail} className="btn-primary">
            <Mail size={16} /> Gửi Email VAT
          </button>
        </div>
      </div>
    </div>
  );
}
