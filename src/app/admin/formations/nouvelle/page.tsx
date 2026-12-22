import type { Metadata } from "next";
import { Suspense } from "react";
import AppShell from "@/components/app-shell";
import TrainingSessionForm from "@/components/training-session-form";
import { requireAdmin } from "@/lib/admin";
import { privatePageRobots } from "@/lib/seo";
import { TRAINING_LIMITS, trainingFormOptions } from "@/lib/training";

export const metadata: Metadata = {
  title: "Nouvelle session — Administration",
  robots: privatePageRobots,
};

export default function NewTrainingSessionPage() {
  return (
    <AppShell backHref="/admin/formations" backLabel="Toutes les sessions" width="wide">
      <section className="admin-panel admin-detail" aria-labelledby="new-session-title">
        <p className="eyebrow">Administration</p>
        <h1 id="new-session-title">Nouvelle session</h1>
        <Suspense fallback={<p className="access-description">Chargement…</p>}>
          <NewTrainingSession />
        </Suspense>
      </section>
    </AppShell>
  );
}

async function NewTrainingSession() {
  await requireAdmin();
  return <TrainingSessionForm limits={TRAINING_LIMITS} {...trainingFormOptions()} />;
}
