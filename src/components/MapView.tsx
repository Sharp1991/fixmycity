"use client";

import { useEffect, useRef } from "react";
import { Map, NavigationControl, GeolocateControl } from "maplibre-gl";

export default function MapView() {
  const mapContainer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    const map = new Map({
      container: mapContainer.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [91.8933, 25.5788],
      zoom: 8,
      attributionControl: {},
    });

    map.addControl(
      new NavigationControl(),
      "top-right"
    );

    map.addControl(
      new GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
        trackUserLocation: true,
      }),
      "top-right"
    );

    return () => map.remove();
  }, []);

  return <div ref={mapContainer} className="explore-map" />;
}
