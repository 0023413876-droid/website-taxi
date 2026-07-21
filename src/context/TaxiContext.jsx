import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_DRIVERS, INITIAL_VOUCHERS, INITIAL_TRIP_HISTORY, INITIAL_PENDING_DRIVERS, PRESET_LOCATIONS, INITIAL_VEHICLES, INITIAL_SHIFTS, INITIAL_EXPENSES } from '../data/mockData';
import { VEHICLE_TYPES } from '../data/vehicleTypes';
import { calculateDistanceKm, calculateEtaMins, computeFare, generateRoutePoints } from '../utils/geoUtils';

const TaxiContext = createContext();

export function TaxiProvider({ children }) {
  // Navigation active portal
  const [activePortal, setActivePortal] = useState('customer'); // 'customer' | 'admin' | 'driver' | 'history' | 'fleet' | 'finance'

  // User Profile
  const [userProfile, setUserProfile] = useState({
    name: '',
    phone: '',
    email: '',
    isLoggedIn: false,
    role: '', // 'customer' | 'driver' | 'admin'
    savedAddresses: [
      { id: 'home', name: 'Nhà Riêng', address: '128 Nguyễn Trãi, Quận 5, TP.HCM', coords: [10.7580, 106.6740] },
      { id: 'work', name: 'Công ty', address: 'Tòa nhà Landmark 81, Bình Thạnh, TP.HCM', coords: [10.7951, 106.7218] }
    ]
  });

  // System Config & Surge Pricing
  const [surgeConfig, setSurgeConfig] = useState({
    multiplier: 1.0,
    isPeakHour: false,
    isRainSurcharge: false,
    isNightSurcharge: false
  });

  // Drivers Fleet State
  const [drivers, setDrivers] = useState(INITIAL_DRIVERS);
  const [pendingDrivers, setPendingDrivers] = useState(INITIAL_PENDING_DRIVERS);

  // Vouchers List
  const [vouchers, setVouchers] = useState(INITIAL_VOUCHERS);

  // Trip History
  const [tripHistory, setTripHistory] = useState(INITIAL_TRIP_HISTORY);

  // Customer Live GPS Location
  const [customerGpsCoords, setCustomerGpsCoords] = useState([10.7769, 106.7009]); // Default HCMC Center
  const [isLocatingGps, setIsLocatingGps] = useState(false);

  const locateCustomerGps = () => {
    setIsLocatingGps(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = [pos.coords.latitude, pos.coords.longitude];
          setCustomerGpsCoords(coords);
          const gpsLoc = {
            id: 'gps-current',
            name: `📍 Vị Trí GPS Hiện Tại (${coords[0].toFixed(4)}, ${coords[1].toFixed(4)})`,
            address: `Định vị thực tế GPS thiết bị khách hàng`,
            coords
          };
          setPickupLocation(gpsLoc);
          setIsLocatingGps(false);
          addToast('🎯 Đã định vị chính xác vị trí GPS hiện tại của bạn!', 'success');
        },
        (err) => {
          console.warn('GPS Error or Permission Denied, using fallback HCMC center:', err);
          const fallbackCoords = [10.7769, 106.7009];
          setCustomerGpsCoords(fallbackCoords);
          const gpsLoc = {
            id: 'gps-current',
            name: `📍 Vị trí mô phỏng (Trung Tâm TP.HCM)`,
            address: `Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh (mô phỏng)`,
            coords: fallbackCoords
          };
          setPickupLocation(gpsLoc);
          setIsLocatingGps(false);
          addToast('⚠️ Không lấy được GPS thực — đang dùng vị trí mô phỏng (Trung tâm TP.HCM). Hãy cho phép truy cập vị trí trong trình duyệt!', 'warning');
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      );
    } else {
      setIsLocatingGps(false);
      addToast('Trình duyệt không hỗ trợ Geolocation!', 'warning');
    }
  };

  const [pickupLocation, setPickupLocation] = useState(PRESET_LOCATIONS[0]); // Default: Tân Sơn Nhất
  const [dropoffLocation, setDropoffLocation] = useState(PRESET_LOCATIONS[1]); // Default: Chợ Bến Thành
  const [selectedVehicle, setSelectedVehicle] = useState(VEHICLE_TYPES[0]); // Default: 4 chỗ Standard
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('momo'); // 'momo' | 'vnpay' | 'cash' | 'card'
  const [appliedVoucher, setAppliedVoucher] = useState(null);

  // Ride Lifecycle State: 'idle' | 'searching' | 'assigned' | 'arriving' | 'in_trip' | 'completed' | 'cancelled'
  const [rideState, setRideState] = useState('idle');
  const [activeDriver, setActiveDriver] = useState(null);
  const [driverCurrentCoords, setDriverCurrentCoords] = useState(null);
  const [currentRideId, setCurrentRideId] = useState(null);
  const [rideProgressEta, setRideProgressEta] = useState(0);

  // Dispatcher Hotline Queue
  const [hotlineQueue, setHotlineQueue] = useState([]);

  // Incoming VoIP call simulation
  const [incomingCall, setIncomingCall] = useState(null); // null | { phone, name, history }

  // Fleet, Shifts, Expenses State
  const [vehicles, setVehicles] = useState(INITIAL_VEHICLES);
  const [shifts, setShifts] = useState(INITIAL_SHIFTS);
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);

  // Guest (no-login) booking state
  const [guestBooking, setGuestBooking] = useState({ phone: '', otp: '', verified: false });

  // Pricing Configuration (Admin editable)
  const [pricingConfig, setPricingConfig] = useState({
    openingFare: 12000,
    pricePerKm: { car_4s: 14000, car_7s: 17000, car_luxury: 25000, car_eco: 13500, bike_eco: 7000 },
    nightSurchargePerKm: 5000,
    waitingChargePerMin: 2000,
    airportSurcharge: 10000,
    surgeMultiplier: 1.0,
    isPeakHour: false,
    isNightTime: false,
    isRaining: false
  });

  // Driver active shift state
  const [activeShift, setActiveShift] = useState(null);
  // { vehicleId, licensePlate, kmStart, startTime, cashCollected, tripsCompleted, photoDataUrl }

  // Pending (incoming) ride for driver
  const [pendingRide, setPendingRide] = useState(null);
  // { rideId, pickup, dropoff, distanceKm, estimatedFare, customerPhone, customerName }

  // Modals & Overlays
  const [smsModalOpen, setSmsModalOpen] = useState(false);
  const [voipModalOpen, setVoipModalOpen] = useState(false);
  const [voipTarget, setVoipTarget] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [invoiceData, setInvoiceData] = useState(null);

  // Toast System
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Distance & Fare Computations
  const distanceKm = pickupLocation && dropoffLocation
    ? calculateDistanceKm(pickupLocation.coords[0], pickupLocation.coords[1], dropoffLocation.coords[0], dropoffLocation.coords[1])
    : 0;

  const etaMins = calculateEtaMins(distanceKm);

  // Calculate Base Fare
  const baseFare = computeFare({
    vehicle: selectedVehicle,
    distanceKm,
    surgeMultiplier: surgeConfig.multiplier
  });

  // Calculate Discount
  let discountAmount = 0;
  if (appliedVoucher) {
    if (appliedVoucher.discountAmount) {
      discountAmount = appliedVoucher.discountAmount;
    } else if (appliedVoucher.discountPercent) {
      const pctValue = (baseFare * appliedVoucher.discountPercent) / 100;
      discountAmount = Math.min(pctValue, appliedVoucher.maxDiscount || Infinity);
    }
  }

  const finalFare = Math.max(10000, baseFare - discountAmount);

  // Trigger Booking Flow
  const startBooking = (overrideDriver = null) => {
    setRideState('searching');
    addToast('Đang quét tìm tài xế gần nhất...', 'info');

    // Simulate driver matching after 2 seconds
    setTimeout(() => {
      let matchedDriver = overrideDriver;
      if (!matchedDriver) {
        // Find available online driver matching vehicle type or default to first online
        matchedDriver = drivers.find(
          (d) => d.status === 'online' && d.vehicleType === selectedVehicle.id
        ) || drivers.find((d) => d.status === 'online');
      }

      if (matchedDriver) {
        setActiveDriver(matchedDriver);
        setDriverCurrentCoords(matchedDriver.coords);
        setRideState('assigned');
        setCurrentRideId(`TRIP-${Math.floor(1000 + Math.random() * 9000)}`);
        
        // Update driver status in state to busy
        setDrivers(prev => prev.map(d => d.id === matchedDriver.id ? { ...d, status: 'busy' } : d));

        addToast(`Tài xế ${matchedDriver.name} (${matchedDriver.licensePlate}) đã nhận chuyến!`, 'success');
        
        // Start driver simulation movement
        simulateDriverMovement(matchedDriver);
      } else {
        setRideState('idle');
        addToast('Không tìm thấy tài xế rảnh xung quanh. Vui lòng thử lại!', 'warning');
      }
    }, 2000);
  };

  // Simulate Driver Pick Up and Trip Movement
  const simulateDriverMovement = (driver) => {
    // Stage 1: Arriving to Pickup
    const pickupRoute = generateRoutePoints(driver.coords, pickupLocation.coords, 20);
    let stepIndex = 0;

    const interval = setInterval(() => {
      if (stepIndex < pickupRoute.length) {
        setDriverCurrentCoords(pickupRoute[stepIndex]);
        setRideProgressEta(Math.ceil((pickupRoute.length - stepIndex) * 0.5));
        stepIndex++;
      } else {
        clearInterval(interval);
        setRideState('in_trip');
        addToast(`Tài xế đã đến điểm đón ${pickupLocation.name}. Bắt đầu chuyến đi!`, 'success');

        // Stage 2: In Trip to Destination
        const tripRoute = generateRoutePoints(pickupLocation.coords, dropoffLocation.coords, 30);
        let tripStep = 0;

        const tripInterval = setInterval(() => {
          if (tripStep < tripRoute.length) {
            setDriverCurrentCoords(tripRoute[tripStep]);
            setRideProgressEta(Math.ceil((tripRoute.length - tripStep) * 0.6));
            tripStep++;
          } else {
            clearInterval(tripInterval);
            finishTrip(driver);
          }
        }, 800);
      }
    }, 800);
  };

  // Finish Trip Lifecycle
  const finishTrip = (driver) => {
    setRideState('completed');
    addToast('Chuyến đi đã hoàn thành! Cảm ơn bạn đã sử dụng Taxi App.', 'success');

    // Create New History Record
    const newTrip = {
      id: currentRideId || `TRIP-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: userProfile.name,
      customerPhone: userProfile.phone,
      pickup: pickupLocation.name,
      dropoff: dropoffLocation.name,
      vehicleType: selectedVehicle.id,
      vehicleName: selectedVehicle.name,
      distanceKm,
      fare: baseFare,
      voucherApplied: appliedVoucher ? `${appliedVoucher.code} (-${discountAmount.toLocaleString('vi-VN')}đ)` : 'Không',
      finalFare,
      paymentMethod: paymentMethod === 'momo' ? 'Ví MoMo' : paymentMethod === 'vnpay' ? 'VNPay QR' : paymentMethod === 'card' ? 'Thẻ Visa' : 'Tiền mặt',
      status: 'completed',
      date: new Date().toLocaleString('vi-VN'),
      driverName: driver.name,
      driverPhone: driver.phone,
      licensePlate: driver.licensePlate,
      rating: null,
      reviewText: ''
    };

    setTripHistory(prev => [newTrip, ...prev]);

    // Free Driver back to online
    setDrivers(prev => prev.map(d => d.id === driver.id ? { 
      ...d, 
      status: 'online', 
      walletBalance: d.walletBalance + finalFare * 0.85 // 85% driver share
    } : d));
  };

  // Cancel Ride
  const cancelRide = () => {
    if (activeDriver) {
      setDrivers(prev => prev.map(d => d.id === activeDriver.id ? { ...d, status: 'online' } : d));
    }
    setRideState('idle');
    setActiveDriver(null);
    addToast('Bạn đã hủy cuốc xe thành công.', 'info');
  };

  // Submit Driver Rating
  const submitRating = (tripId, rating, reviewText) => {
    setTripHistory(prev => prev.map(t => t.id === tripId ? { ...t, rating, reviewText } : t));
    addToast(`Cảm ơn bạn đã đánh giá ${rating} sao cho tài xế!`, 'success');
  };

  // Driver Application Approval Handler
  const approveDriverApp = (appId) => {
    const app = pendingDrivers.find(p => p.id === appId);
    if (!app) return;

    const newDriverObj = {
      id: `drv-${Date.now().toString().slice(-3)}`,
      name: app.name,
      phone: app.phone,
      licensePlate: app.licensePlate,
      rating: 5.0,
      tripsCount: 0,
      status: 'online',
      vehicleType: 'car_4s',
      vehicleModel: app.vehicleModel,
      coords: [10.7769, 106.7009],
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      walletBalance: 500000
    };

    setDrivers(prev => [newDriverObj, ...prev]);
    setPendingDrivers(prev => prev.filter(p => p.id !== appId));
    addToast(`Đã duyệt thành công hồ sơ tài xế: ${app.name}`, 'success');
  };

  const rejectDriverApp = (appId) => {
    setPendingDrivers(prev => prev.filter(p => p.id !== appId));
    addToast(`Đã từ chối hồ sơ đăng ký ID ${appId}`, 'warning');
  };

  // Toggle Driver Account Lock/Unlock
  const toggleLockDriver = (driverId) => {
    setDrivers(prev => prev.map(d => {
      if (d.id === driverId) {
        const nextStatus = d.status === 'offline' ? 'online' : 'offline';
        addToast(`Trạng thái tài xế ${d.name} đã đổi thành: ${nextStatus.toUpperCase()}`, 'info');
        return { ...d, status: nextStatus };
      }
      return d;
    }));
  };

  // Dispatcher Hotline Intake & Dispatch
  const dispatchHotlineOrder = (customerPhone, customerName, pickup, dropoff, vehicleId, driverId) => {
    const vehicle = VEHICLE_TYPES.find(v => v.id === vehicleId) || VEHICLE_TYPES[0];
    const targetDriver = drivers.find(d => d.id === driverId);

    setPickupLocation({ name: pickup, address: pickup, coords: [10.7800, 106.6900] });
    setDropoffLocation({ name: dropoff, address: dropoff, coords: [10.7700, 106.7000] });
    setSelectedVehicle(vehicle);

    if (targetDriver) {
      startBooking(targetDriver);
      addToast(`Tổng đài đã gán thành công cuốc cho tài xế ${targetDriver.name}!`, 'success');
    } else {
      startBooking();
      addToast('Tổng đài đã tạo cuốc & tự động tìm kiếm tài xế rảnh!', 'success');
    }
  };

  // Launch VoIP Virtual Phone Call
  const startVoipCall = (name, role, phone, avatar) => {
    setVoipTarget({ name, role, phone, avatar });
    setVoipModalOpen(true);
  };

  // Authenticate user by phone number and set corresponding portal role
  const loginUser = (phone) => {
    const cleanPhone = phone.replace(/\D/g, ''); // strip all non-digits
    
    // Check drivers
    const matchedDriver = drivers.find(d => d.phone.replace(/\D/g, '') === cleanPhone);
    
    if (cleanPhone === '0909999999' || cleanPhone === '0999999999' || cleanPhone === 'admin') {
      const profile = {
        name: 'Quản Lý Hệ Thống',
        phone: phone,
        email: 'admin@taxipro.vn',
        isLoggedIn: true,
        role: 'admin'
      };
      setUserProfile(profile);
      setActivePortal('admin');
      addToast('🔑 Đăng nhập thành công! Chào mừng Quản lý quay trở lại.', 'success');
      return { success: true, role: 'admin', name: 'Quản Lý Hệ Thống' };
    } else if (matchedDriver) {
      const profile = {
        name: matchedDriver.name,
        phone: matchedDriver.phone,
        email: `${matchedDriver.id}@taxipro.vn`,
        isLoggedIn: true,
        role: 'driver',
        driverDetails: matchedDriver
      };
      setUserProfile(profile);
      setActivePortal('driver');
      addToast(`🔑 Đăng nhập thành công! Xin chào Tài xế ${matchedDriver.name}.`, 'success');
      return { success: true, role: 'driver', name: matchedDriver.name };
    } else {
      const name = cleanPhone === '0945666777' ? 'Nguyễn Kiều Anh' : 'Khách hàng mới';
      const email = cleanPhone === '0945666777' ? 'kieuanh.nguyen@gmail.com' : 'customer@taxipro.vn';
      const profile = {
        name: name,
        phone: phone,
        email: email,
        isLoggedIn: true,
        role: 'customer',
        savedAddresses: [
          { id: 'home', name: 'Nhà Riêng', address: '128 Nguyễn Trãi, Quận 5, TP.HCM', coords: [10.7580, 106.6740] },
          { id: 'work', name: 'Công ty', address: 'Tòa nhà Landmark 81, Bình Thạnh, TP.HCM', coords: [10.7951, 106.7218] }
        ]
      };
      setUserProfile(profile);
      setActivePortal('customer');
      addToast(`🔑 Đăng nhập thành công! Xin chào khách hàng ${name}.`, 'success');
      return { success: true, role: 'customer', name: name };
    }
  };

  // Sign out user and reset states
  const logoutUser = () => {
    setUserProfile({
      name: '',
      phone: '',
      email: '',
      isLoggedIn: false,
      role: '',
      savedAddresses: [
        { id: 'home', name: 'Nhà Riêng', address: '128 Nguyễn Trãi, Quận 5, TP.HCM', coords: [10.7580, 106.6740] },
        { id: 'work', name: 'Công ty', address: 'Tòa nhà Landmark 81, Bình Thạnh, TP.HCM', coords: [10.7951, 106.7218] }
      ]
    });
    setActivePortal('customer');
    addToast('🚪 Đã đăng xuất khỏi hệ thống.', 'info');
  };

  // Value object provided across app
  const value = {
    activePortal, setActivePortal,
    userProfile, setUserProfile,
    surgeConfig, setSurgeConfig,
    drivers, setDrivers,
    pendingDrivers, setPendingDrivers,
    vouchers, setVouchers,
    tripHistory, setTripHistory,
    pickupLocation, setPickupLocation,
    dropoffLocation, setDropoffLocation,
    selectedVehicle, setSelectedVehicle,
    isScheduled, setIsScheduled,
    scheduledTime, setScheduledTime,
    bookingNotes, setBookingNotes,
    paymentMethod, setPaymentMethod,
    appliedVoucher, setAppliedVoucher,
    rideState, setRideState,
    activeDriver, setActiveDriver,
    driverCurrentCoords, setDriverCurrentCoords,
    currentRideId,
    rideProgressEta,
    distanceKm,
    etaMins,
    baseFare,
    discountAmount,
    finalFare,
    startBooking,
    cancelRide,
    submitRating,
    approveDriverApp,
    rejectDriverApp,
    toggleLockDriver,
    dispatchHotlineOrder,
    smsModalOpen, setSmsModalOpen,
    voipModalOpen, setVoipModalOpen,
    voipTarget, setVoipTarget,
    startVoipCall,
    paymentModalOpen, setPaymentModalOpen,
    invoiceModalOpen, setInvoiceModalOpen,
    invoiceData, setInvoiceData,
    toasts, addToast,
    customerGpsCoords, isLocatingGps, locateCustomerGps,
    incomingCall, setIncomingCall,
    vehicles, setVehicles,
    shifts, setShifts,
    expenses, setExpenses,
    addExpense: (exp) => setExpenses(prev => [{ ...exp, id: `EXP-${Date.now()}` }, ...prev]),
    addShift: (shift) => setShifts(prev => [{ ...shift, id: `SHF-${Date.now()}` }, ...prev]),
    settleShift: (shiftId) => {
      setShifts(prev => prev.map(s => s.id === shiftId ? { ...s, settled: true } : s));
      addToast(`Ca ${shiftId} đã được chốt sổ thành công!`, 'success');
    },
    guestBooking, setGuestBooking,
    pricingConfig, setPricingConfig,
    activeShift, setActiveShift,
    pendingRide, setPendingRide,
    hotlineQueue, setHotlineQueue,
    loginUser, logoutUser,
  };

  return <TaxiContext.Provider value={value}>{children}</TaxiContext.Provider>;
}

export function useTaxi() {
  return useContext(TaxiContext);
}
