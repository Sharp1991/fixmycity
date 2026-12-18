"use client";

import { useCallback, useState } from "react";
import ReportLocationPicker from "@/components/ReportLocationPicker";

const categories = [
  { name: "Roads & Footpaths", icon: "🚧", description: "Potholes, damaged roads and broken footpaths" },
  { name: "Garbage & Sanitation", icon: "🗑️", description: "Waste dumping and uncollected garbage" },
  { name: "Drainage & Sewage", icon: "💧", description: "Blocked drains, flooding and sewage" },
  { name: "Street Lighting", icon: "💡", description: "Broken or non-functioning streetlights" },
  { name: "Water Supply", icon: "🚰", description: "Water leakage and supply problems" },
];

const steps = ["Category", "Location", "Details", "Review"];

export default function ReportPage() {
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState("");
  const [position, setPosition] = useState<[number, number] | null>(null);
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);

  const handleLocation = useCallback((value: [number, number]) => {
    setPosition(value);
  }, []);

  const canContinue =
    (step === 0 && !!category) ||
    (step === 1 && !!position) ||
    (step === 2 && description.trim().length >= 10);

  function nextStep() {
    if (canContinue) setStep((current) => Math.min(current + 1, 3));
  }

  function previousStep() {
    setStep((current) => Math.max(current - 1, 0));
  }

  return (
    <div className="report-page">
      <div className="report-container">
        <div className="report-heading">
          <span className="report-eyebrow">COMMUNITY REPORTING</span>
          <h1>Report an issue</h1>
          <p>
            Help make our city better. Tell us what needs attention and
            help the community follow its progress.
          </p>
        </div>

        <div className="report-progress">
          {steps.map((label, index) => (
            <div
              className={`report-progress-step ${index <= step ? "active" : ""}`}
              key={label}
            >
              <span className="report-step-number">
                {index < step ? "✓" : index + 1}
              </span>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <section className="report-card">
          {step === 0 && (
            <>
              <div className="report-card-heading">
                <span className="report-step-label">STEP 1 OF 4</span>
                <h2>What is the problem?</h2>
                <p>Select the category that best describes the issue.</p>
              </div>

              <div className="report-category-grid">
                {categories.map((item) => (
                  <button
                    type="button"
                    key={item.name}
                    className={`report-category ${category === item.name ? "selected" : ""}`}
                    onClick={() => setCategory(item.name)}
                  >
                    <span className="report-category-icon">{item.icon}</span>
                    <span className="report-category-name">{item.name}</span>
                    <span className="report-category-description">{item.description}</span>
                    <span className="report-category-check">
                      {category === item.name ? "✓" : ""}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="report-card-heading">
                <span className="report-step-label">STEP 2 OF 4</span>
                <h2>Where is the issue?</h2>
                <p>Tap the map to place a marker at the exact location.</p>
              </div>

              <div className="report-map-wrap">
                <ReportLocationPicker
                  position={position}
                  onSelect={handleLocation}
                />
              </div>

              {position ? (
                <div className="report-location-selected">
                  <strong>Location selected</strong>
                  <span>
                    {position[1].toFixed(6)}, {position[0].toFixed(6)}
                  </span>
                </div>
              ) : (
                <p className="report-hint">
                  No location selected yet. Tap the map to place a pin.
                </p>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <div className="report-card-heading">
                <span className="report-step-label">STEP 3 OF 4</span>
                <h2>Tell us more</h2>
                <p>Give the community enough information to understand the problem.</p>
              </div>

              <label className="report-field-label" htmlFor="issue-description">
                Describe the issue
              </label>
              <textarea
                id="issue-description"
                className="report-textarea"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What happened? How long has it been a problem? Is it affecting nearby residents?"
                rows={6}
                maxLength={1500}
              />
              <div className="report-character-count">
                {description.length}/1500 characters · Minimum 10
              </div>

              <label className="report-field-label" htmlFor="issue-photos">
                Add photos <span>(optional)</span>
              </label>
              <label className="report-upload" htmlFor="issue-photos">
                <span className="report-upload-icon">＋</span>
                <strong>Add photos of the problem</strong>
                <span>Choose images from your device · Up to 5 photos</span>
              </label>
              <input
                id="issue-photos"
                className="report-file-input"
                type="file"
                accept="image/*"
                multiple
                onChange={(event) =>
                  setPhotos(Array.from(event.target.files ?? []).slice(0, 5))
                }
              />
              {photos.length > 0 && (
                <p className="report-photo-count">
                  {photos.length} photo{photos.length > 1 ? "s" : ""} selected
                </p>
              )}
            </>
          )}

          {step === 3 && (
            <>
              <div className="report-card-heading">
                <span className="report-step-label">STEP 4 OF 4</span>
                <h2>Review your report</h2>
                <p>Check the information before submitting.</p>
              </div>

              <div className="report-review">
                <div>
                  <span>Category</span>
                  <strong>{category}</strong>
                </div>
                <div>
                  <span>Location coordinates</span>
                  <strong>
                    {position?.[1].toFixed(6)}, {position?.[0].toFixed(6)}
                  </strong>
                </div>
                <div>
                  <span>Description</span>
                  <p>{description}</p>
                </div>
                <div>
                  <span>Photos</span>
                  <strong>{photos.length} selected</strong>
                </div>
              </div>

              <div className="report-demo-notice">
                This is a preview. Report submission and photo storage will
                be enabled when the database is connected.
              </div>
            </>
          )}

          <div className="report-actions">
            {step > 0 ? (
              <button
                type="button"
                className="report-back-button"
                onClick={previousStep}
              >
                Back
              </button>
            ) : (
              <span />
            )}

            {step < 3 ? (
              <button
                type="button"
                className="report-next-button"
                disabled={!canContinue}
                onClick={nextStep}
              >
                Continue
                <span aria-hidden="true"> →</span>
              </button>
            ) : (
              <button
                type="button"
                className="report-next-button"
                disabled
                title="Submission will be enabled after database setup"
              >
                Submit report
              </button>
            )}
          </div>
        </section>

        <p className="report-privacy-note">
          No account is required to report an issue. Please do not include
          personal or sensitive information in your report.
        </p>
      </div>
    </div>
  );
}
