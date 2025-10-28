import { supabase, Hospital } from '../lib/supabase';

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export interface HospitalWithDistance extends Hospital {
  distance: number;
}

export async function getNearbyHospitals(
  latitude?: number,
  longitude?: number
): Promise<HospitalWithDistance[]> {
  const { data, error } = await supabase
    .from('hospitals')
    .select('*')
    .order('rating', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch hospitals: ${error.message}`);
  }

  const hospitals = data as Hospital[];

  if (latitude && longitude) {
    const hospitalsWithDistance = hospitals.map((hospital) => ({
      ...hospital,
      distance: calculateDistance(latitude, longitude, hospital.latitude, hospital.longitude)
    }));

    return hospitalsWithDistance.sort((a, b) => a.distance - b.distance);
  }

  return hospitals.map((hospital) => ({
    ...hospital,
    distance: 0
  }));
}

export function getCurrentLocation(): Promise<{ latitude: number; longitude: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
      },
      (error) => {
        reject(new Error(`Location error: ${error.message}`));
      }
    );
  });
}
