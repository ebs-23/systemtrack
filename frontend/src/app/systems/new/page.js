"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import AppShell from "@/components/AppShell";
import SystemForm from "@/components/SystemForm";
import { useToast } from "@/components/ToastProvider";
import { systemsApi } from "@/services/api";

export default function NewSystemPage() {
  const router = useRouter();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleCreate = async (payload) => {
    setSubmitting(true);
    setFieldErrors({});
    try {
      const created = await systemsApi.create(payload);
      toast.success(
        "Computer registered",
        `${created.system_id} (${created.computer_name}) saved to PostgreSQL.`
      );
      router.push(`/systems/${created.id}`);
    } catch (err) {
      setFieldErrors(err.errors || {});
      toast.error("Registration failed", err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title="Register New Computer"
      subtitle="Enter hardware specs, employee allocation, location, and warranty details"
      actions={
        <Link
          href="/inventory"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Inventory
        </Link>
      }
    >
      <div className="mx-auto max-w-5xl">
        <SystemForm
          onSubmit={handleCreate}
          submitting={submitting}
          fieldErrors={fieldErrors}
          submitLabel="Register Computer"
          onCancel={() => router.push("/inventory")}
        />
      </div>
    </AppShell>
  );
}
