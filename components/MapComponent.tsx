
import React, { useEffect, useRef, useState } from 'react';
import { GraniteSample } from '../types';
import L from 'leaflet';

interface MapComponentProps {
  samples: GraniteSample[];
  onSampleClick: (sample: GraniteSample) => void;
  onBoundsChange?: (visibleSampleIds: string[]) => void;
  selectedSampleId?: string;
}

const MapComponent: React.FC<MapComponentProps> = ({ 
  samples, 
  onSampleClick, 
  onBoundsChange,
  selectedSampleId 
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const [isFilterActive, setIsFilterActive] = useState(false);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    mapRef.current = L.map(mapContainerRef.current).setView([37.734, -119.637], 4);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapRef.current);

    // Track movement for filtering
    mapRef.current.on('moveend', () => {
      if (onBoundsChange) {
        const bounds = mapRef.current?.getBounds();
        if (bounds) {
          const visibleIds = samples
            .filter(s => bounds.contains([s.location.lat, s.location.lng]))
            .map(s => s.id);
          onBoundsChange(visibleIds);
        }
      }
    });

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Sync Markers
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing markers
    // Fix: Cast Object.values to L.Marker[] to resolve 'unknown' type inference error
    (Object.values(markersRef.current) as L.Marker[]).forEach(m => m.remove());
    markersRef.current = {};

    samples.forEach(sample => {
      const marker = L.marker([sample.location.lat, sample.location.lng])
        .addTo(mapRef.current!)
        .bindPopup(`
          <div class="p-1">
            <p class="font-bold text-blue-600 mb-0">${sample.name}</p>
            <p class="text-xs text-gray-500">${sample.formation}</p>
            <p class="text-xs mt-1">Age: <b>${sample.age} Ma</b></p>
          </div>
        `);

      marker.on('click', () => onSampleClick(sample));
      markersRef.current[sample.id] = marker;
    });

    // Auto-fit bounds on first load or data change
    if (samples.length > 0) {
      // Fix: Cast Object.values to L.Marker[] for type-safe featureGroup creation
      const group = L.featureGroup(Object.values(markersRef.current) as L.Marker[]);
      mapRef.current.fitBounds(group.getBounds().pad(0.1));
    }
  }, [samples]);

  // Handle Selection Highlighting
  useEffect(() => {
    if (selectedSampleId && markersRef.current[selectedSampleId]) {
      const marker = markersRef.current[selectedSampleId];
      marker.openPopup();
      mapRef.current?.panTo(marker.getLatLng());
    }
  }, [selectedSampleId]);

  const zoomToFit = () => {
    // Fix: Explicitly cast values to L.Marker[]
    const markers = Object.values(markersRef.current) as L.Marker[];
    if (markers.length > 0) {
      const group = L.featureGroup(markers);
      mapRef.current?.fitBounds(group.getBounds().pad(0.2));
    }
  };

  return (
    <div className="relative w-full h-full rounded-lg overflow-hidden border border-gray-200 shadow-inner">
      <div ref={mapContainerRef} className="w-full h-full z-0" />
      
      {/* Map Overlay Controls */}
      <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
        <button 
          onClick={zoomToFit}
          className="bg-white p-2 rounded-lg shadow-md hover:bg-gray-50 text-gray-700 transition-colors flex items-center justify-center w-10 h-10 border border-gray-200"
          title="Zoom to all samples"
        >
          <i className="fas fa-expand-arrows-alt"></i>
        </button>
        <button 
          onClick={() => setIsFilterActive(!isFilterActive)}
          className={`p-2 rounded-lg shadow-md transition-colors flex items-center justify-center w-10 h-10 border ${
            isFilterActive ? 'bg-blue-600 text-white border-blue-700' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
          }`}
          title={isFilterActive ? "Spatial filtering active" : "Enable spatial filtering"}
        >
          <i className="fas fa-filter"></i>
        </button>
      </div>

      {isFilterActive && (
        <div className="absolute bottom-4 left-4 z-[1000] bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-pulse flex items-center gap-2">
          <i className="fas fa-bullseye"></i>
          SPATIAL FILTERING ACTIVE
        </div>
      )}
    </div>
  );
};

export default MapComponent;
