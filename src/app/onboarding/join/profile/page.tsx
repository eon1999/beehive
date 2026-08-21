"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createMembership, validateInviteCode } from "@/lib/actions/org";

const INTERESTS = [
  { label: "Environment", color: "#5B8C5A" },
  { label: "Community", color: "#8E6BAE" },
  { label: "Education", color: "#3E6E8E" },
  { label: "Health", color: "#B15C6B" },
  { label: "Animals", color: "#8A5A17" },
  { label: "Arts", color: "#557A46" },
];

const TRANSPORT_OPTIONS = [
  { value: "car", label: "Have a car" },
  { value: "ride", label: "Need a ride" },
  { value: "none", label: "Not driving" },
] as const;

const GRADE_OPTIONS = ["9", "10", "11", "12"] as const;

export default function JoinProfilePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-hive-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-hive-accent" />
      </div>
    }>
      <JoinProfileContent />
    </Suspense>
  );
}

function JoinProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteCode = searchParams.get("code") || "";

  // Onboarding state
  const [step, setStep] = useState(1); // 1 = profile, 2 = interests, 3 = welcome
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    grade: "11",
    interests: [] as string[],
    transport: "none" as "car" | "ride" | "none",
  });
  const [orgName, setOrgName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Fetch org name from invite code on mount
  useEffect(() => {
    if (inviteCode) {
      fetchOrgName(inviteCode);
    }
  }, [inviteCode]);

  const fetchOrgName = async (code: string) => {
    try {
      const result = await validateInviteCode(code);
      if (result.success && result.org) {
        setOrgName(result.org.name);
      }
    } catch {
      // Ignore errors, orgName will remain empty
    }
  };

  // Validate step requirements
  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.name.trim().length > 0 && formData.email.trim().length > 3;
      case 2:
        return true; // Interests/transport are optional
      case 3:
        return true;
      default:
        return false;
    }
  };

  const handleInputChange = (field: string, value: string | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleInterestToggle = (interest: string) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const handleTransportSelect = (value: "car" | "ride" | "none") => {
    setFormData((prev) => ({ ...prev, transport: value }));
  };

  const handleNext = async () => {
    if (!canProceed()) return;

    if (step < 3) {
      setStep((prev) => prev + 1);
    } else {
      // Step 3 - Submit and redirect
      setIsSubmitting(true);
      setError("");
      try {
        const result = await createMembership({
          inviteCode,
          name: formData.name,
          email: formData.email,
          grade: formData.grade,
          interests: formData.interests,
          transport: formData.transport,
        });

        if (result.success && result.orgId) {
          router.push(`/dashboard/${result.orgId}`);
          router.refresh();
        } else {
          setError(result.error || "Failed to complete onboarding. Please try again.");
        }
      } catch {
        setError("Failed to complete onboarding. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleBack = () => {
    if (step > 1) setStep((prev) => prev - 1);
  };

  const firstName = formData.name.trim().split(" ")[0] || "friend";

  // Progress bar width calculation
  const progressWidth = { 1: "33%", 2: "66%", 3: "100%" };

  return (
    <div className="min-h-screen bg-hive-bg flex flex-col">
      <header className="bg-white border-b border-hive-border sticky top-0 z-40">
        <div className="mx-auto max-w-[1280px] px-5 h-[68px] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="h-[34px] w-[30px] flex-shrink-0 relative overflow-hidden"
              style={{
                clipPath:
                  "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 25%, 0% 75%)",
                backgroundColor: "#F0A93E",
              }}
              aria-hidden="true"
            >
              <div
                className="absolute left-0 right-0 h-[5px]"
                style={{
                  top: "9px",
                  backgroundColor: "#2E2418",
                  opacity: 0.85,
                }}
              />
              <div
                className="absolute left-0 right-0 h-[5px]"
                style={{
                  top: "20px",
                  backgroundColor: "#2E2418",
                  opacity: 0.85,
                }}
              />
            </div>
            <span className="font-quicksand font-bold text-[19px] text-hive-text-primary tracking-tight">
              Beehive
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-xl">
          {/* Progress Bar */}
          <div className="mb-6" role="progressbar" aria-valuenow={step * 33} aria-valuemin={0} aria-valuemax={100} aria-label="Onboarding progress">
            <div className="h-[5px] bg-hive-border rounded-full overflow-hidden">
              <div
                className="h-full bg-hive-accent transition-all duration-300 ease-out"
                style={{ width: progressWidth[step as keyof typeof progressWidth] }}
              />
            </div>
          </div>

          <div className="bg-white rounded-[22px] p-8 shadow-sm border border-hive-border">
            {/* Step 1: Create Profile */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="mb-6">
                  <h2 className="text-page-title mb-1">Create your profile</h2>
                  <p className="text-body-sm text-hive-text-secondary">
                    We&apos;ll share this with {orgName || "your club"}
                  </p>
                </div>

                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Full name"
                  className="input"
                  autoFocus
                  aria-label="Full name"
                />

                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="Email address"
                  className="input"
                  aria-label="Email address"
                />

                <select
                  value={formData.grade}
                  onChange={(e) => handleInputChange("grade", e.target.value)}
                  className="input"
                  aria-label="Grade"
                >
                  {GRADE_OPTIONS.map((grade) => (
                    <option key={grade} value={grade}>
                      Grade {grade}
                    </option>
                  ))}
                </select>

                {error && (
                  <p className="text-body-sm text-hive-status-error" role="alert">
                    {error}
                  </p>
                )}
              </div>
            )}

            {/* Step 2: Interests & Preferences */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="mb-2">
                  <h2 className="text-page-title mb-1">Interests & preferences</h2>
                  <p className="text-body-sm text-hive-text-secondary">
                    Help us personalize your experience (optional)
                  </p>
                </div>

                <div>
                  <p className="text-body-xs font-bold text-hive-text-tertiary mb-3">
                    What causes are you into?
                  </p>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Interests">
                    {INTERESTS.map((interest) => {
                      const selected = formData.interests.includes(interest.label);
                      return (
                        <button
                          key={interest.label}
                          type="button"
                          onClick={() => handleInterestToggle(interest.label)}
                          className={`pill transition-all ${
                            selected
                              ? `text-white`
                              : "text-hive-text-secondary border-hive-border"
                          }`}
                          style={{
                            backgroundColor: selected ? interest.color : "#FFFFFF",
                            borderColor: selected ? interest.color : "#EFE2C8",
                          }}
                          aria-pressed={selected}
                        >
                          {interest.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-body-xs font-bold text-hive-text-tertiary mb-3">
                    Getting to events
                  </p>
                  <div className="flex gap-2" role="group" aria-label="Transportation">
                    {TRANSPORT_OPTIONS.map((option) => {
                      const selected = formData.transport === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => handleTransportSelect(option.value)}
                          className={`flex-1 text-center pill transition-all text-sm ${
                            selected
                              ? "text-white border-hive-accent"
                              : "text-hive-text-secondary border-hive-border"
                          }`}
                          style={{
                            backgroundColor: selected ? "#F0A93E" : "#FFFFFF",
                            borderColor: selected ? "#F0A93E" : "#EFE2C8",
                          }}
                          aria-pressed={selected}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {error && (
                  <p className="text-body-sm text-hive-status-error" role="alert">
                    {error}
                  </p>
                )}
              </div>
            )}

            {/* Step 3: Welcome */}
            {step === 3 && (
              <div className="text-center py-6">
                <div
                  className="mx-auto mb-6 relative"
                  style={{
                    width: "64px",
                    height: "70px",
                    clipPath:
                      "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 25%, 0% 75%)",
                    backgroundColor: "#F0A93E",
                  }}
                  aria-hidden="true"
                >
                  <div
                    className="absolute left-0 right-0 h-[9px]"
                    style={{
                      top: "18px",
                      backgroundColor: "#2E2418",
                      opacity: 0.85,
                    }}
                  />
                  <div
                    className="absolute left-0 right-0 h-[9px]"
                    style={{
                      top: "38px",
                      backgroundColor: "#2E2418",
                      opacity: 0.85,
                    }}
                  />
                </div>
                <h2 className="text-page-title mb-2">
                  Welcome to the hive, {firstName}!
                </h2>
                <p className="text-body-sm text-hive-text-secondary mb-6">
                  You&apos;re in. Head to your dashboard to see upcoming events and
                  start logging hours.
                </p>

                {error && (
                  <p className="text-body-sm text-hive-status-error mb-4" role="alert">
                    {error}
                  </p>
                )}

                <button
                  onClick={handleNext}
                  disabled={isSubmitting}
                  className={`btn-primary w-full py-3.5 text-[15px] ${
                    isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  {isSubmitting ? "Joining..." : "Go to dashboard"}
                </button>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-2.5 mt-8 pt-4 border-t border-hive-border">
              {(step > 1 && step < 3) && (
                <button
                  onClick={handleBack}
                  className="btn-outline flex-1 py-3 text-[14px]"
                >
                  Back
                </button>
              )}
              <button
                onClick={handleNext}
                disabled={!canProceed() || isSubmitting}
                className={`btn-primary flex-1 py-3 text-[14.5px] ${
                  !canProceed() || isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {step < 3 ? "Continue" : isSubmitting ? "Joining..." : "Go to dashboard"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}