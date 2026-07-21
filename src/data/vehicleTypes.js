export const VEHICLE_TYPES = [
  {
    id: 'car_4s',
    name: 'Taxi 4 Chỗ Standard',
    tagline: 'Tiết kiệm & Phổ thông',
    capacity: '4 Hành khách',
    baseFare: 15000, // VNĐ cho 1km đầu
    perKmRate: 14000, // VNĐ/km
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80',
    description: 'Dòng xe Sedan 4 chỗ êm ái, phù hợp nhu cầu di chuyển hàng ngày.',
    badge: 'Phổ biến nhất'
  },
  {
    id: 'car_7s',
    name: 'Taxi 7 Chỗ SUV/MPV',
    tagline: 'Rộng rãi cho gia đình & nhóm',
    capacity: '7 Hành khách',
    baseFare: 18000,
    perKmRate: 17000,
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=600&q=80',
    description: 'Dòng xe 7 chỗ gầm cao, khoang hành lý rộng, lý tưởng cho đi sân bay.',
    badge: 'Đại gia đình'
  },
  {
    id: 'car_luxury',
    name: 'Taxi Lux VIP Sedan',
    tagline: 'Xe sang trọng & Tài xế VIP',
    capacity: '4 Hành khách',
    baseFare: 30000,
    perKmRate: 25000,
    image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=600&q=80',
    description: 'Dòng xe Mercedes/Camry cao cấp, tài xế áo sơ mi hỗ trợ mang vác hành lý.',
    badge: 'Đẳng cấp'
  },
  {
    id: 'car_eco',
    name: 'Taxi Điện Green Eco',
    tagline: 'Thân thiện môi trường, 0 phát thải',
    capacity: '4 Hành khách',
    baseFare: 14000,
    perKmRate: 13500,
    image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=600&q=80',
    description: 'Xe taxi điện vận hành mượt mà, không tiếng ồn động cơ.',
    badge: 'Sống Xanh'
  },
  {
    id: 'bike_eco',
    name: 'Taxi Xe Máy Bike Express',
    tagline: 'Nhanh chóng trong giờ cao điểm',
    capacity: '1 Hành khách',
    baseFare: 12000,
    perKmRate: 7000,
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
    description: 'Luồn lách hẻm phố dễ dàng, kèm mũ bảo hiểm sạch sẽ.',
    badge: 'Siêu tốc'
  }
];
