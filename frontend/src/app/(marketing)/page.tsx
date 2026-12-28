"use client";

import useSWR from "swr";
import { ArchitectureAndTrustSection } from "@/components/landing/architecture-trust";
import { LiveTryItSection } from "@/components/landing/live-try-it";
import { MeasuredResultsSection } from "@/components/landing/measured-results";
import { MotionLanding } from "@/components/landing/motion-landing";
import { readActiveRun, readApi, readEvidence } from "@/lib/api";

export default function LandingPage() {
  const activeRun = useSWR("landing-active-run", readActiveRun, { shouldRetryOnError: false });
  const datasets = useSWR("/api/datasets", () => readApi("/api/datasets"), {
    shouldRetryOnError: false,
  });
  const evidence = useSWR(
    activeRun.data ? ["landing-evidence", activeRun.data.run_id] : null,
    ([, runId]) => readEvidence(runId),
    { shouldRetryOnError: false },
  );

  const apiReachable = Boolean(datasets.data || activeRun.data);
  const sampleMode = Boolean(datasets.data && !activeRun.data);
  const sampleComparison = useSWR(
    sampleMode ? "/api/models/comparison" : null,
    () => readApi("/api/models/comparison"),
    { shouldRetryOnError: false },
  );
  const sampleKernel = useSWR(
    sampleMode ? "/api/diagnostics/kernel" : null,
    () => readApi("/api/diagnostics/kernel"),
    { shouldRetryOnError: false },
  );
  const sampleCircuits = useSWR(
    sampleMode ? "/api/diagnostics/circuits" : null,
    () => readApi("/api/diagnostics/circuits"),
    { shouldRetryOnError: false },
  );

  return (
    <>
      <MotionLanding />
      <LiveTryItSection apiReachable={apiReachable} activeRun={activeRun.data} />
      <MeasuredResultsSection
        evidence={evidence.data}
        evidenceLoading={activeRun.isLoading || (Boolean(activeRun.data) && evidence.isLoading)}
        sampleComparison={sampleComparison.data}
        sampleKernel={sampleKernel.data}
        sampleCircuits={sampleCircuits.data}
      />
      <ArchitectureAndTrustSection />
    </>
  );
}
