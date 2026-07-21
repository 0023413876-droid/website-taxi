import React, { useState } from 'react';
import { useTaxi } from '../context/TaxiContext';
import { 
  Car, Users, Calendar, AlertTriangle, CheckCircle, Clock, ShieldCheck, 
  Wrench, Gauge, MapPin, Plus, FileText, Activity, ArrowRight, DollarSign
} from 'lucide-react';
import { formatVnd } from '../utils/geoUtils';
import MapView from '../components/MapView';

export default function FleetShift() {
  const { 
    vehicles, setVehicles, 
    drivers, 
    shifts, addShift, 
    expenses, addExpense,
    addToast 
  } = useTaxi();

  const [activeTab, setActiveTab] = useState('shifts'); // 'shifts' | 'maintenance' | 'gps'

  // Form states for new shift
  const [newVehicleId, setNewVehicleId] = useState(vehicles[0]?.id || '');
  const [newDriverA, setNewDriverA] = useState(drivers[0]?.id || '');
  const [newDriverB, setNewDriverB] = useState(drivers[1]?.id || '');
  const [newShiftAStart, setNewShiftAStart] = useState('06:00');
  const [newShiftAEnd, setNewShiftAEnd] = useState('18:00');
  const [newKmStart, setNewKmStart] = useState('87420');

  // Form state for Odometer Update
  const [selectedVehId, setSelectedVehId] = useState('');
  const [updateKmVal, setUpdateKmVal] = useState('');

  const handleCreateShift = (e) => {
    e.preventDefault();
    const veh = vehicles.find(v => v.id === newVehicleId);
    const drvAObj = drivers.find(d => d.id === newDriverA);
    const drvBObj = drivers.find(d => d.id === newDriverB);

    if (!veh || !drvAObj) {
      addToast('Vui lòng chọn xe và tài xế ca chính!', 'warning');
      return;
    }

    const shiftData = {
      date: new Date().toISOString().split('T')[0],
      vehicleId: veh.id,
      licensePlate: veh.licensePlate,
      driverAId: drvAObj.id,
      driverAName: drvAObj.name,
      shiftAStart: newShiftAStart,
      shiftAEnd: newShiftAEnd,
      kmStart: Number(newKmStart) || veh.totalKm,
      kmEnd: Number(newKmStart) || veh.totalKm,
      kmDriven: 0,
      driverBId: drvBObj ? drvBObj.id : null,
      driverBName: drvBObj ? drvBObj.name : '',
      shiftBStart: '18:00',
      shiftBEnd: '06:00',
      settled: false,
      revenueA: 0,
      revenueB: 0
    };

    addShift(shiftData);
    addToast(`Đã phân ca làm việc thành công cho xe ${veh.licensePlate}!`, 'success');
  };

  const handleUpdateKm = (vehId) => {
    if (!updateKmVal) return;
    const kmNum = Number(updateKmVal);
    setVehicles(prev => prev.map(v => {
      if (v.id === vehId) {
        return { ...v, totalKm: kmNum };
      }
      return v;
    }));
    addToast(`Đã cập nhật công-tơ-mét xe thành ${kmNum.toLocaleString()} km!`, 'success');
    setSelectedVehId('');
    setUpdateKmVal('');
  };

  // Maintenance alert helpers
  const getExpiryWarning = (dateStr) => {
    if (!dateStr) return null;
    const expDate = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.ceil((expDate - now) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { status: 'expired', msg: 'Đã hết hạn!' };
    if (diffDays <= 30) return { status: 'warning', msg: `Còn ${diffDays} ngày` };
    return { status: 'ok', msg: `Hạn ${dateStr}` };
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '1.5rem', color: '#fff' }}>
      
      {/* Page Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0, background: 'linear-gradient(90deg, #0ea5e9, #38bdf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Car size={32} color="#0ea5e9" /> Quản Lý Đội Xe & Ca Làm Việc
          </h1>
          <p style={{ color: '#9ca3af', margin: '0.25rem 0 0 0', fontSize: '0.9rem' }}>
            Kiểm soát tài sản, giao nhận ca tài xế, theo dõi công-tơ-mét & cảnh báo bảo dưỡng định kỳ.
          </p>
        </div>

        {/* Tab Switchers */}
        <div style={{ display: 'flex', background: 'rgba(15, 23, 42, 0.7)', padding: '0.35rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.1)', gap: '0.5rem' }}>
          <button
            onClick={() => setActiveTab('shifts')}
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
              background: activeTab === 'shifts' ? 'linear-gradient(135deg, #0ea5e9, #0284c7)' : 'transparent',
              color: activeTab === 'shifts' ? '#fff' : '#9ca3af'
            }}
          >
            <Users size={16} /> Phân Ca & Giao Xe
          </button>

          <button
            onClick={() => setActiveTab('maintenance')}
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
              background: activeTab === 'maintenance' ? 'linear-gradient(135deg, #0ea5e9, #0284c7)' : 'transparent',
              color: activeTab === 'maintenance' ? '#fff' : '#9ca3af'
            }}
          >
            <Wrench size={16} /> Chỉ Số Km & Bảo Dưỡng
          </button>

          <button
            onClick={() => setActiveTab('gps')}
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
              background: activeTab === 'gps' ? 'linear-gradient(135deg, #0ea5e9, #0284c7)' : 'transparent',
              color: activeTab === 'gps' ? '#fff' : '#9ca3af'
            }}
          >
            <Activity size={16} /> Giám Sát GPS Hành Trình
          </button>
        </div>
      </div>

      {/* Overview Stats Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '1.2rem', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ color: '#9ca3af', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Car size={16} color="#38bdf8" /> Tổng Số Xe Đội
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '0.3rem', color: '#38bdf8' }}>{vehicles.length} Xe</div>
          <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '0.2rem' }}>100% Hoạt động tốt</div>
        </div>

        <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '1.2rem', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ color: '#9ca3af', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={16} color="#f59e0b" /> Ca Đang Chạy Hôm Nay
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '0.3rem', color: '#f59e0b' }}>{shifts.length} Ca</div>
          <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.2rem' }}>Bàn giao lúc 06:00 & 18:00</div>
        </div>

        <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '1.2rem', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ color: '#9ca3af', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Wrench size={16} color="#f43f5e" /> Cảnh Báo Bảo Dưỡng / Đăng Kiểm
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '0.3rem', color: '#f43f5e' }}>
            {vehicles.filter(v => (v.nextMaintenanceKm - v.totalKm <= 3000)).length} Cảnh báo
          </div>
          <div style={{ fontSize: '0.75rem', color: '#f43f5e', marginTop: '0.2rem' }}>Cần sắp xếp bảo dưỡng ngay</div>
        </div>
      </div>

      {/* TAB 1: SHIFTS ASSIGNMENT */}
      {activeTab === 'shifts' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '1.5rem' }}>
          
          {/* Shifts List Table */}
          <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '1.5rem', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={18} color="#0ea5e9" /> Bảng Phân Ca & Giao Nhận Xe Trong Ngày
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {shifts.map((shf) => (
                <div key={shf.id} style={{ background: 'rgba(15, 23, 42, 0.6)', borderRadius: '14px', padding: '1.2rem', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span className="badge badge-sky" style={{ fontWeight: 800, fontSize: '0.9rem' }}>{shf.licensePlate}</span>
                      <span style={{ fontSize: '0.85rem', color: '#9ca3af' }}>Mã ca: {shf.id} | Ngày: {shf.date}</span>
                    </div>
                    <span className={`badge ${shf.settled ? 'badge-emerald' : 'badge-amber'}`}>
                      {shf.settled ? '✓ Đã Chốt Sổ Ca' : '⏱️ Đang Chạy Ca'}
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(255, 255, 255, 0.03)', padding: '1rem', borderRadius: '10px' }}>
                    {/* Shift A */}
                    <div>
                      <div style={{ fontSize: '0.78rem', color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase' }}>
                        ☀️ Ca Ngày (06:00 - 18:00)
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem', marginTop: '0.2rem' }}>{shf.driverAName}</div>
                      <div style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.2rem' }}>
                        Doanh thu: <span style={{ color: '#10b981', fontWeight: 700 }}>{formatVnd(shf.revenueA || 0)}</span>
                      </div>
                    </div>

                    {/* Shift B */}
                    <div>
                      <div style={{ fontSize: '0.78rem', color: '#f59e0b', fontWeight: 700, textTransform: 'uppercase' }}>
                        🌙 Ca Đêm (18:00 - 06:00)
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem', marginTop: '0.2rem' }}>
                        {shf.driverBName || <span style={{ color: '#f43f5e' }}>Chưa bàn giao</span>}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.2rem' }}>
                        Doanh thu: <span style={{ color: '#10b981', fontWeight: 700 }}>{formatVnd(shf.revenueB || 0)}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', fontSize: '0.8rem', color: '#9ca3af' }}>
                    <span>Km đầu ca: <b>{shf.kmStart.toLocaleString()} km</b></span>
                    <span>Km hiện tại: <b>{shf.kmEnd.toLocaleString()} km</b></span>
                    <span>Quãng đường: <b style={{ color: '#38bdf8' }}>+{shf.kmDriven} km</b></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form Create New Shift */}
          <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '1.5rem', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.08)', height: 'fit-content' }}>
            <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={18} color="#10b981" /> Phân Ca & Giao Nhận Xe Mới
            </h3>

            <form onSubmit={handleCreateShift} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#9ca3af', marginBottom: '0.4rem' }}>Chọn Xe Bàn Giao</label>
                <select 
                  className="input-field"
                  value={newVehicleId}
                  onChange={(e) => setNewVehicleId(e.target.value)}
                  style={{ width: '100%' }}
                >
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.licensePlate} — {v.model}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#9ca3af', marginBottom: '0.4rem' }}>Tài Xế Ca A (Ca Ngày 06:00-18:00)</label>
                <select 
                  className="input-field"
                  value={newDriverA}
                  onChange={(e) => setNewDriverA(e.target.value)}
                  style={{ width: '100%' }}
                >
                  {drivers.map(d => (
                    <option key={d.id} value={d.id}>{d.name} ({d.phone})</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#9ca3af', marginBottom: '0.4rem' }}>Tài Xế Ca B (Ca Đêm 18:00-06:00)</label>
                <select 
                  className="input-field"
                  value={newDriverB}
                  onChange={(e) => setNewDriverB(e.target.value)}
                  style={{ width: '100%' }}
                >
                  <option value="">-- Chọn tài xế nhận ca B --</option>
                  {drivers.map(d => (
                    <option key={d.id} value={d.id}>{d.name} ({d.phone})</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#9ca3af', marginBottom: '0.4rem' }}>Số Km Công-Tơ-Mét Đầu Ca</label>
                <input 
                  type="number"
                  className="input-field"
                  value={newKmStart}
                  onChange={(e) => setNewKmStart(e.target.value)}
                  placeholder="87420"
                  style={{ width: '100%' }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}>
                ✓ Tạo Ca & Bàn Giao Xe
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: MAINTENANCE & ODOMETER */}
      {activeTab === 'maintenance' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '1.5rem', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Wrench size={18} color="#38bdf8" /> Quản Lý Công-Tơ-Mét & Hạn Đăng Kiểm / Bảo Hiểm Xe
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
              {vehicles.map((veh) => {
                const regExp = getExpiryWarning(veh.registrationExpiry);
                const insExp = getExpiryWarning(veh.insuranceExpiry);
                const kmLeftForMaint = veh.nextMaintenanceKm - veh.totalKm;
                const percentMaint = Math.min(100, Math.max(0, ((veh.totalKm - veh.lastMaintenanceKm) / (veh.nextMaintenanceKm - veh.lastMaintenanceKm)) * 100));

                return (
                  <div key={veh.id} style={{ background: 'rgba(15, 23, 42, 0.7)', borderRadius: '16px', padding: '1.25rem', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                    
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#38bdf8' }}>{veh.licensePlate}</div>
                        <div style={{ fontSize: '0.85rem', color: '#9ca3af' }}>{veh.model}</div>
                      </div>
                      <span className="badge badge-emerald">Hoạt động</span>
                    </div>

                    {/* Total Km & Update Button */}
                    <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '0.85rem', borderRadius: '12px', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Công-tơ-mét hiện tại</div>
                        <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#fff' }}>{veh.totalKm.toLocaleString()} km</div>
                      </div>
                      
                      {selectedVehId === veh.id ? (
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <input 
                            type="number" 
                            className="input-field" 
                            style={{ width: '100px', padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}
                            placeholder="Số km mới"
                            value={updateKmVal}
                            onChange={(e) => setUpdateKmVal(e.target.value)}
                          />
                          <button className="btn-primary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }} onClick={() => handleUpdateKm(veh.id)}>Lưu</button>
                        </div>
                      ) : (
                        <button className="btn-secondary" style={{ fontSize: '0.78rem', padding: '0.4rem 0.75rem' }} onClick={() => { setSelectedVehId(veh.id); setUpdateKmVal(veh.totalKm); }}>
                          Cập nhật km
                        </button>
                      )}
                    </div>

                    {/* Maintenance Progress Bar */}
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#9ca3af', marginBottom: '0.3rem' }}>
                        <span>Tiến trình đến bảo dưỡng tiếp:</span>
                        <span style={{ color: kmLeftForMaint <= 2000 ? '#f43f5e' : '#34d399', fontWeight: 700 }}>
                          Còn {kmLeftForMaint.toLocaleString()} km
                        </span>
                      </div>
                      <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${percentMaint}%`, height: '100%', background: percentMaint >= 85 ? 'linear-gradient(90deg, #f59e0b, #f43f5e)' : 'linear-gradient(90deg, #10b981, #38bdf8)', transition: 'width 0.3s' }} />
                      </div>
                    </div>

                    {/* Expiry Alerts Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.8rem' }}>
                      <div style={{ background: regExp.status === 'warning' ? 'rgba(244, 63, 94, 0.1)' : 'rgba(255, 255, 255, 0.03)', padding: '0.6rem', borderRadius: '8px', border: regExp.status === 'warning' ? '1px solid rgba(244, 63, 94, 0.3)' : '1px solid transparent' }}>
                        <div style={{ color: '#9ca3af', fontSize: '0.72rem' }}>📋 Hạn Đăng Kiểm</div>
                        <div style={{ fontWeight: 600, marginTop: '0.1rem', color: regExp.status === 'warning' ? '#f43f5e' : '#fff' }}>
                          {regExp.msg}
                        </div>
                      </div>

                      <div style={{ background: insExp.status === 'warning' ? 'rgba(244, 63, 94, 0.1)' : 'rgba(255, 255, 255, 0.03)', padding: '0.6rem', borderRadius: '8px', border: insExp.status === 'warning' ? '1px solid rgba(244, 63, 94, 0.3)' : '1px solid transparent' }}>
                        <div style={{ color: '#9ca3af', fontSize: '0.72rem' }}>🛡️ Hạn Bảo Hiểm Xe</div>
                        <div style={{ fontWeight: 600, marginTop: '0.1rem', color: insExp.status === 'warning' ? '#f43f5e' : '#fff' }}>
                          {insExp.msg}
                        </div>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LIVE GPS TRACKING */}
      {activeTab === 'gps' && (
        <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '1.5rem', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={18} color="#10b981" /> Bản Đồ Giám Sát Hành Trình GPS Thực Tế
          </h3>

          <div style={{ height: '500px', borderRadius: '16px', overflow: 'hidden' }}>
            <MapView 
              drivers={drivers}
              activeDriver={drivers[0]}
              pickupCoords={[10.8184, 106.6588]}
              dropoffCoords={[10.7725, 106.6980]}
            />
          </div>
        </div>
      )}

    </div>
  );
}
