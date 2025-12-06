// haversine.js
// Calculate geographic distance between two points using Haversine formula

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param {number} lat1 - Latitude of point 1 (degrees)
 * @param {number} lon1 - Longitude of point 1 (degrees)
 * @param {number} lat2 - Latitude of point 2 (degrees)
 * @param {number} lon2 - Longitude of point 2 (degrees)
 * @returns {number} Distance in kilometers
 */
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in kilometers

  // Convert degrees to radians
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return distance;
}

/**
 * Find the nearest gateway to a given location
 * @param {number} deviceLat - Device latitude
 * @param {number} deviceLon - Device longitude
 * @param {Array} gateways - Array of gateway objects with {address, lat, lon}
 * @returns {Object} Nearest gateway with distance
 */
function findNearestGateway(deviceLat, deviceLon, gateways) {
  if (!gateways || gateways.length === 0) {
    throw new Error("No gateways available");
  }

  let nearestGateway = null;
  let minDistance = Infinity;

  for (const gateway of gateways) {
    const distance = haversineDistance(
      deviceLat,
      deviceLon,
      gateway.lat,
      gateway.lon
    );

    if (distance < minDistance) {
      minDistance = distance;
      nearestGateway = gateway;
    }
  }

  return {
    gateway: nearestGateway,
    distance: minDistance.toFixed(2), // Distance in km with 2 decimal places
  };
}

module.exports = {
  haversineDistance,
  findNearestGateway,
};
