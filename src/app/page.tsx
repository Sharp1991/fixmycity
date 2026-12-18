import Link from "next/link";

const categories = [
  { icon: "▤", name: "Roads & Footpaths", description: "Potholes, damaged roads and footpaths" },
  { icon: "♧", name: "Garbage & Sanitation", description: "Waste collection and illegal dumping" },
  { icon: "▦", name: "Drainage & Sewage", description: "Blocked drains and overflowing sewage" },
  { icon: "☀", name: "Street Lighting", description: "Broken streetlights and dark areas" },
  { icon: "≈", name: "Water Supply", description: "Leaks, shortages and water problems" },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">A platform for better communities</div>

            <h1>
              Your city.
              <br />
              Your voice.
              <br />
              <span>Your responsibility.</span>
            </h1>

            <p className="hero-description">
              See what's happening in your neighbourhood, report civic
              problems and follow their progress towards resolution.
            </p>

            <div className="hero-actions">
              <Link href="/report" className="button button-primary">
                + Report an Issue
              </Link>
              <Link href="/map" className="button button-outline">
                Explore the Map →
              </Link>
            </div>

            <p className="hero-note">
              Public reporting. Transparent progress. Stronger communities.
            </p>
          </div>

          <div className="map-preview" aria-label="Illustrative map preview">
            <div className="map-water" />
            <div className="map-road" />
            <div className="map-road secondary" />
            <div className="map-label">COMMUNITY ISSUE MAP</div>
            <span className="map-pin pin-one" />
            <span className="map-pin pin-two" />
            <span className="map-pin pin-three" />
            <div className="map-caption">
              Interactive community map coming soon.
              <br />
              Map markers shown here are illustrative.
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">Report what matters</div>
              <h2>What needs attention in your area?</h2>
              <p className="section-description">
                Help identify everyday civic problems and bring them into public view.
              </p>
            </div>
          </div>

          <div className="category-grid">
            {categories.map((category) => (
              <Link
                href="/report"
                className="category-card"
                key={category.name}
              >
                <div className="category-icon" aria-hidden="true">
                  {category.icon}
                </div>
                <h3>{category.name}</h3>
                <p>{category.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">Stay informed</div>
              <h2>Recent community reports</h2>
              <p className="section-description">
                Discover reported problems and follow their progress.
              </p>
            </div>
            <Link href="/reports" className="text-link">
              View all reports →
            </Link>
          </div>

          <div className="empty-state">
            <div className="empty-icon" aria-hidden="true">⌕</div>
            <h3>No community reports yet</h3>
            <p>
              Once reports are submitted, they will appear here with
              photographs, locations and progress updates.
            </p>
            <Link href="/report" className="button button-primary">
              Submit the first report
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">Local accountability</div>
              <h2>Explore by constituency</h2>
              <p className="section-description">
                Understand civic issues at the local area level and see
                how communities are progressing.
              </p>
            </div>
          </div>

          <div className="constituency-panel">
            <div>
              <h3>Every neighbourhood deserves attention.</h3>
              <p>
                Explore constituency boundaries, discover local reports
                and compare issue progress across different areas.
                Constituency data will be added as the map is developed.
              </p>
            </div>
            <Link href="/constituencies" className="button button-primary">
              Explore constituencies →
            </Link>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container cta-content">
          <div>
            <h2>See a problem? Speak up.</h2>
            <p>
              A better community starts when people take notice and take action.
            </p>
          </div>
          <Link href="/report" className="button button-primary">
            Report an Issue
          </Link>
        </div>
      </section>
    </>
  );
}
