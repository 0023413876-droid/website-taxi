import React, { useState } from 'react';
import { useTaxi } from '../context/TaxiContext';
import { 
  DollarSign, PieChart, Receipt, PlusCircle, CheckCircle2, TrendingUp, 
  CreditCard, Wallet, Car, User, Calendar, FileText, ArrowDownRight, ArrowUpRight
} from 'lucide-react';
import { formatVnd } from '../utils/geoUtils';

export default function FinancePortal() {
  const { 
    shifts, settleShift, 
    expenses, addExpense, 
    drivers, 
    vehicles, 
    tripHistory,
    addToast 
  } = useTaxi();

  const [activeTab, setActiveTab] = useState('settlement'); // 'settlement' | 'commission' | 'expenses'

  // New Expense Form State
  const [expType, setExpType] = useState('Xăng dầu');
  const [expAmount, setExpAmount] = useState('250000');
  const [expVehId, setExpVehId] = useState(vehicles[0]?.id || '');
  const [expDriverId, setExpDriverId] = useState(drivers[0]?.id || '');
  const [expNote, setExpNote] = useState('');

  const handleAddExpenseSubmit = (e) => {
    e.preventDefault();
    if (!expAmount || Number(expAmount) <= 0) {
      addToast('Vui lòng nhập số tiền chi phí hợp lệ!', 'warning');
      return;
    }

    const veh = vehicles.find(v => v.id === expVehId);
    const drv = drivers.find(d => d.id === expDriverId);

    const newExp = {
      date: new Date().toISOString().split('T')[0],
      type: expType,
      amount: Number(expAmount),
      vehicleId: veh?.id || '',
      licensePlate: veh?.licensePlate || '',
      driverId: drv?.id || '',
      driverName: drv?.name || '',
      note: expNote || `Chi phí ${expType}`
    };

    addExpense(newExp);
    addToast(`Đã ghi nhận chi phí ${expType} ${formatVnd(Number(expAmount))} thành công!`, 'success');
    setExpNote('');
    setExpAmount('');
  };

  // Financial calculations
  const totalGrossRevenue = tripHistory.reduce((sum, t) => sum + (t.finalFare || t.fare || 0), 0) + 2050000;
  const totalExpensesAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalNetProfit = totalGrossRevenue - totalExpensesAmount;

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '1.5rem', color: '#fff' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0, background: 'linear-gradient(90deg, #10b981, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <DollarSign size={32} color="#10b981" /> Quản Lý Tài Chính & Chốt Sổ Cuối Ca
          </h1>
          <p style={{ color: '#9ca3af', margin: '0.25rem 0 0 0', fontSize: '0.9rem' }}>
            Đối soát tiền mặt & ví điện tử, tự động chia hoa hồng tài xế, quản lý chi phí phát sinh xăng dầu, BOT.
          </p>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', background: 'rgba(15, 23, 42, 0.7)', padding: '0.35rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.1)', gap: '0.5rem' }}>
          <button
            onClick={() => setActiveTab('settlement')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: activeTab === 'settlement' ? 'linear-gradient(135deg, #10b981, #059669)' : 'transparent',
              color: activeTab === 'settlement' ? '#fff' : '#9ca3af'
            }}
          >
            <Receipt size={16} /> Đối Soát Doanh Thu Ca
          </button>

          <button
            onClick={() => setActiveTab('commission')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: activeTab === 'commission' ? 'linear-gradient(135deg, #10b981, #059669)' : 'transparent',
              color: activeTab === 'commission' ? '#fff' : '#9ca3af'
            }}
          >
            <PieChart size={16} /> Hoa Hồng & Lương Ca
          </button>

          <button
            onClick={() => setActiveTab('expenses')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: activeTab === 'expenses' ? 'linear-gradient(135deg, #10b981, #059669)' : 'transparent',
              color: activeTab === 'expenses' ? '#fff' : '#9ca3af'
            }}
          >
            <CreditCard size={16} /> Chi Phí Phát Sinh trong Ca
          </button>
        </div>
      </div>

      {/* High Level Metrics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '1.25rem', borderRadius: '18px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ color: '#9ca3af', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={16} color="#10b981" /> Tổng Doanh Thu Cuốc Xe
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '0.3rem', color: '#10b981' }}>
            {formatVnd(totalGrossRevenue)}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#34d399', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
            <ArrowUpRight size={14} /> +18.4% so với hôm qua
          </div>
        </div>

        <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '1.25rem', borderRadius: '18px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ color: '#9ca3af', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ArrowDownRight size={16} color="#f43f5e" /> Tổng Chi Phí Vận Hành
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '0.3rem', color: '#f43f5e' }}>
            {formatVnd(totalExpensesAmount)}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.2rem' }}>
            Xăng dầu, BOT, sửa chữa nhỏ
          </div>
        </div>

        <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '1.25rem', borderRadius: '18px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ color: '#9ca3af', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Wallet size={16} color="#38bdf8" /> Lợi Nhuận Thực Cuối Ca
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '0.3rem', color: '#38bdf8' }}>
            {formatVnd(totalNetProfit)}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#38bdf8', marginTop: '0.2rem' }}>
            Đã trừ hoa hồng tài xế & chi phí
          </div>
        </div>
      </div>

      {/* TAB 1: SETTLEMENT BY SHIFT */}
      {activeTab === 'settlement' && (
        <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '1.5rem', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Receipt size={18} color="#10b981" /> Đối Soát Doanh Thu Chi Tiết Theo Ca Làm Việc
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {shifts.map((shf) => {
              const revA = shf.revenueA || 850000;
              const revB = shf.revenueB || 450000;
              const totalShiftRev = revA + revB;
              const cashRev = Math.round(totalShiftRev * 0.4);
              const digitalRev = totalShiftRev - cashRev;

              return (
                <div key={shf.id} style={{ background: 'rgba(15, 23, 42, 0.6)', borderRadius: '16px', padding: '1.25rem', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div>
                      <span className="badge badge-emerald" style={{ fontWeight: 800, fontSize: '0.9rem', marginRight: '0.75rem' }}>
                        Xe {shf.licensePlate}
                      </span>
                      <span style={{ fontSize: '0.85rem', color: '#9ca3af' }}>Mã ca: {shf.id} | Ngày: {shf.date}</span>
                    </div>

                    {shf.settled ? (
                      <span className="badge badge-emerald" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <CheckCircle2 size={14} /> Đã Chốt Sổ Ca
                      </span>
                    ) : (
                      <button 
                        className="btn-primary"
                        style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem' }}
                        onClick={() => settleShift(shf.id)}
                      >
                        ✓ Chốt Sổ Ca Ngay
                      </button>
                    )}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', background: 'rgba(255, 255, 255, 0.03)', padding: '1rem', borderRadius: '12px' }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>💵 Tiền Mặt Tài Xế Thu</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f59e0b', marginTop: '0.2rem' }}>
                        {formatVnd(cashRev)}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>💳 Khách Trả VNPAY / MoMo Web</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#38bdf8', marginTop: '0.2rem' }}>
                        {formatVnd(digitalRev)}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>💰 Tổng Doanh Thu Ca</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#10b981', marginTop: '0.2rem' }}>
                        {formatVnd(totalShiftRev)}
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: '#9ca3af', display: 'flex', gap: '1.5rem' }}>
                    <span>Tài xế Ca A: <b>{shf.driverAName}</b></span>
                    <span>Tài xế Ca B: <b>{shf.driverBName || 'N/A'}</b></span>
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: DRIVER SALARY & COMMISSION */}
      {activeTab === 'commission' && (
        <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '1.5rem', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PieChart size={18} color="#10b981" /> Bảng Tính Hoa Hồng & Thu Nhập Tài Xế (Tỷ Lệ 85% / 15%)
          </h3>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ background: 'rgba(15, 23, 42, 0.8)', color: '#9ca3af', textAlign: 'left' }}>
                  <th style={{ padding: '0.75rem 1rem' }}>Tài Xế</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Biển Số Xe</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Tổng Cuốc Chạy</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Doanh Thu Thô</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Phí Sàn Hãng (15%)</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Thu Nhập Thực Nhận (85%)</th>
                </tr>
              </thead>
              <tbody>
                {drivers.map((drv) => {
                  const gross = drv.tripsCount * 120000;
                  const fee = Math.round(gross * 0.15);
                  const netSalary = gross - fee;

                  return (
                    <tr key={drv.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                      <td style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>{drv.name}</td>
                      <td style={{ padding: '0.85rem 1rem', color: '#38bdf8' }}>{drv.licensePlate}</td>
                      <td style={{ padding: '0.85rem 1rem' }}>{drv.tripsCount} cuốc</td>
                      <td style={{ padding: '0.85rem 1rem', color: '#9ca3af' }}>{formatVnd(gross)}</td>
                      <td style={{ padding: '0.85rem 1rem', color: '#f43f5e' }}>-{formatVnd(fee)}</td>
                      <td style={{ padding: '0.85rem 1rem', color: '#10b981', fontWeight: 800 }}>{formatVnd(netSalary)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: EXPENSES LOG & ADD EXPENSE */}
      {activeTab === 'expenses' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '1.5rem' }}>
          
          {/* Expenses Log Table */}
          <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '1.5rem', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CreditCard size={18} color="#f43f5e" /> Danh Sách Chi Phí Phát Sinh Trong Ca
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {expenses.map((exp) => (
                <div key={exp.id} style={{ background: 'rgba(15, 23, 42, 0.6)', borderRadius: '12px', padding: '1rem', border: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="badge badge-rose">{exp.type}</span>
                      <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{exp.licensePlate}</span>
                      <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>— {exp.driverName}</span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#9ca3af', marginTop: '0.3rem' }}>
                      {exp.note} | Ngày: {exp.date}
                    </div>
                  </div>

                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f43f5e' }}>
                    -{formatVnd(exp.amount)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Add Expense Form */}
          <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '1.5rem', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.08)', height: 'fit-content' }}>
            <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PlusCircle size={18} color="#10b981" /> Nhập Chi Phí Phát Sinh Mới
            </h3>

            <form onSubmit={handleAddExpenseSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#9ca3af', marginBottom: '0.4rem' }}>Loại Chi Phí</label>
                <select className="input-field" value={expType} onChange={(e) => setExpType(e.target.value)} style={{ width: '100%' }}>
                  <option value="Xăng dầu">⛽ Xăng dầu</option>
                  <option value="Phí cầu đường (BOT)">🛣️ Phí cầu đường (BOT)</option>
                  <option value="Sửa chữa nhỏ">🔧 Sửa chữa nhỏ / Vá lốp</option>
                  <option value="Rửa xe">🧼 Rửa xe</option>
                  <option value="Khác">📦 Khác</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#9ca3af', marginBottom: '0.4rem' }}>Số Tiền (VNĐ)</label>
                <input 
                  type="number" 
                  className="input-field"
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  placeholder="250000"
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#9ca3af', marginBottom: '0.4rem' }}>Xe Liên Quan</label>
                <select className="input-field" value={expVehId} onChange={(e) => setExpVehId(e.target.value)} style={{ width: '100%' }}>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.licensePlate} — {v.model}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#9ca3af', marginBottom: '0.4rem' }}>Tài Xế Thực Hiện</label>
                <select className="input-field" value={expDriverId} onChange={(e) => setExpDriverId(e.target.value)} style={{ width: '100%' }}>
                  {drivers.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#9ca3af', marginBottom: '0.4rem' }}>Ghi Chú Hóa Đơn / Địa Điểm</label>
                <input 
                  type="text" 
                  className="input-field"
                  value={expNote}
                  onChange={(e) => setExpNote(e.target.value)}
                  placeholder="VD: Đổ 20L xăng tại Cây xăng Q.1"
                  style={{ width: '100%' }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}>
                + Ghi Nhận Chi Phí
              </button>
            </form>
          </div>

        </div>
      )}

    </div>
  );
}
