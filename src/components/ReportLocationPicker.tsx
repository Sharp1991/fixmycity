"use client";

import { useEffect, useRef } from "react";
import { Map, Marker, NavigationControl } from "maplibre-gl";

type Props = {
  position: [number, number] | null;
  onSelect: (position: [number, number]) => void;
};

export default function ReportLocationPicker({ position, onSelect }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    if (!container.current) return;

    const map = new Map({
      container: container.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: position ?? [91.8933, 25.5788],
      zoom: position ? 15 : 12,
    });

    mapRef.current = map;
    map.addControl(new NavigationControl(), "top-right");

    map.on("click", (event) => {
      const selected: [number, number] = [
        event.lngLat.lng,
        event.lngLat.lat,
      ];

      markerRef.current?.remove();
      markerRef.current = new Marker({ color: "#D96C5F" })
        .setLngLat(selected)
        .addTo(map);

      onSelectRef.current(selected);
    });

    return () => {
      markerRef.current?.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !position) return;

    markerRef.current?.remove();
    markerRef.current = new Marker({ color: "#D96C5F" })
      .setLngLat(position)
      .addTo(map);

    map.flyTo({ center: position, zoom: 15 });
  }, [position]);

  return <div ref={container} className="report-location-map" />;
}
