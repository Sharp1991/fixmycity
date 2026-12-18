import type { Metadata } from "next";
import MapView from "@/components/MapView";

export const metadata: Metadata = {
  title: "Explore Map",
  description: "Explore civic issues across Meghalaya.",
};

export default function MapPage() {
  return (
    <section className="map-page">
      <div className="container">
        <div className="map-page-heading">
          <div>
            <span className="map-eyebrow">FIXMYCITY · EXPLORE</span>
            <h1>Explore your city</h1>
            <p>
              Discover local issues and follow civic problems across Meghalaya.
            </p>
          </div>
          <div className="map-live-label">
            <span />
            Interactive map
          </div>
        </div>

        <div className="map-information">
          <div>
            <strong>Meghalaya</strong>
            <span>Map view</span>
          </div>
          <div className="map-data-note">
            Issue reports and verified constituency boundaries will appear here
            as the platform's data is added.
          </div>
        </div>

        <div className="map-frame">
          <MapView />
        </div>

        <p className="map-disclaimer">
          Map data is provided by the MapLibre demo tile service. This is an
          initial map preview, not an official administrative boundary map.
        </p>
      </div>
    </section>
  );
}
