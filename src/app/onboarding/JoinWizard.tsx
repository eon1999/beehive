"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { validateInviteCode } from "@/lib/actions/org";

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

interface JoinWizardProps {
  onClose: () => void;
}

function JoinWizardContent({ onClose }: JoinWizardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteCode = searchParams.get("code") || "";

  // Onboarding state
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    code: inviteCode,
    name: "",
    email: "",
    grade: "11",
    interests: [] as string[],
    transport: "none" as "car" | "ride" | "none",
  });
  const [orgName, setOrgName] = useState("");
  const [codeValid, setCodeValid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validate invite code and fetch org name when code changes
  useEffect(() => {
    const trimmed = formData.code.trim();
    if (trimmed.length > 3) {
      setCodeValid(true);
      validateInviteCode(trimmed)
        .then((result) => {
          if (result.success && result.org) {
            setOrgName(result.org.name);
          } else {
            setCodeValid(false);
            setOrgName("");
          }
        })
        .catch(() => {
          setCodeValid(false);
          setOrgName("");
        });
    } else {
      setCodeValid(false);
      setOrgName("");
    }
  }, [formData.code]);

  // Validate step requirements
  const canProceed = () => {
    switch (step) {
      case 1:
        return codeValid;
      case 2:
        return formData.name.trim().length > 0 && formData.email.trim().length > 3;
      case 3:
        return true; // Interests/transport are optional
      case 4:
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

    if (step < 4) {
      setStep((prev) => prev + 1);
    } else {
      // Step 4 - Submit and redirect
      setIsSubmitting(true);
      try {
        // In a real app, this would call a server action to create the membership
        // await createMembershipAction(formData);
        router.push("/onboarding");
        router.refresh();
      } catch (error) {
        console.error("Failed to complete onboarding:", error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleBack = () => {
    if (step > 1) setStep((prev) => prev - 1);
  };

  const firstName = formData.name.trim().split(" ")[0] || "friend";

  return (
    <div className="min-h-screen bg-hive-bg flex items-center justify-center p-4">
      {/* Modal Overlay */}
      <div
        className="fixed inset-0 bg-hive-bg-modal-overlay z-[100] flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        onClick={onClose}
      >
        <div
          className="bg-hive-bg-page w-full max-w-[520px] rounded-[22px] p-9 relative"
          style={{ animation: "modal-pop 0.18s ease-out" }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Progress Dots */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex gap-1.5" aria-label="Onboarding progress">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-[5px] rounded-full transition-colors"
                  style={{
                    width: "28px",
                    backgroundColor: n <= step ? "#F0A93E" : "#EFE2C8",
                  }}
                />
              ))}
            </div>
            <button
              onClick={onClose}
              className="text-body-xs font-bold text-hive-text-tertiary hover:text-hive-text-primary transition-colors"
              aria-label="Close onboarding"
            >
              Close
            </button>
          </div>

          {/* Step Content */}
          <div id="onboarding-title" className="mb-6">
            {step === 1 && (
              <>
                <h2 className="text-onboarding-title mb-1.5">Join with an invite code</h2>
                <p className="text-body-sm text-hive-text-secondary">
                  Your club officer sent you a code — enter it below.
                </p>
              </>
            )}
            {step === 2 && (
              <>
                <h2 className="text-onboarding-title mb-4">Create your profile</h2>
              </>
            )}
            {step === 3 && (
              <>
                <h2 className="text-onboarding-title mb-3.5">Interests & preferences</h2>
              </>
            )}
            {step === 4 && (
              <div className="text-center py-3">
                <div
                  className="mx-auto mb-4.5 relative"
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
                <h2 className="text-onboarding-welcome mb-2">
                  Welcome to the hive, {firstName}!
                </h2>
                <p className="text-body-sm text-hive-text-secondary">
                  You&apos;re in. Head to your dashboard to see upcoming events and
                  start logging hours.
                </p>
              </div>
            )}
          </div>

          {/* Step 1: Invite Code */}
          {step === 1 && (
            <div className="space-y-3">
              <input
                type="text"
                value={formData.code}
                onChange={(e) =>
                  handleInputChange("code", e.target.value.toUpperCase())
                }
                placeholder="e.g. NORTHGATE-7X2"
                className="input text-lg font-bold tracking-wider text-center"
                style={{ letterSpacing: "1px" }}
                autoFocus
                aria-label="Invite code"
              />
              {codeValid && (
                <p className="text-body-sm font-bold text-hive-status-success text-center">
                  ✓ You&apos;re joining {orgName}
                </p>
              )}
            </div>
          )}

          {/* Step 2: Create Profile */}
          {step === 2 && (
            <div className="space-y-3">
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
                <option value="9">Grade 9</option>
                <option value="10">Grade 10</option>
                <option value="11">Grade 11</option>
                <option value="12">Grade 12</option>
              </select>
            </div>
          )}

          {/* Step 3: Interests & Preferences */}
          {step === 3 && (
            <div className="space-y-4.5">
              <div>
                <p className="text-body-xs font-bold text-hive-text-tertiary mb-2">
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
                <p className="text-body-xs font-bold text-hive-text-tertiary mb-2">
                  Getting to events
                </p>
                <div className="flex gap-2" role="group" aria-label="Transportation">
                  {TRANSPORT_OPTIONS.map((option) => {
                    const selected = formData.transport === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() =>
                          handleTransportSelect(option.value)
                        }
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
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-2.5 mt-6.5">
            {(step > 1 && step < 4) && (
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
              {step < 3 ? "Continue" : step === 3 ? "Continue" : "Go to dashboard"}
            </button>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes modal-pop {
          from {
            transform: scale(0.9);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}

export default function JoinWizard({ onClose }: JoinWizardProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-hive-bg flex items-center justify-center" />}>
      <JoinWizardContent onClose={onClose} />
    </Suspense>
  );
}