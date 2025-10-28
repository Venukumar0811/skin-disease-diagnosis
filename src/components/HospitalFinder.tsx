import { MapPin, Phone, Star, Navigation, ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { HospitalWithDistance, getNearbyHospitals, getCurrentLocation } from '../services/hospitalService';

interface HospitalFinderProps {
  onBack: () => void;
}

export default function HospitalFinder({ onBack }: HospitalFinderProps) {
  const [hospitals, setHospitals] = useState<HospitalWithDistance[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    loadHospitals();
  }, []);

  const loadHospitals = async () => {
    try {
      setLoading(true);
      let location = null;
      try {
        location = await getCurrentLocation();
        setUserLocation(location);
      } catch {
        console.log('Location access denied, showing all hospitals');
      }

      const hospitalsData = await getNearbyHospitals(
        location?.latitude,
        location?.longitude
      );
      setHospitals(hospitalsData);
    } catch (error) {
      console.error('Error loading hospitals:', error);
      alert('Failed to load hospitals. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const openInMaps = (hospital: HospitalWithDistance) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${hospital.latitude},${hospital.longitude}`;
    window.open(url, '_blank');
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:text-blue-100 transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Results
          </button>
          <div className="flex items-center gap-3">
            <MapPin className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Nearby Hospitals</h2>
              <p className="text-blue-100 text-sm">
                {userLocation ? 'Sorted by distance from your location' : 'Enable location for distance sorting'}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : hospitals.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <MapPin className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>No hospitals found.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {hospitals.map((hospital) => (
                <div
                  key={hospital.id}
                  className="border border-gray-200 rounded-xl p-5 hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {hospital.name}
                      </h3>
                      <div className="flex items-center gap-2 mb-2">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="font-semibold text-gray-900">{hospital.rating.toFixed(1)}</span>
                        <span className="text-gray-500 text-sm">rating</span>
                      </div>
                    </div>
                    {userLocation && hospital.distance > 0 && (
                      <div className="bg-blue-50 px-3 py-1 rounded-lg">
                        <span className="text-blue-600 font-semibold text-sm">
                          {hospital.distance.toFixed(1)} km
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-start gap-2 text-gray-700">
                      <MapPin className="w-4 h-4 mt-1 flex-shrink-0" />
                      <span className="text-sm">{hospital.address}</span>
                    </div>
                    {hospital.phone && (
                      <div className="flex items-center gap-2 text-gray-700">
                        <Phone className="w-4 h-4 flex-shrink-0" />
                        <a
                          href={`tel:${hospital.phone}`}
                          className="text-sm hover:text-blue-600 transition-colors"
                        >
                          {hospital.phone}
                        </a>
                      </div>
                    )}
                  </div>

                  {hospital.specialties.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {hospital.specialties.map((specialty, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full"
                        >
                          {specialty}
                        </span>
                      ))}
                    </div>
                  )}

                  <button
                    onClick={() => openInMaps(hospital)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-semibold hover:shadow-md transition-all duration-300"
                  >
                    <Navigation className="w-4 h-4" />
                    Get Directions
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
