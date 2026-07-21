export const PRESET_LOCATIONS = [
  {
    id: 'tsn',
    name: 'Sân bay Quốc tế Tân Sơn Nhất (TSN)',
    address: 'Truong Sa, Phường 2, Tân Bình, TP. Hồ Chí Minh',
    coords: [10.8184, 106.6588],
    icon: 'plane'
  },
  {
    id: 'benthanh',
    name: 'Chợ Bến Thành',
    address: 'Lê Lợi, Phường Bến Thành, Quận 1, TP. Hồ Chí Minh',
    coords: [10.7725, 106.6980],
    icon: 'shopping-bag'
  },
  {
    id: 'landmark81',
    name: 'Tòa nhà Landmark 81',
    address: '720A Điện Biên Phủ, Phường 22, Bình Thạnh, TP. Hồ Chí Minh',
    coords: [10.7951, 106.7218],
    icon: 'building'
  },
  {
    id: 'dinhdoclap',
    name: 'Dinh Độc Lập',
    address: '135 Nam Kỳ Khởi Nghĩa, Bến Thành, Quận 1, TP. Hồ Chí Minh',
    coords: [10.7770, 106.6953],
    icon: 'landmark'
  },
  {
    id: 'noibai',
    name: 'Sân bay Quốc tế Nội Bài (Hà Nội)',
    address: 'Phú Minh, Sóc Sơn, Hà Nội',
    coords: [21.2187, 105.8042],
    icon: 'plane'
  },
  {
    id: 'hoankiem',
    name: 'Hồ Hoàn Kiếm (Hồ Gươm)',
    address: 'Hàng Trống, Hoàn Kiếm, Hà Nội',
    coords: [20.0285, 105.8542],
    icon: 'map-pin'
  }
];

export const INITIAL_DRIVERS = [
  {
    id: 'drv-101',
    name: 'Nguyễn Văn Hùng',
    phone: '0908 123 456',
    licensePlate: '51H-892.45',
    rating: 4.9,
    tripsCount: 1240,
    status: 'online', // 'online', 'busy', 'offline'
    vehicleType: 'car_4s',
    vehicleModel: 'Toyota Vios 2023 White',
    coords: [10.8050, 106.6650],
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    walletBalance: 4850000
  },
  {
    id: 'drv-102',
    name: 'Trần Minh Tuấn',
    phone: '0912 888 999',
    licensePlate: '51K-334.12',
    rating: 4.85,
    tripsCount: 980,
    status: 'online',
    vehicleType: 'car_7s',
    vehicleModel: 'Mitsubishi Xpander Black',
    coords: [10.7820, 106.6910],
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80',
    walletBalance: 3200000
  },
  {
    id: 'drv-103',
    name: 'Lê Hoàng Nam',
    phone: '0983 555 777',
    licensePlate: '51A-999.88',
    rating: 4.98,
    tripsCount: 2100,
    status: 'online',
    vehicleType: 'car_luxury',
    vehicleModel: 'Mercedes-Benz E300 AMG',
    coords: [10.7750, 106.7050],
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    walletBalance: 12500000
  },
  {
    id: 'drv-104',
    name: 'Phạm Thu Thảo',
    phone: '0937 111 222',
    licensePlate: '50E-128.90',
    rating: 4.92,
    tripsCount: 650,
    status: 'online',
    vehicleType: 'car_eco',
    vehicleModel: 'VinFast VF8 Cyan',
    coords: [10.7900, 106.7150],
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
    walletBalance: 2900000
  }
];

export const INITIAL_VOUCHERS = [
  {
    code: 'HAPPYTAXI',
    title: 'Giảm 30K Cuốc Xe Đầu',
    discountAmount: 30000,
    minFare: 50000,
    expiry: '31/12/2026',
    active: true
  },
  {
    code: 'DISCOUNT50',
    title: 'Ưu Đãi 50% Tối Đa 40K',
    discountPercent: 50,
    maxDiscount: 40000,
    minFare: 40000,
    expiry: '31/12/2026',
    active: true
  },
  {
    code: 'VNPAY100',
    title: 'Hoàn Tiền 100K Cho Ví VNPay',
    discountAmount: 50000,
    minFare: 100000,
    expiry: '31/12/2026',
    active: true
  }
];

