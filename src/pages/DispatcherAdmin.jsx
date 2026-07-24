import React, { useState, useEffect } from 'react';
import { useTaxi } from '../context/TaxiContext';
import { VEHICLE_TYPES } from '../data/vehicleTypes';
import { PRESET_LOCATIONS } from '../data/mockData';
import { 
  PhoneCall, Users, ShieldAlert, Zap, TrendingUp, CheckCircle, XCircle, 
  Lock, Unlock, PlusCircle, Search, Sliders, DollarSign, Award, MapPin, Eye, FileText,
  Activity, Radio, Sparkles, Navigation, Clock, ShieldCheck, Phone, Wrench, ShieldX, Check, AlertTriangle, Layers, Calendar, CreditCard
} from 'lucide-react';
import { formatVnd } from '../utils/geoUtils';
import MapView from '../components/MapView';

export default function DispatcherAdmin() {
  const {
    drivers,
    setDrivers,
    pendingDrivers,
    approveDriverApp,
    rejectDriverApp,
    toggleLockDriver,
    surgeConfig, setSurgeConfig,
    vouchers, setVouchers,
    tripHistory,
    dispatchHotlineOrder,
    incomingCall, setIncomingCall,
    addToast,
    pricingConfig, setPricingConfig,
    shifts, settleShift, addShift,
    expenses, addExpense,
    vehicles,
    rideState,
    activeDriver,
    driverCurrentCoords,
    currentRideId,
    rideProgressEta,
    distanceKm,
    etaMins,
    baseFare,
    discountAmount,
    finalFare,
    pickupLocation,
    dropoffLocation,
    cancelRide
  } = useTaxi();

  // Simulated VoIP state
  const [voipActive, setVoipActive] = useState(false);
  const [callerDetails, setCallerDetails] = useState(null);

  // Map Filter status state
  const [mapStatusFilter, setMapStatusFilter] = useState('all'); // 'all' | 'online' | 'busy' | 'offline'

  // Hotline form states
  const [hotlinePhone, setHotlinePhone] = useState('0988 333 444');
  const [hotlineName, setHotlineName] = useState('Anh Tuấn (Khách Thân Thiết)');
  const [hotlinePickup, setHotlinePickup] = useState(PRESET_LOCATIONS[0].name);
  const [hotlineDropoff, setHotlineDropoff] = useState(PRESET_LOCATIONS[1].name);
  const [hotlineVehicle, setHotlineVehicle] = useState(VEHICLE_TYPES[0].id);
  const [manualDriverId, setManualDriverId] = useState('');

  // Voucher Creation Form
  const [newVoucherCode, setNewVoucherCode] = useState('');
  const [newVoucherDiscount, setNewVoucherDiscount] = useState(30000);

  // Expense Form States
  const [expenseType, setExpenseType] = useState('Xăng dầu');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseVehicle, setExpenseVehicle] = useState(vehicles[0]?.licensePlate || '');
  const [expenseDriver, setExpenseDriver] = useState(drivers[0]?.name || '');
  const [expenseNote, setExpenseNote] = useState('');

  // Document modal preview
  const [previewDoc, setPreviewDoc] = useState(null);

  // Local pricing form states
  const [openingFareInput, setOpeningFareInput] = useState(pricingConfig.openingFare);
  const [pricePerKmInput, setPricePerKmInput] = useState(pricingConfig.pricePerKm.car_4s);

  // Setup initial values
  useEffect(() => {
    if (pricingConfig) {
      setOpeningFareInput(pricingConfig.openingFare);
      setPricePerKmInput(pricingConfig.pricePerKm.car_4s);
    }
  }, [pricingConfig]);

  // Handle Dispatch from Hotline
  const handleDispatch = (e) => {
    e.preventDefault();
    if (!hotlinePhone || !hotlinePickup || !hotlineDropoff) {
      addToast('Vui lòng nhập đầy đủ thông tin hotline!', 'warning');
      return;
    }
    dispatchHotlineOrder(hotlinePhone, hotlineName, hotlinePickup, hotlineDropoff, hotlineVehicle, manualDriverId || null);
    addToast(`⚡ Đã phát lệnh điều xe thành công cho ${hotlineName}!`, 'success');
  };

  // VoIP call simulations
  const triggerSimulatedCall = () => {
    const caller = {
      phone: '0988 333 444',
      name: 'Anh Tuấn (Khách Thân Thiết - VIP)',
      tripsCount: 14,
      frequentLocations: ['Sân bay Quốc tế Tân Sơn Nhất', 'Tòa nhà Landmark 81'],
      recentTrips: [
        { date: '19/07/2026', route: 'Chợ Bến Thành ➔ Sân Bay TSN', fare: '110.000đ' },
        { date: '12/07/2026', route: 'Landmark 81 ➔ Dinh Độc Lập', fare: '85.000đ' }
      ]
    };
    setIncomingCall(caller);
    addToast('📞 Cuộc gọi Hotline mới từ 0988 333 444 đang đổ chuông!', 'info');
  };

  const handleAcceptVoipCall = () => {
    if (incomingCall) {
      setHotlinePhone(incomingCall.phone);
      setHotlineName(incomingCall.name);
      setHotlinePickup(PRESET_LOCATIONS[0].name);
      setHotlineDropoff(PRESET_LOCATIONS[1].name);
      setIncomingCall(null);
      addToast('Đã bắt máy! Thông tin khách hàng đã được tự động điền vào form tạo chuyến.', 'success');
    }
  };

  // Handle Voucher Create
  const handleCreateVoucher = (e) => {
    e.preventDefault();
    if (!newVoucherCode) return;
    const v = {
      code: newVoucherCode.toUpperCase(),
      title: `Khuyến mãi ${formatVnd(newVoucherDiscount)}`,
      discountAmount: Number(newVoucherDiscount),
      minFare: 50000,
      expiry: '31/12/2026',
      active: true
    };
    setVouchers((prev) => [v, ...prev]);
    setNewVoucherCode('');
    addToast(`Đã tạo chiến dịch Voucher mới: ${v.code}!`, 'success');
  };

  // Handle Settle Shift
  const handleSettleShift = (shiftId) => {
    settleShift(shiftId);
  };

  // Handle Expense Create
  const handleAddExpense = (e) => {
    e.preventDefault();
    if (!expenseAmount || isNaN(expenseAmount)) {
      addToast('Vui lòng nhập số tiền chi phí hợp lệ!', 'warning');
      return;
    }
    const newExp = {
      date: new Date().toISOString().slice(0, 10),
      type: expenseType,
      amount: Number(expenseAmount),
      licensePlate: expenseVehicle,
      driverName: expenseDriver,
      note: expenseNote
    };
    addExpense(newExp);
    setExpenseAmount('');
    setExpenseNote('');
    addToast('Đã lưu chi phí mới vào hệ thống quản lý tài chính!', 'success');
  };

  // Apply local pricing configuration changes to global context pricingConfig
  const applyPricingChanges = () => {
    setPricingConfig(prev => ({
      ...prev,
      openingFare: Number(openingFareInput),
      pricePerKm: {
        ...prev.pricePerKm,
        car_4s: Number(pricePerKmInput),
        car_7s: Math.round(Number(pricePerKmInput) * 1.2),
        car_luxury: Math.round(Number(pricePerKmInput) * 1.8),
        car_eco: Math.round(Number(pricePerKmInput) * 0.95),
        bike_eco: Math.round(Number(pricePerKmInput) * 0.5)
      }
    }));
    addToast('Đã cập nhật hệ thống giá cước mới cho toàn bộ ứng dụng!', 'success');
  };

  // Status Counts
  const countOnline = drivers.filter(d => d.status === 'online').length;
  const countBusy = drivers.filter(d => d.status === 'busy').length;
  const countOffline = drivers.filter(d => d.status === 'offline').length;

  // Filtered drivers to show on Map
  const mapFilteredDrivers = mapStatusFilter === 'all' 
    ? drivers 
    : drivers.filter(d => d.status === mapStatusFilter);

  // Financial Analytics Calculations
  const completedTripsList = tripHistory.filter(t => t.status === 'completed');
  const revenueFromTrips = completedTripsList.reduce((sum, t) => sum + (t.finalFare || 0), 0);
  const baseRevenue = 4250000; // Mock historical revenue base
  const totalRevenue = revenueFromTrips + baseRevenue;

  const totalExpense = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const netProfit = totalRevenue - totalExpense;

  return (
    <div style={{ background: '#090d16', color: '#f3f4f6', minHeight: 'calc(100vh - 64px)', padding: '1.25rem' }}>
      
      {/* VOIP POP-UP INCOMING CALL */}
      {incomingCall && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(5, 5, 10, 0.85)', backdropFilter: 'blur(8px)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass-card" style={{ border: '2px solid #6366f1', padding: '2rem', maxWidth: '480px', width: '100%', boxShadow: '0 0 50px rgba(99, 102, 241, 0.4)', textAlign: 'center', color: '#fff', borderRadius: '24px' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', margin: '0 auto 1.25rem auto', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'pulse 1.5s infinite' }}>
              <PhoneCall size={38} color="#fff" />
            </div>
            
            <span className="badge badge-sky" style={{ marginBottom: '0.5rem', background: '#38bdf8', color: '#0f172a', padding: '0.25rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700 }}>📞 TỔNG ĐÀI ĐỔ CHUÔNG</span>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0.3rem 0' }}>{incomingCall.name}</h2>
            <div style={{ fontSize: '1.2rem', color: '#818cf8', fontWeight: 700, marginBottom: '1.25rem' }}>{incomingCall.phone}</div>

            {/* Customer Details Snippet */}
            <div style={{ background: 'rgba(255, 255, 255, 0.04)', borderRadius: '16px', padding: '1rem', textAlign: 'left', marginBottom: '1.5rem', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <div style={{ fontSize: '0.8rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.5rem', letterSpacing: '0.5px' }}>
                ⭐ Khách hàng VIP
              </div>
              <div style={{ fontSize: '0.85rem', marginBottom: '0.4rem' }}>• Số cuốc đã đi: <b>{incomingCall.tripsCount} chuyến</b></div>
              <div style={{ fontSize: '0.85rem', marginBottom: '0.6rem' }}>• Địa chỉ quen thuộc: <b>{incomingCall.frequentLocations.join(', ')}</b></div>
              <div style={{ fontSize: '0.78rem', color: '#9ca3af', marginBottom: '0.2rem' }}>Chuyến gần nhất:</div>
              {incomingCall.recentTrips.map((t, idx) => (
                <div key={idx} style={{ fontSize: '0.8rem', color: '#cbd5e1', background: 'rgba(0, 0, 0, 0.25)', padding: '0.4rem 0.6rem', borderRadius: '8px', marginBottom: '0.3rem', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  {t.date}: {t.route} ({t.fare})
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button 
                onClick={() => setIncomingCall(null)}
                style={{ flex: 1, padding: '0.8rem', borderRadius: '12px', background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.3)', color: '#f43f5e', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}
              >
                Từ Chối
              </button>
              <button 
                onClick={handleAcceptVoipCall}
                style={{ flex: 2, padding: '0.8rem', borderRadius: '12px', background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', color: '#fff', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)' }}
              >
                📞 Bắt Máy & Điều Xe
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DASHBOARD TOP HEADER SUMMARY */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', background: 'rgba(18, 24, 38, 0.6)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '16px', padding: '0.75rem 1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
          <div style={{ width: '46px', height: '46px', background: '#ffffff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.4)', border: '2px solid rgba(255,255,255,0.8)', overflow: 'hidden', flexShrink: 0 }}>
            <img src="/logo.jpg" alt="Taxi Tự Do Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div>
            <h2 style={{
              background: 'linear-gradient(135deg, #ffffff 30%, #818cf8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontSize: '1.25rem', fontWeight: 900, margin: 0
            }}>TAXI TỰ DO - Trung Tâm Điều Hành & Quản Trị</h2>
            <p style={{ fontSize: '0.78rem', color: '#9ca3af', margin: 0 }}>Giao diện hợp nhất dành cho Tổng đài viên và Quản lý đội xe TAXI TỰ DO</p>
          </div>
        </div>

        {/* Live Status Indicators */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10b981', padding: '0.35rem 0.75rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 600 }}>
            <span style={{ width: '6px', height: '6px', background: '#10b981', borderRadius: '50%', display: 'inline-block' }}></span>
            Xe Rảnh: <b>{countOnline}</b>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.3)', color: '#f43f5e', padding: '0.35rem 0.75rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 600 }}>
            <span style={{ width: '6px', height: '6px', background: '#f43f5e', borderRadius: '50%', display: 'inline-block' }}></span>
            Đang Chở: <b>{countBusy}</b>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(107, 114, 128, 0.12)', border: '1px solid rgba(107, 114, 128, 0.3)', color: '#9ca3af', padding: '0.35rem 0.75rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 600 }}>
            <span style={{ width: '6px', height: '6px', background: '#9ca3af', borderRadius: '50%', display: 'inline-block' }}></span>
            Offline: <b>{countOffline}</b>
          </span>
          
          {/* Simulator Trigger */}
          <button 
            onClick={triggerSimulatedCall}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', border: 'none', color: '#fff', padding: '0.45rem 1rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(99, 102, 241, 0.35)', marginLeft: '0.5rem' }}
          >
            <PhoneCall size={14} /> Giả Lập Hotline
          </button>
        </div>
      </div>

      {/* 3-COLUMN MAIN LAYOUT GRID */}
      <div className="admin-grid" style={{ display: 'grid', gridTemplateColumns: '410px 1fr 410px', gap: '1.25rem' }}>
        
        {/* ============================================================== */}
        {/* COLUMN 1: INTENT INTAKE & SETTINGS (LEFT)                      */}
        {/* ============================================================== */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* 1.1 VoIP call widget info / Caller list */}
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, textTransform: 'uppercase', color: '#818cf8', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <PhoneCall size={16} /> Thông Tin Cuộc Gọi Đến
            </h3>
            {incomingCall ? (
              <div style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.25)', padding: '0.75rem', borderRadius: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{incomingCall.name}</span>
                  <span style={{ fontSize: '0.75rem', color: '#818cf8', fontWeight: 600 }}>{incomingCall.phone}</span>
                </div>
                <button 
                  onClick={handleAcceptVoipCall} 
                  style={{ width: '100%', background: '#6366f1', border: 'none', color: '#fff', padding: '0.45rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  Nhận Thông Tin Khách Hàng
                </button>
              </div>
            ) : (
              <div style={{ color: '#9ca3af', fontSize: '0.8rem', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.04)', textAlign: 'center' }}>
                Không có cuộc gọi đang chờ bắt máy.
              </div>
            )}
          </div>

          {/* 1.2 Hotline Quick Booking form */}
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <span style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '0.35rem', borderRadius: '8px' }}>
                <Zap size={18} />
              </span>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>Tạo Chuyến Siêu Tốc (Hotline)</h3>
            </div>

            <form onSubmit={handleDispatch} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.25rem' }}>Số điện thoại hotline</label>
                <input 
                  type="text" 
                  value={hotlinePhone} 
                  onChange={(e) => setHotlinePhone(e.target.value)}
                  style={{ width: '100%', background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '0.5rem 0.75rem', color: '#fff', fontSize: '0.85rem' }} 
                  placeholder="Nhập SĐT khách hàng"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.25rem' }}>Tên khách hàng</label>
                <input 
                  type="text" 
                  value={hotlineName} 
                  onChange={(e) => setHotlineName(e.target.value)}
                  style={{ width: '100%', background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '0.5rem 0.75rem', color: '#fff', fontSize: '0.85rem' }} 
                  placeholder="Nhập tên"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.25rem' }}>Điểm đón</label>
                  <select 
                    value={hotlinePickup} 
                    onChange={(e) => setHotlinePickup(e.target.value)}
                    style={{ width: '100%', background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '0.5rem 0.75rem', color: '#fff', fontSize: '0.85rem' }}
                  >
                    {PRESET_LOCATIONS.map(loc => (
                      <option key={loc.id} value={loc.name}>{loc.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.25rem' }}>Điểm đến</label>
                  <select 
                    value={hotlineDropoff} 
                    onChange={(e) => setHotlineDropoff(e.target.value)}
                    style={{ width: '100%', background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '0.5rem 0.75rem', color: '#fff', fontSize: '0.85rem' }}
                  >
                    {PRESET_LOCATIONS.map(loc => (
                      <option key={loc.id} value={loc.name}>{loc.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.25rem' }}>Loại xe yêu cầu</label>
                <select 
                  value={hotlineVehicle} 
                  onChange={(e) => setHotlineVehicle(e.target.value)}
                  style={{ width: '100%', background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '0.5rem 0.75rem', color: '#fff', fontSize: '0.85rem' }}
                >
                  {VEHICLE_TYPES.map(vt => (
                    <option key={vt.id} value={vt.id}>{vt.icon} {vt.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.25rem' }}>Chỉ định tài xế rảnh</label>
                <select 
                  value={manualDriverId} 
                  onChange={(e) => setManualDriverId(e.target.value)}
                  style={{ width: '100%', background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '0.5rem 0.75rem', color: '#fff', fontSize: '0.85rem' }}
                >
                  <option value="">-- Hệ thống tự gán tài xế rảnh gần nhất --</option>
                  {drivers.filter(d => d.status === 'online').map(d => (
                    <option key={d.id} value={d.id}>🟢 {d.name} ({d.licensePlate})</option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.7rem', fontSize: '0.9rem', fontWeight: 800, marginTop: '0.25rem', boxShadow: '0 4px 15px rgba(16, 185, 129, 0.25)' }}>
                ⚡ Bấm Gán Xe Siêu Tốc (3s)
              </button>
            </form>
          </div>

          {/* 1.3 Pricing & Surcharges Config */}
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, textTransform: 'uppercase', color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <Sliders size={16} /> Cấu Hình Giá & Surge Surcharge
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', color: '#9ca3af', marginBottom: '0.25rem' }}>Mở cửa (VNĐ)</label>
                  <input 
                    type="number" 
                    value={openingFareInput} 
                    onChange={(e) => setOpeningFareInput(e.target.value)}
                    style={{ width: '100%', background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '0.45rem 0.6rem', color: '#fff', fontSize: '0.8rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', color: '#9ca3af', marginBottom: '0.25rem' }}>Giá/km 4 chỗ (VNĐ)</label>
                  <input 
                    type="number" 
                    value={pricePerKmInput} 
                    onChange={(e) => setPricePerKmInput(e.target.value)}
                    style={{ width: '100%', background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '0.45rem 0.6rem', color: '#fff', fontSize: '0.8rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.25rem' }}>
                  <span>Hệ số nhân cước Surge:</span>
                  <span style={{ color: '#f59e0b', fontWeight: 700 }}>{surgeConfig.multiplier}x</span>
                </label>
                <input 
                  type="range" 
                  min="1.0" 
                  max="2.5" 
                  step="0.1" 
                  value={surgeConfig.multiplier}
                  onChange={(e) => setSurgeConfig(prev => ({ ...prev, multiplier: parseFloat(e.target.value) }))}
                  style={{ width: '100%', accentColor: '#f59e0b', cursor: 'pointer' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', padding: '0.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.04)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.78rem' }}>
                  <input 
                    type="checkbox" 
                    checked={surgeConfig.isPeakHour} 
                    onChange={(e) => setSurgeConfig(prev => ({ ...prev, isPeakHour: e.target.checked, multiplier: e.target.checked ? 1.3 : 1.0 }))}
                    style={{ width: '14px', height: '14px', accentColor: '#f59e0b' }}
                  />
                  <span>Giờ Cao Điểm (+30% multiplier)</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.78rem' }}>
                  <input 
                    type="checkbox" 
                    checked={surgeConfig.isRainSurcharge} 
                    onChange={(e) => setSurgeConfig(prev => ({ ...prev, isRainSurcharge: e.target.checked }))}
                    style={{ width: '14px', height: '14px', accentColor: '#f59e0b' }}
                  />
                  <span>Phụ phí Mưa Gió (+20.000đ flat)</span>
                </label>
              </div>

              <button 
                onClick={applyPricingChanges} 
                style={{ width: '100%', background: 'linear-gradient(135deg, #f59e0b, #d97706)', border: 'none', color: '#fff', padding: '0.5rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
              >
                Áp Dụng Thiết Lập Giá
              </button>
            </div>
          </div>

          {/* 1.4 Voucher generator */}
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, textTransform: 'uppercase', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Award size={16} /> Tạo Mã Khuyến Mãi (Voucher)
            </h3>
            
            <form onSubmit={handleCreateVoucher} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <input 
                type="text" 
                placeholder="MÃ CODE" 
                value={newVoucherCode} 
                onChange={(e) => setNewVoucherCode(e.target.value)}
                style={{ flex: 1, background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '0.45rem', color: '#fff', fontSize: '0.8rem' }}
              />
              <input 
                type="number" 
                placeholder="Giảm VNĐ" 
                value={newVoucherDiscount} 
                onChange={(e) => setNewVoucherDiscount(e.target.value)}
                style={{ width: '80px', background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '0.45rem', color: '#fff', fontSize: '0.8rem' }}
              />
              <button type="submit" style={{ background: '#10b981', border: 'none', color: '#fff', padding: '0 0.75rem', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>+</button>
            </form>

            <div style={{ maxHeight: '110px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.35rem', paddingRight: '4px' }}>
              {vouchers.map((v) => (
                <div key={v.code} style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '8px', padding: '0.45rem 0.6rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem' }}>
                  <div>
                    <span style={{ fontWeight: 800, color: '#10b981', padding: '0.1rem 0.35rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '4px', marginRight: '0.35rem' }}>{v.code}</span>
                    <span style={{ color: '#cbd5e1' }}>{v.title}</span>
                  </div>
                  <span style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 600 }}>Active</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* ============================================================== */}
        {/* COLUMN 2: LIVE MAP & LIVE TRIPS MONITOR (MIDDLE)               */}
        {/* ============================================================== */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* 2.1 Live Fleet Map Card */}
          <div className="glass-card" style={{ flex: 1, padding: '1.25rem', display: 'flex', flexDirection: 'column', minHeight: '520px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: '10px', height: '10px', background: '#10b981', borderRadius: '50%', display: 'inline-block', boxShadow: '0 0 10px #10b981' }}></span>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>Bản Đồ Đội Xe Trực Tuyến</h3>
              </div>

              {/* Status filter selection */}
              <div style={{ display: 'flex', gap: '0.25rem', background: 'rgba(0,0,0,0.25)', padding: '0.25rem', borderRadius: '8px' }}>
                {[
                  { id: 'all', label: 'Tất cả' },
                  { id: 'online', label: '🟢 Rảnh' },
                  { id: 'busy', label: '🔴 Bận' },
                  { id: 'offline', label: '⚪ Offline' }
                ].map(f => (
                  <button 
                    key={f.id}
                    onClick={() => setMapStatusFilter(f.id)}
                    style={{
                      padding: '0.25rem 0.6rem',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      background: mapStatusFilter === f.id ? '#3b82f6' : 'transparent',
                      color: mapStatusFilter === f.id ? '#fff' : '#cbd5e1',
                      transition: 'all 0.2s'
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Leaflet map container */}
            <div style={{ flex: 1, borderRadius: '16px', overflow: 'hidden', minHeight: '380px' }}>
              <MapView 
                drivers={mapFilteredDrivers} 
                pickupCoords={pickupLocation?.coords} 
                dropoffCoords={dropoffLocation?.coords} 
              />
            </div>
          </div>

          {/* 2.2 Active Ride Monitor */}
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, textTransform: 'uppercase', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Activity size={16} /> Giám Sát Cuốc Xe Hoạt Động (Global Trip State)
            </h3>

            {rideState !== 'idle' ? (
              <div style={{ background: 'rgba(56, 189, 248, 0.05)', border: '1px solid rgba(56, 189, 248, 0.25)', borderRadius: '16px', padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div>
                    <span className="badge" style={{ background: '#38bdf8', color: '#0f172a', fontWeight: 800, fontSize: '0.75rem', padding: '0.15rem 0.5rem', borderRadius: '6px' }}>
                      ID: {currentRideId || 'TRIP-ACTIVE'}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: '#9ca3af', marginLeft: '0.5rem' }}>
                      Trạng thái: <b style={{ color: '#38bdf8' }}>{rideState.toUpperCase()}</b>
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#10b981' }}>{formatVnd(finalFare)}</div>
                    <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{distanceKm.toFixed(1)} km | {etaMins} phút ETA</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(0,0,0,0.2)', padding: '0.75rem', borderRadius: '10px', marginBottom: '0.75rem', fontSize: '0.8rem', border: '1px solid rgba(255,255,255,0.03)' }}>
                  <div>
                    <div style={{ color: '#9ca3af', fontSize: '0.7rem' }}>📍 ĐIỂM ĐÓN</div>
                    <div style={{ fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{pickupLocation?.name}</div>
                  </div>
                  <div>
                    <div style={{ color: '#9ca3af', fontSize: '0.7rem' }}>🏁 ĐIỂM ĐẾN</div>
                    <div style={{ fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{dropoffLocation?.name}</div>
                  </div>
                </div>

                {activeDriver && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <img src={activeDriver.avatar} alt={activeDriver.name} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{activeDriver.name}</div>
                        <div style={{ fontSize: '0.72rem', color: '#9ca3af' }}>{activeDriver.licensePlate} ({activeDriver.vehicleModel})</div>
                      </div>
                    </div>
                    <div>
                      <button 
                        onClick={cancelRide} 
                        style={{ background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.3)', color: '#f43f5e', padding: '0.35rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        Hủy Cuốc Khẩn Cấp
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '12px', padding: '1rem', textAlign: 'center', fontSize: '0.82rem', color: '#9ca3af' }}>
                Không có cuốc đặt trực tuyến nào đang chạy trên bản đồ.
              </div>
            )}
          </div>

        </div>

        {/* ============================================================== */}
        {/* COLUMN 3: FLEET, SHIFTS, EXPENSES & ANALYTICS (RIGHT)           */}
        {/* ============================================================== */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* 3.1 Pending Driver Applications */}
          {pendingDrivers.length > 0 && (
            <div className="glass-card" style={{ padding: '1.25rem', border: '1px solid rgba(244, 63, 94, 0.3)', background: 'rgba(244, 63, 94, 0.04)' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, textTransform: 'uppercase', color: '#f43f5e', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <ShieldAlert size={16} /> Duyệt Hồ Sơ Đăng Ký ({pendingDrivers.length})
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {pendingDrivers.map((p) => (
                  <div key={p.id} style={{ background: '#0e1422', border: '1px solid rgba(255,255,255,0.06)', padding: '0.75rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.35rem' }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{p.name}</div>
                        <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>SĐT: {p.phone}</div>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: '#f43f5e', fontWeight: 700 }}>{p.licensePlate}</span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#cbd5e1', marginBottom: '0.5rem' }}>
                      Xe: {p.vehicleModel} | GPLX: {p.licenseNumber}
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button 
                        onClick={() => setPreviewDoc(p)} 
                        style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '0.3rem', borderRadius: '6px', fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer' }}
                      >
                        <Eye size={12} style={{ marginRight: '0.2rem' }} /> Giấy tờ
                      </button>
                      <button 
                        onClick={() => rejectDriverApp(p.id)} 
                        style={{ flex: 1, background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)', color: '#f43f5e', padding: '0.3rem', borderRadius: '6px', fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Từ Chối
                      </button>
                      <button 
                        onClick={() => approveDriverApp(p.id)} 
                        style={{ flex: 1.5, background: '#10b981', border: 'none', color: '#fff', padding: '0.3rem', borderRadius: '6px', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        Duyệt
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3.2 Active Drivers List with state control */}
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, textTransform: 'uppercase', color: '#818cf8', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Users size={16} /> Danh Sách Tài Xế & Khóa Status
            </h3>
            
            <div style={{ maxHeight: '180px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingRight: '4px' }}>
              {drivers.map(d => (
                <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', padding: '0.5rem 0.75rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ width: '6px', height: '6px', background: d.status === 'online' ? '#10b981' : d.status === 'busy' ? '#f43f5e' : '#9ca3af', borderRadius: '50%' }}></span>
                      <span style={{ fontWeight: 700, fontSize: '0.8rem' }}>{d.name}</span>
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{d.licensePlate} | ⭐ {d.rating} | {d.tripsCount} chuyến</div>
                  </div>
                  <button 
                    onClick={() => toggleLockDriver(d.id)}
                    style={{
                      background: d.status === 'offline' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)',
                      border: '1px solid ' + (d.status === 'offline' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(244, 63, 94, 0.3)'),
                      color: d.status === 'offline' ? '#10b981' : '#f43f5e',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '6px',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {d.status === 'offline' ? 'Mở Khóa' : 'Tạm Khóa'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 3.3 Shift logs & settle shift */}
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, textTransform: 'uppercase', color: '#eab308', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Calendar size={16} /> Nhật Ký Ca Làm Việc & Chốt Sổ
            </h3>

            <div style={{ maxHeight: '130px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.4rem', paddingRight: '4px' }}>
              {shifts.map(s => (
                <div key={s.id} style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '10px', padding: '0.5rem 0.75rem', fontSize: '0.78rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 700 }}>Mã Ca: {s.id}</span>
                    <span style={{ fontSize: '0.7rem', color: s.settled ? '#10b981' : '#eab308', fontWeight: 700 }}>
                      {s.settled ? '✓ ĐÃ CHỐT' : '⏳ CHƯA CHỐT'}
                    </span>
                  </div>
                  <div style={{ color: '#cbd5e1' }}>Xe: {s.licensePlate} | Tài: {s.driverAName}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.35rem' }}>
                    <span style={{ color: '#9ca3af' }}>D.Thu A: {formatVnd(s.revenueA)}</span>
                    {!s.settled && (
                      <button 
                        onClick={() => handleSettleShift(s.id)}
                        style={{ background: '#eab308', border: 'none', color: '#0f172a', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.68rem', fontWeight: 800, cursor: 'pointer' }}
                      >
                        Chốt Ca
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3.4 Expense Intake & Logs */}
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, textTransform: 'uppercase', color: '#f43f5e', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <CreditCard size={16} /> Ghi Nhận Chi Phí Phương Tiện
            </h3>

            <form onSubmit={handleAddExpense} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem', marginBottom: '0.5rem' }}>
              <select 
                value={expenseType} 
                onChange={(e) => setExpenseType(e.target.value)}
                style={{ background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '0.35rem', color: '#fff', fontSize: '0.75rem' }}
              >
                <option value="Xăng dầu">⛽ Xăng dầu</option>
                <option value="Phí cầu đường (BOT)">🎫 Phí BOT</option>
                <option value="Sửa chữa nhỏ">🔧 Sửa chữa</option>
                <option value="Khác">⚙️ Chi phí khác</option>
              </select>

              <input 
                type="number" 
                placeholder="Số tiền VNĐ" 
                value={expenseAmount} 
                onChange={(e) => setExpenseAmount(e.target.value)}
                style={{ background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '0.35rem', color: '#fff', fontSize: '0.75rem' }}
              />

              <select 
                value={expenseVehicle} 
                onChange={(e) => setExpenseVehicle(e.target.value)}
                style={{ background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '0.35rem', color: '#fff', fontSize: '0.75rem' }}
              >
                {vehicles.map(v => (
                  <option key={v.id} value={v.licensePlate}>{v.licensePlate}</option>
                ))}
              </select>

              <select 
                value={expenseDriver} 
                onChange={(e) => setExpenseDriver(e.target.value)}
                style={{ background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '0.35rem', color: '#fff', fontSize: '0.75rem' }}
              >
                {drivers.map(d => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>

              <input 
                type="text" 
                placeholder="Ghi chú chi tiết" 
                value={expenseNote} 
                onChange={(e) => setExpenseNote(e.target.value)}
                style={{ gridColumn: 'span 2', background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '0.35rem', color: '#fff', fontSize: '0.75rem' }}
              />

              <button 
                type="submit" 
                style={{ gridColumn: 'span 2', background: '#f43f5e', border: 'none', color: '#fff', padding: '0.4rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
              >
                + Lưu Ghi Nhận Chi Phí
              </button>
            </form>

            <div style={{ maxHeight: '90px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.3rem', paddingRight: '4px' }}>
              {expenses.map((e) => (
                <div key={e.id} style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '8px', padding: '0.35rem 0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem' }}>
                  <div>
                    <span style={{ fontWeight: 700 }}>{e.type}</span> — <span style={{ color: '#f43f5e' }}>{e.licensePlate}</span>
                    <div style={{ color: '#9ca3af', fontSize: '0.65rem' }}>{e.note}</div>
                  </div>
                  <span style={{ fontWeight: 800, color: '#cbd5e1' }}>-{formatVnd(e.amount)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 3.5 Consolidated Finance Analytics */}
          <div className="glass-card" style={{ padding: '1.25rem', background: 'linear-gradient(135deg, #131c31, #0c1221)' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, textTransform: 'uppercase', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <TrendingUp size={16} /> Báo Cáo Tài Chính Thu Gọn
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div style={{ background: 'rgba(0,0,0,0.25)', padding: '0.5rem 0.75rem', borderRadius: '10px' }}>
                <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>TỔNG DOANH THU</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#10b981', marginTop: '0.2rem' }}>{formatVnd(totalRevenue)}</div>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.25)', padding: '0.5rem 0.75rem', borderRadius: '10px' }}>
                <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>TỔNG CHI PHÍ</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#f43f5e', marginTop: '0.2rem' }}>{formatVnd(totalExpense)}</div>
              </div>
              <div style={{ gridColumn: 'span 2', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '0.5rem 0.75rem', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>LỢI NHUẬN THUẦN (NET PROFIT)</div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#10b981', marginTop: '0.2rem' }}>{formatVnd(netProfit)}</div>
                </div>
                <span className="badge" style={{ background: '#10b981', color: '#fff', fontSize: '0.65rem', padding: '0.15rem 0.45rem', borderRadius: '6px', fontWeight: 700 }}>+{(netProfit / totalRevenue * 100).toFixed(0)}% ROI</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Preview Document Modal */}
      {previewDoc && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0, 0, 0, 0.85)', zIndex: 20000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass-card" style={{ background: '#0e1422', borderRadius: '20px', padding: '1.5rem', maxWidth: '600px', width: '100%', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 800 }}>Hồ Sơ Đăng Ký — {previewDoc.name}</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '420px', overflowY: 'auto', paddingRight: '4px' }}>
              {previewDoc.documents.map((doc, idx) => (
                <div key={idx} style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.06)', padding: '0.75rem', borderRadius: '12px' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.5rem', color: '#38bdf8' }}>{doc.name}</div>
                  <img src={doc.preview} alt={doc.name} style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px' }} />
                </div>
              ))}
            </div>
            
            <button className="btn-primary" style={{ width: '100%', marginTop: '1.25rem', background: '#3b82f6' }} onClick={() => setPreviewDoc(null)}>
              Đóng Xem Giấy Tờ
            </button>
          </div>
        </div>
      )}

      {/* Styled Responsive Classes */}
      <style>{`
        @media (max-width: 1280px) {
          .admin-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

    </div>
  );
}
