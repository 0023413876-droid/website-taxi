// Haversine formula to compute straight-line distance in kilometers
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const dist = R * c;
  // Apply a road curvature factor (approx 1.35x straight line)
  return Math.round(dist * 1.35 * 10) / 10;
}

// Calculate estimated travel time in minutes based on distance & average speed (28 km/h in city)
export function calculateEtaMins(distanceKm) {
  const avgSpeed = 28; // km/h
  const hours = distanceKm / avgSpeed;
  const mins = Math.ceil(hours * 60);
  return Math.max(mins, 3); // minimum 3 mins
}

// Fare calculation engine: Base Fare + (Distance - 1km) * perKmRate * Surge Multiplier
export function computeFare({ vehicle, distanceKm, surgeMultiplier = 1.0 }) {
  if (!vehicle) return 0;
  
  const base = vehicle.baseFare;
  const extraKm = Math.max(0, distanceKm - 1);
  const rawFare = base + extraKm * vehicle.perKmRate;
  
  const surgedFare = rawFare * surgeMultiplier;
  
  // Round to nearest 1,000 VNĐ
  return Math.round(surgedFare / 1000) * 1000;
}

// Format currency into VNĐ format (e.g. 150.000 đ)
export function formatVnd(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}

// Interpolate points along a route line for smooth animated map movement
export function generateRoutePoints(startCoords, endCoords, numSteps = 40) {
  const points = [];
  const [startLat, startLng] = startCoords;
  const [endLat, endLng] = endCoords;

  for (let i = 0; i <= numSteps; i++) {
    const t = i / numSteps;
    // Add slight curve for realism
    const midCurve = Math.sin(t * Math.PI) * 0.003;
    const lat = startLat + (endLat - startLat) * t + midCurve;
    const lng = startLng + (endLng - startLng) * t;
    points.push([lat, lng]);
  }
  return points;
}