export const INITIAL_TRIP_HISTORY = [
  {
    id: 'TRIP-9901',
    customerName: 'Nguyễn Kiều Anh',
    customerPhone: '0945 666 777',
    pickup: 'Sân bay Quốc tế Tân Sơn Nhất (TSN)',
    dropoff: 'Chợ Bến Thành',
    vehicleType: 'car_4s',
    vehicleName: 'Taxi 4 Chỗ Standard',
    distanceKm: 6.8,
    fare: 96200,
    voucherApplied: 'HAPPYTAXI (-30.000đ)',
    finalFare: 66200,
    paymentMethod: 'Ví MoMo',
    status: 'completed', // 'completed', 'cancelled'
    date: '2026-07-21 14:30',
    driverName: 'Nguyễn Văn Hùng',
    driverPhone: '0908 123 456',
    licensePlate: '51H-892.45',
    rating: 5,
    reviewText: 'Tài xế nhiệt tình, xe thơm và chạy rất êm!'
  },
  {
    id: 'TRIP-9902',
    customerName: 'Hoàng Quốc Việt',
    customerPhone: '0978 222 333',
    pickup: 'Tòa nhà Landmark 81',
    dropoff: 'Dinh Độc Lập',
    vehicleType: 'car_luxury',
    vehicleName: 'Taxi Lux VIP Sedan',
    distanceKm: 5.2,
    fare: 160000,
    voucherApplied: 'Không có',
    finalFare: 160000,
    paymentMethod: 'Thẻ Visa',
    status: 'completed',
    date: '2026-07-20 09:15',
    driverName: 'Lê Hoàng Nam',
    driverPhone: '0983 555 777',
    licensePlate: '51A-999.88',
    rating: 5,
    reviewText: 'Dịch vụ chuẩn VIP 5 sao.'
  }
];

