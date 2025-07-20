import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import polyline from '@mapbox/polyline';

// Fix for default markers in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Route map component for displaying GPX routes
export function RouteMap({ route, activityType = 'RUNNING', className = '' }) {
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);

  const getRouteColor = () => {
    return '#9333ea'; 
  };

  useEffect(() => {
    if (!mapRef.current || !route) return;

    // Initialize map if it doesn't exist
    if (!leafletMapRef.current) {
      leafletMapRef.current = L.map(mapRef.current, {
        zoomControl: true,
        scrollWheelZoom: true,
        dragging: true,
        tap: true,
        touchZoom: true
      });

      // Add OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
      }).addTo(leafletMapRef.current);
    }

    const map = leafletMapRef.current;

    // Clear existing layers (except tile layer)
    map.eachLayer((layer) => {
      if (!layer._url) { // Keep tile layers, remove others
        map.removeLayer(layer);
      }
    });

    try {
      // Decode the polyline
      const coordinates = polyline.decode(route);
      
      if (coordinates && coordinates.length > 0) {
        // Convert to Leaflet LatLng format and create polyline
        const latLngs = coordinates.map(coord => [coord[0], coord[1]]);
        
        const routeLine = L.polyline(latLngs, {
          color: getRouteColor(),
          weight: 4,
          opacity: 0.8,
          smoothFactor: 1.0
        }).addTo(map);

        // Add start marker (green)
        if (latLngs.length > 0) {
          const startIcon = L.divIcon({
            className: 'custom-div-icon',
            html: '<div style="background-color: #22c55e; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 1px 3px rgba(0,0,0,0.3);"></div>',
            iconSize: [12, 12],
            iconAnchor: [6, 6]
          });
          
          L.marker(latLngs[0], { icon: startIcon })
            .bindTooltip('Start', { permanent: false, direction: 'top' })
            .addTo(map);
        }

        // Add end marker (red) - only if different from start
        if (latLngs.length > 1) {
          const endIcon = L.divIcon({
            className: 'custom-div-icon',
            html: '<div style="background-color: #ef4444; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 1px 3px rgba(0,0,0,0.3);"></div>',
            iconSize: [12, 12],
            iconAnchor: [6, 6]
          });
          
          const endPoint = latLngs[latLngs.length - 1];
          const startPoint = latLngs[0];
          
          // Only add end marker if it's significantly different from start
          const distance = Math.sqrt(
            Math.pow(endPoint[0] - startPoint[0], 2) + 
            Math.pow(endPoint[1] - startPoint[1], 2)
          );
          
          if (distance > 0.001) { // Roughly 100m difference
            L.marker(endPoint, { icon: endIcon })
              .bindTooltip('Finish', { permanent: false, direction: 'top' })
              .addTo(map);
          }
        }

        // Fit map to route bounds with padding
        const bounds = routeLine.getBounds();
        map.fitBounds(bounds, { padding: [20, 20] });
      }
    } catch (error) {
      console.error('Error decoding polyline:', error);
      
      // Show a message on the map
      const mapCenter = map.getCenter();
      L.popup()
        .setLatLng(mapCenter)
        .setContent('<div class="text-sm text-red-600">Unable to display route</div>')
        .openOn(map);
    }

    // Cleanup function
    return () => {
      // Map cleanup will be handled by the component unmount
    };
  }, [route, activityType]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, []);

  if (!route) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 rounded-lg ${className}`}>
        <div className="text-center text-gray-500">
          <p className="text-sm">No route data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <div 
        ref={mapRef} 
        className="w-full h-full rounded-lg overflow-hidden border border-gray-200"
        style={{ minHeight: '400px' }}
      />
    </div>
  );
} 