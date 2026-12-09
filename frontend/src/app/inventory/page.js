"use client";

import Link from "next/link";
import { PlusCircle } from "lucide-react";
import AppShell from "@/components/AppShell";
import SystemsTable from "@/components/SystemsTable";

export default function InventoryPage() {
  return (
    <AppShell
      title="Computer Inventory"
      subtitle="Complete searchable, filterable directory of all registered company systems"
      actions={
        <Link
          href="/systems/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
        >
          <PlusCircle className="h-4 w-4" />
          Add New Computer
        </Link>
      }
    >
      <SystemsTable />
    </AppShell>
  );
}