export const INITIAL_PENDING_DRIVERS = [
  {
    id: 'APP-701',
    name: 'Đặng Thanh Tùng',
    phone: '0966 888 111',
    email: 'tung.dang@gmail.com',
    licenseNumber: 'B2-99881122',
    vehicleModel: 'Hyundai Accent 2024 Silver',
    licensePlate: '51L-445.67',
    appliedDate: '2026-07-21',
    documents: [
      { name: 'Bằng lái xe (GPLX)', status: 'uploaded', preview: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=400&q=80' },
      { name: 'Căn cước công dân (CCCD)', status: 'uploaded', preview: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=400&q=80' },
      { name: 'Giấy đăng kiểm phương tiện', status: 'uploaded', preview: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=400&q=80' }
    ]
  }
];

// ─────────────────────────────────────────────────────────────
// VEHICLES — Đội xe với chỉ số km & trạng thái bảo dưỡng
// ─────────────────────────────────────────────────────────────
export const INITIAL_VEHICLES = [
  {
    id: 'veh-101',
    licensePlate: '51H-892.45',
    model: 'Toyota Vios 2023 White',
    vehicleType: 'car_4s',
    totalKm: 87420,
    lastMaintenanceKm: 85000,
    nextMaintenanceKm: 90000,
    lastOilChangeKm: 85000,
    nextOilChangeKm: 90000,
    registrationExpiry: '2026-09-15',
    insuranceExpiry: '2026-08-01',
    lastMaintenanceDate: '2026-05-10',
    status: 'active',
    currentDriverId: 'drv-101'
  },
  {
    id: 'veh-102',
    licensePlate: '51K-334.12',
    model: 'Mitsubishi Xpander Black',
    vehicleType: 'car_7s',
    totalKm: 52100,
    lastMaintenanceKm: 50000,
    nextMaintenanceKm: 55000,
    lastOilChangeKm: 50000,
    nextOilChangeKm: 55000,
    registrationExpiry: '2027-03-20',
    insuranceExpiry: '2027-01-15',
    lastMaintenanceDate: '2026-06-01',
    status: 'active',
    currentDriverId: 'drv-102'
  },
  {
    id: 'veh-103',
    licensePlate: '51A-999.88',
    model: 'Mercedes-Benz E300 AMG',
    vehicleType: 'car_luxury',
    totalKm: 38200,
    lastMaintenanceKm: 37000,
    nextMaintenanceKm: 42000,
    lastOilChangeKm: 37000,
    nextOilChangeKm: 42000,
    registrationExpiry: '2026-07-28',
    insuranceExpiry: '2026-12-31',
    lastMaintenanceDate: '2026-06-15',
    status: 'active',
    currentDriverId: 'drv-103'
  },
  {
    id: 'veh-104',
    licensePlate: '50E-128.90',
    model: 'VinFast VF8 Cyan',
    vehicleType: 'car_eco',
    totalKm: 21500,
    lastMaintenanceKm: 20000,
    nextMaintenanceKm: 30000,
    lastOilChangeKm: 20000,
    nextOilChangeKm: 30000,
    registrationExpiry: '2028-01-10',
    insuranceExpiry: '2027-06-30',
    lastMaintenanceDate: '2026-04-20',
    status: 'active',
    currentDriverId: 'drv-104'
  }
];

// ─────────────────────────────────────────────────────────────
// SHIFTS — Ca làm việc theo ngày
// ─────────────────────────────────────────────────────────────
export const INITIAL_SHIFTS = [
  {
    id: 'SHF-001',
    date: '2026-07-21',
    vehicleId: 'veh-101',
    licensePlate: '51H-892.45',
    driverAId: 'drv-101',
    driverAName: 'Nguyễn Văn Hùng',
    shiftAStart: '06:00',
    shiftAEnd: '18:00',
    kmStart: 87350,
    kmEnd: 87420,
    kmDriven: 70,
    driverBId: 'drv-102',
    driverBName: 'Trần Minh Tuấn',
    shiftBStart: '18:00',
    shiftBEnd: '06:00',
    settled: false,
    revenueA: 850000,
    revenueB: 0
  },
  {
    id: 'SHF-002',
    date: '2026-07-21',
    vehicleId: 'veh-103',
    licensePlate: '51A-999.88',
    driverAId: 'drv-103',
    driverAName: 'Lê Hoàng Nam',
    shiftAStart: '07:00',
    shiftAEnd: '19:00',
    kmStart: 38130,
    kmEnd: 38200,
    kmDriven: 70,
    driverBId: null,
    driverBName: '',
    shiftBStart: '',
    shiftBEnd: '',
    settled: false,
    revenueA: 1200000,
    revenueB: 0
  }
];

// ─────────────────────────────────────────────────────────────
// EXPENSES — Chi phí phát sinh trong ca
// ─────────────────────────────────────────────────────────────
export const INITIAL_EXPENSES = [
  {
    id: 'EXP-001',
    date: '2026-07-21',
    type: 'Xăng dầu',
    amount: 280000,
    vehicleId: 'veh-101',
    licensePlate: '51H-892.45',
    driverId: 'drv-101',
    driverName: 'Nguyễn Văn Hùng',
    note: 'Đổ 20L xăng RON95 tại COMECO Q.Tân Bình',
    shift: 'SHF-001'
  },
  {
    id: 'EXP-002',
    date: '2026-07-21',
    type: 'Phí cầu đường (BOT)',
    amount: 35000,
    vehicleId: 'veh-101',
    licensePlate: '51H-892.45',
    driverId: 'drv-101',
    driverName: 'Nguyễn Văn Hùng',
    note: 'Trạm BOT xa lộ Hà Nội',
    shift: 'SHF-001'
  },
  {
    id: 'EXP-003',
    date: '2026-07-20',
    type: 'Sửa chữa nhỏ',
    amount: 150000,
    vehicleId: 'veh-102',
    licensePlate: '51K-334.12',
    driverId: 'drv-102',
    driverName: 'Trần Minh Tuấn',
    note: 'Vá lốp xe trước tại tiệm gần Q.1',
    shift: 'SHF-002'
  }
];
