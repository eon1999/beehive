"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { validateInviteCode } from "@/lib/actions/org";

function JoinClubContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteCodeFromUrl = searchParams.get("code") || "";

  const [code, setCode] = useState(inviteCodeFromUrl.toUpperCase());
  const [orgName, setOrgName] = useState("");
  const [isValid, setIsValid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "");
    setCode(value);
    if (value.length >= 3) {
      validateCode(value);
    } else {
      setIsValid(false);
      setOrgName("");
      setError("");
    }
  };

  const validateCode = async (inputCode: string) => {
    setError("");
    try {
      const result = await validateInviteCode(inputCode);
      if (result.success && result.org) {
        setIsValid(true);
        setOrgName(result.org.name);
      } else {
        setIsValid(false);
        setOrgName("");
        setError(result.error || "Invalid invite code. Please check with your club officer.");
      }
    } catch {
      setIsValid(false);
      setOrgName("");
      setError("Failed to validate invite code. Please try again.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || isSubmitting) return;

    setIsSubmitting(true);
    setError("");

    try {
      // Redirect to profile page with the invite code
      router.push(`/onboarding/join/profile?code=${encodeURIComponent(code)}`);
      router.refresh();
    } catch {
      setError("Failed to proceed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-hive-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-[22px] p-8 shadow-sm border border-hive-border">
          {/* Progress indicator - Step 1 of 3 */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex gap-1.5" aria-label="Onboarding progress">
              <div className="h-[5px] w-7 rounded-full bg-hive-accent" />
              <div className="h-[5px] w-7 rounded-full bg-hive-border" />
              <div className="h-[5px] w-7 rounded-full bg-hive-border" />
            </div>
            <Link
              href="/onboarding"
              className="text-body-xs font-bold text-hive-text-tertiary hover:text-hive-text-primary transition-colors"
            >
              Back
            </Link>
          </div>

          <div className="text-center mb-8">
            <h1 className="text-page-title mb-2">Join your club</h1>
            <p className="text-body-sm text-hive-text-secondary">
              Enter the invite code your club officer gave you
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <input
                type="text"
                value={code}
                onChange={handleCodeChange}
                placeholder="e.g. NORTHGATE-7X2"
                className="input text-lg font-bold tracking-wider text-center py-4"
                style={{ letterSpacing: "1px" }}
                autoFocus
                autoComplete="off"
                aria-label="Invite code"
                disabled={isSubmitting}
              />
              {isValid && (
                <div className="absolute inset-0 flex items-center justify-end pr-4 pointer-events-none">
                  <span className="text-hive-status-success font-bold text-lg">✓</span>
                </div>
              )}
            </div>

            {isValid && (
              <p className="text-body-sm font-bold text-hive-status-success text-center">
                You&apos;re joining {orgName}
              </p>
            )}

            {error && (
              <p className="text-body-sm text-hive-status-error text-center" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!isValid || isSubmitting}
              className={`btn-primary w-full py-3.5 text-[15px] ${
                !isValid || isSubmitting ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isSubmitting ? "Validating..." : "Continue"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/onboarding"
              className="text-body-sm text-hive-text-tertiary hover:text-hive-text-primary transition-colors"
            >
              ← Back to start a new club instead
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function JoinClubPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-hive-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-hive-accent" />
      </div>
    }>
      <JoinClubContent />
    </Suspense>
  );
}