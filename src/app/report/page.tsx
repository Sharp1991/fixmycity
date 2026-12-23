"use client";

import { useCallback, useEffect, useState } from "react";
import ReportLocationPicker from "@/components/ReportLocationPicker";

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
}

const steps = ["Category", "Location", "Details", "Review"];

export default function ReportPage() {
  const [step, setStep] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState<number | null>(null);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");
  const [position, setPosition] = useState<[number, number] | null>(null);
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [submittedReference, setSubmittedReference] = useState("");

  useEffect(() => {
    async function loadCategories() {
      try {
        const response = await fetch("/api/categories");

        if (!response.ok) {
          throw new Error("Unable to load categories.");
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.categories)) {
          throw new Error("Invalid category response.");
        }

        setCategories(data.categories);
      } catch (error) {
        setCategoryError(
          error instanceof Error ? error.message : "Something went wrong."
        );
      } finally {
        setCategoryLoading(false);
      }
    }

    loadCategories();
  }, []);

  const handleLocation = useCallback((value: [number, number]) => {
    setPosition(value);
  }, []);

  const canContinue =
    (step === 0 && category !== null) ||
    (step === 1 && !!position) ||
    (step === 2 && description.trim().length >= 10);

  function nextStep() {
    if (canContinue) setStep((current) => Math.min(current + 1, 3));
  }

  function previousStep() {
    setStep((current) => Math.max(current - 1, 0));
  }

  async function submitReport() {
    if (!category || !position || description.trim().length < 10 || submitting) {
      return;
    }

    setSubmitting(true);
    setSubmissionError("");

    try {
      const formData = new FormData();
      formData.append("categoryId", String(category));
      formData.append("longitude", String(position[0]));
      formData.append("latitude", String(position[1]));
      formData.append("description", description.trim());

      photos.forEach((photo) => {
        formData.append("photos", photo);
      });

      const response = await fetch("/api/reports", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.report?.referenceCode) {
        throw new Error(data.message || "Unable to submit your report.");
      }

      setSubmittedReference(data.report.referenceCode);
    } catch (error) {
      setSubmissionError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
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

              {categoryLoading && <p>Loading categories...</p>}

              {categoryError && (
                <p role="alert">{categoryError}</p>
              )}

              {!categoryLoading && !categoryError && categories.length === 0 && (
                <p>No categories are currently available.</p>
              )}

              <div className="report-category-grid">
                {categories.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={`report-category ${category === item.id ? "selected" : ""}`}
                    onClick={() => setCategory(item.id)}
                  >
                    <span className="report-category-icon">{item.icon}</span>
                    <span className="report-category-name">{item.name}</span>
                    <span className="report-category-description">{item.description}</span>
                    <span className="report-category-check">
                      {category === item.id ? "✓" : ""}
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
                <span>JPEG, PNG or WebP · Maximum 5 photos · 2 MB each</span>
              </label>
              <input
                id="issue-photos"
                className="report-file-input"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                multiple
                onChange={(event) => {
                  const selected = Array.from(event.target.files ?? []);
                  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
                  const valid = selected.slice(0, 5).filter(
                    (file) => allowedTypes.includes(file.type) && file.size <= 2 * 1024 * 1024
                  );

                  if (selected.length > 5) {
                    setSubmissionError("You can select a maximum of 5 photos.");
                  } else if (valid.length !== selected.length) {
                    setSubmissionError("Use JPEG, PNG or WebP photos, each 2 MB or smaller.");
                  } else {
                    setSubmissionError("");
                  }

                  setPhotos(valid);
                  event.target.value = "";
                }}
              />
              {photos.length > 0 && (
                <div className="report-photo-count">
                  <strong>{photos.length} photo{photos.length > 1 ? "s" : ""} selected</strong>
                  {photos.map((photo, index) => (
                    <div key={`${photo.name}-${index}`}>
                      {photo.name} · {(photo.size / 1024).toFixed(0)} KB
                    </div>
                  ))}
                </div>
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

              {submittedReference && (
                <div className="report-demo-notice" role="status">
                  <strong>Report submitted successfully!</strong>
                  <p>Your reference number: {submittedReference}</p>
                  <p>Your report is awaiting verification.</p>
                </div>
              )}

              {submissionError && (
                <p role="alert">{submissionError}</p>
              )}

              <div className="report-review">
                <div>
                  <span>Category</span>
                  <strong>{categories.find((item) => item.id === category)?.name ?? "Unknown"}</strong>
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
                Your report will be submitted for verification.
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
                disabled={submitting || !!submittedReference}
                onClick={submitReport}
              >
                {submitting
                  ? "Submitting..."
                  : submittedReference
                    ? "Report submitted"
                    : "Submit report"}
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
