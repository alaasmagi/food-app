import type { MapStyleElement, Region } from 'react-native-maps';

/** Dark Google Maps style for Android; iOS uses Apple Maps' native dark mode instead. */
export const darkMapStyle: MapStyleElement[] = [
  { elementType: 'geometry', stylers: [{ color: '#0D0E11' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0D0E11' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#9FA2A5' }] },
  {
    featureType: 'administrative',
    elementType: 'geometry',
    stylers: [{ color: '#525457' }],
  },
  {
    featureType: 'poi',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#717376' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'geometry',
    stylers: [{ color: '#141619' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#26282B' }],
  },
  {
    featureType: 'road',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#9FA2A5' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#3E4043' }],
  },
  {
    featureType: 'transit',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#717376' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#07080B' }],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#525457' }],
  },
];

export const DEFAULT_REGION: Region = {
  latitude: 59.437,
  longitude: 24.7536,
  latitudeDelta: 0.4,
  longitudeDelta: 0.4,
};

export function regionForCoordinates(
  coords: { latitude: number; longitude: number }[],
): Region {
  if (coords.length === 0) return DEFAULT_REGION;

  let minLat = coords[0].latitude;
  let maxLat = coords[0].latitude;
  let minLon = coords[0].longitude;
  let maxLon = coords[0].longitude;

  for (const c of coords) {
    minLat = Math.min(minLat, c.latitude);
    maxLat = Math.max(maxLat, c.latitude);
    minLon = Math.min(minLon, c.longitude);
    maxLon = Math.max(maxLon, c.longitude);
  }

  const latitudeDelta = Math.max((maxLat - minLat) * 1.4, 0.02);
  const longitudeDelta = Math.max((maxLon - minLon) * 1.4, 0.02);

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLon + maxLon) / 2,
    latitudeDelta,
    longitudeDelta,
  };
}
