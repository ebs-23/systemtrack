"use client";

import { useEffect, useState } from "react";
import {
  Cpu,
  HardDrive,
  Info,
  MapPin,
  Save,
  UserCheck,
  Wrench,
} from "lucide-react";
import { employeesApi } from "@/services/api";

const INITIAL_FORM = {
  asset_number: "",
  computer_name: "",
  manufacturer: "",
  model: "",
  serial_number: "",
  processor: "",
  ram: "",
  storage_capacity: "",
  operating_system: "",
  operating_system_version: "",
  // Employee Information
  employee_pk: "",
  employee_name: "",
  employee_id: "",
  employee_email: "",
  department: "",
  designation: "",
  // Assignment Information
  assigned_date: "",
  office_location: "",
  status: "Assigned",
  remarks: "",
  // Maintenance Information
  purchase_date: "",
  warranty_expiry_date: "",
  last_maintenance_date: "",
  maintenance_notes: "",
};

function normalizeInitialValues(system) {
  if (!system) return INITIAL_FORM;
  const emp = system.assigned_employee;
  return {
    asset_number: system.asset_number || "",
    computer_name: system.computer_name || "",
    manufacturer: system.manufacturer || "",
    model: system.model || "",
    serial_number: system.serial_number || "",
    processor: system.processor || "",
    ram: system.ram || "",
    storage_capacity: system.storage_capacity || "",
    operating_system: system.operating_system || "",
    operating_system_version: system.operating_system_version || "",
    employee_pk: emp ? String(emp.id) : "",
    employee_name: emp?.name || "",
    employee_id: emp?.employee_id || "",
    employee_email: emp?.email || "",
    department: emp?.department || system.department || "",
    designation: emp?.designation || "",
    assigned_date: system.assigned_date || "",
    office_location: system.office_location || "",
    status: system.status || "Available",
    remarks: system.remarks || "",
    purchase_date: system.purchase_date || "",
    warranty_expiry_date: system.warranty_expiry_date || "",
    last_maintenance_date: system.last_maintenance_date || "",
    maintenance_notes: "",
  };
}

export default function SystemForm({
  initialSystem = null,
  onSubmit,
  submitting = false,
  fieldErrors = {},
  submitLabel = "Register Computer",
  onCancel,
}) {
  const [form, setForm] = useState(() => normalizeInitialValues(initialSystem));
  const [employees, setEmployees] = useState([]);
  const [employeeMode, setEmployeeMode] = useState(() =>
    initialSystem?.assigned_employee ? "existing" : "new"
  );

  useEffect(() => {
    let active = true;
    employeesApi
      .list({ page_size: 100 })
      .then((res) => {
        if (active) setEmployees(res?.results || []);
      })
      .catch(() => {
        if (active) setEmployees([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectExistingEmployee = (e) => {
    const selectedId = e.target.value;
    const emp = employees.find((item) => String(item.id) === selectedId);
    if (!emp) {
      setForm((prev) => ({
        ...prev,
        employee_pk: "",
        employee_name: "",
        employee_id: "",
        employee_email: "",
        department: "",
        designation: "",
      }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      employee_pk: String(emp.id),
      employee_name: emp.name,
      employee_id: emp.employee_id,
      employee_email: emp.email,
      department: emp.department,
      designation: emp.designation,
    }));
  };

  const handleModeSwitch = (mode) => {
    setEmployeeMode(mode);
    if (mode === "new") {
      setForm((prev) => ({ ...prev, employee_pk: "" }));
    } else if (mode === "none") {
      setForm((prev) => ({
        ...prev,
        employee_pk: "",
        employee_name: "",
        employee_id: "",
        employee_email: "",
        department: "",
        designation: "",
        status: prev.status === "Assigned" ? "Available" : prev.status,
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      asset_number: form.asset_number.trim(),
      computer_name: form.computer_name.trim(),
      manufacturer: form.manufacturer.trim(),
      model: form.model.trim(),
      serial_number: form.serial_number.trim(),
      processor: form.processor.trim(),
      ram: form.ram.trim(),
      storage_capacity: form.storage_capacity.trim(),
      operating_system: form.operating_system.trim(),
      operating_system_version: form.operating_system_version.trim(),
      status: form.status,
      assigned_date: form.assigned_date || null,
      office_location: form.office_location.trim(),
      remarks: form.remarks.trim(),
      purchase_date: form.purchase_date || null,
      warranty_expiry_date: form.warranty_expiry_date || null,
      last_maintenance_date: form.last_maintenance_date || null,
      maintenance_notes: form.maintenance_notes.trim(),
    };

    if (employeeMode === "existing" && form.employee_pk) {
      payload.employee_pk = Number(form.employee_pk);
    } else if (
      employeeMode === "new" &&
      (form.employee_id ||
        form.employee_name ||
        form.employee_email ||
        form.department ||
        form.designation)
    ) {
      payload.employee_id = form.employee_id.trim();
      payload.employee_name = form.employee_name.trim();
      payload.employee_email = form.employee_email.trim();
      payload.department = form.department.trim();
      payload.designation = form.designation.trim();
    }

    onSubmit(payload);
  };

  const getError = (field) => {
    const err = fieldErrors?.[field];
    if (!err) return null;
    return Array.isArray(err) ? err[0] : String(err);
  };

  const sectionClass =
    "rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900";
  const sectionHeaderClass =
    "mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-4 dark:border-slate-800";
  const labelClass =
    "block text-xs font-semibold text-slate-700 dark:text-slate-300";

  const inputClass = (field) =>
    `mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:text-slate-100 dark:placeholder:text-slate-500 ${
      getError(field)
        ? "border-rose-400 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-200 dark:border-rose-500 dark:bg-rose-950/30"
        : "border-slate-300 bg-white focus:border-blue-500 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-blue-900/40"
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Section 1: Computer Information */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Computer Information
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hardware specifications, unique identifiers, and operating system
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              System ID (Auto-Generated)
            </label>
            <input
              type="text"
              readOnly
              value={
                initialSystem?.system_id || "Auto-generated on save (SYS-XXXX)"
              }
              className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 font-mono text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-400"
            />
          </div>

          <div>
            <label className={labelClass}>
              Asset Number <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="asset_number"
              required
              value={form.asset_number}
              onChange={handleChange}
              placeholder="e.g., AST-2026-001"
              className={inputClass("asset_number")}
            />
            {getError("asset_number") && (
              <p className="mt-1 text-xs text-rose-600">
                {getError("asset_number")}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Computer Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="computer_name"
              required
              value={form.computer_name}
              onChange={handleChange}
              placeholder="e.g., ENG-MBP-014"
              className={inputClass("computer_name")}
            />
            {getError("computer_name") && (
              <p className="mt-1 text-xs text-rose-600">
                {getError("computer_name")}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Manufacturer <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="manufacturer"
              required
              value={form.manufacturer}
              onChange={handleChange}
              placeholder="e.g., Dell, Apple, Lenovo, HP"
              className={inputClass("manufacturer")}
            />
            {getError("manufacturer") && (
              <p className="mt-1 text-xs text-rose-600">
                {getError("manufacturer")}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Model <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="model"
              required
              value={form.model}
              onChange={handleChange}
              placeholder="e.g., Latitude 7440 / MacBook Pro 16"
              className={inputClass("model")}
            />
            {getError("model") && (
              <p className="mt-1 text-xs text-rose-600">{getError("model")}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Serial Number <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="serial_number"
              required
              value={form.serial_number}
              onChange={handleChange}
              placeholder="e.g., SN-984320184"
              className={inputClass("serial_number")}
            />
            {getError("serial_number") && (
              <p className="mt-1 text-xs text-rose-600">
                {getError("serial_number")}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Processor <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="processor"
              required
              value={form.processor}
              onChange={handleChange}
              placeholder="e.g., Intel Core i7-1365U / Apple M3 Pro"
              className={inputClass("processor")}
            />
            {getError("processor") && (
              <p className="mt-1 text-xs text-rose-600">
                {getError("processor")}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              RAM <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="ram"
              required
              value={form.ram}
              onChange={handleChange}
              placeholder="e.g., 16 GB / 32 GB"
              className={inputClass("ram")}
            />
            {getError("ram") && (
              <p className="mt-1 text-xs text-rose-600">{getError("ram")}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Storage Capacity <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="storage_capacity"
              required
              value={form.storage_capacity}
              onChange={handleChange}
              placeholder="e.g., 512 GB NVMe SSD / 1 TB SSD"
              className={inputClass("storage_capacity")}
            />
            {getError("storage_capacity") && (
              <p className="mt-1 text-xs text-rose-600">
                {getError("storage_capacity")}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Operating System <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="operating_system"
              required
              value={form.operating_system}
              onChange={handleChange}
              placeholder="e.g., Ubuntu Linux, Windows 11, macOS"
              className={inputClass("operating_system")}
            />
            {getError("operating_system") && (
              <p className="mt-1 text-xs text-rose-600">
                {getError("operating_system")}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Operating System Version <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="operating_system_version"
              required
              value={form.operating_system_version}
              onChange={handleChange}
              placeholder="e.g., 24.04 LTS / 23H2 / Sequoia 15.2"
              className={inputClass("operating_system_version")}
            />
            {getError("operating_system_version") && (
              <p className="mt-1 text-xs text-rose-600">
                {getError("operating_system_version")}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Section 2: Employee Information */}
      <section className={sectionClass}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Employee Information
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Associate this computer with a company employee (required if
                Assigned)
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-medium dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => handleModeSwitch("new")}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                employeeMode === "new"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              Enter / Register Employee
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch("existing")}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                employeeMode === "existing"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              Select Existing ({employees.length})
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch("none")}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                employeeMode === "none"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              Unassigned
            </button>
          </div>
        </div>

        {employeeMode === "existing" && (
          <div className="mb-4">
            <label className={labelClass}>
              Choose Registered Employee
            </label>
            <select
              value={form.employee_pk}
              onChange={handleSelectExistingEmployee}
              className={inputClass("employee_pk")}
            >
              <option value="">-- Select an employee --</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.employee_id}) — {emp.department}
                </option>
              ))}
            </select>
          </div>
        )}

        {employeeMode === "none" ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
            <Info className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            This system will be registered without an assigned employee
            (Available / Under Maintenance).
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={labelClass}>
                Employee Name{" "}
                {form.status === "Assigned" && (
                  <span className="text-rose-500">*</span>
                )}
              </label>
              <input
                type="text"
                name="employee_name"
                readOnly={employeeMode === "existing"}
                value={form.employee_name}
                onChange={handleChange}
                placeholder="e.g., Priya Sharma"
                className={inputClass("employee_name")}
              />
              {getError("employee_name") && (
                <p className="mt-1 text-xs text-rose-600">
                  {getError("employee_name")}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>
                Employee ID{" "}
                {form.status === "Assigned" && (
                  <span className="text-rose-500">*</span>
                )}
              </label>
              <input
                type="text"
                name="employee_id"
                readOnly={employeeMode === "existing"}
                value={form.employee_id}
                onChange={handleChange}
                placeholder="e.g., EMP-1042"
                className={inputClass("employee_id")}
              />
              {getError("employee_id") && (
                <p className="mt-1 text-xs text-rose-600">
                  {getError("employee_id")}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>
                Email Address{" "}
                {form.status === "Assigned" && (
                  <span className="text-rose-500">*</span>
                )}
              </label>
              <input
                type="email"
                name="employee_email"
                readOnly={employeeMode === "existing"}
                value={form.employee_email}
                onChange={handleChange}
                placeholder="e.g., priya.sharma@company.com"
                className={inputClass("employee_email")}
              />
              {getError("employee_email") && (
                <p className="mt-1 text-xs text-rose-600">
                  {getError("employee_email")}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>
                Department{" "}
                {form.status === "Assigned" && (
                  <span className="text-rose-500">*</span>
                )}
              </label>
              <input
                type="text"
                name="department"
                readOnly={employeeMode === "existing"}
                value={form.department}
                onChange={handleChange}
                placeholder="e.g., Engineering, Finance, HR"
                className={inputClass("department")}
              />
              {getError("department") && (
                <p className="mt-1 text-xs text-rose-600">
                  {getError("department")}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>
                Designation{" "}
                {form.status === "Assigned" && (
                  <span className="text-rose-500">*</span>
                )}
              </label>
              <input
                type="text"
                name="designation"
                readOnly={employeeMode === "existing"}
                value={form.designation}
                onChange={handleChange}
                placeholder="e.g., Staff Backend Engineer"
                className={inputClass("designation")}
              />
              {getError("designation") && (
                <p className="mt-1 text-xs text-rose-600">
                  {getError("designation")}
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Section 3: Assignment Information */}
      <section className={sectionClass}>
        <div className={sectionHeaderClass}>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Assignment Information
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Current operational status, assignment date, and physical location
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass}>
              System Status <span className="text-rose-500">*</span>
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className={inputClass("status")}
            >
              <option value="Assigned">Assigned</option>
              <option value="Available">Available</option>
              <option value="Under Maintenance">Under Maintenance</option>
            </select>
            {getError("status") && (
              <p className="mt-1 text-xs text-rose-600">{getError("status")}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Assigned Date
            </label>
            <input
              type="date"
              name="assigned_date"
              value={form.assigned_date}
              onChange={handleChange}
              className={inputClass("assigned_date")}
            />
          </div>

          <div>
            <label className={labelClass}>
              Office Location
            </label>
            <input
              type="text"
              name="office_location"
              value={form.office_location}
              onChange={handleChange}
              placeholder="e.g., Bengaluru HQ - Floor 3"
              className={inputClass("office_location")}
            />
          </div>

          <div className="sm:col-span-3">
            <label className={labelClass}>
              Additional Remarks
            </label>
            <textarea
              name="remarks"
              rows={2}
              value={form.remarks}
              onChange={handleChange}
              placeholder="Accessories issued (charger, dock, monitor), condition notes, or allocation comments..."
              className={inputClass("remarks")}
            />
          </div>
        </div>
      </section>

      {/* Section 4: Maintenance & Warranty Information */}
      <section className={sectionClass}>
        <div className={sectionHeaderClass}>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
            <Wrench className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Maintenance & Warranty Information
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Procurement dates, warranty coverage, and last service log
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass}>
              Purchase Date
            </label>
            <input
              type="date"
              name="purchase_date"
              value={form.purchase_date}
              onChange={handleChange}
              className={inputClass("purchase_date")}
            />
          </div>

          <div>
            <label className={labelClass}>
              Warranty Expiry Date
            </label>
            <input
              type="date"
              name="warranty_expiry_date"
              value={form.warranty_expiry_date}
              onChange={handleChange}
              className={inputClass("warranty_expiry_date")}
            />
            {getError("warranty_expiry_date") && (
              <p className="mt-1 text-xs text-rose-600">
                {getError("warranty_expiry_date")}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Last Maintenance Date
            </label>
            <input
              type="date"
              name="last_maintenance_date"
              value={form.last_maintenance_date}
              onChange={handleChange}
              className={inputClass("last_maintenance_date")}
            />
          </div>

          <div className="sm:col-span-3">
            <label className={labelClass}>
              Maintenance Notes (Optional)
            </label>
            <input
              type="text"
              name="maintenance_notes"
              value={form.maintenance_notes}
              onChange={handleChange}
              placeholder="e.g., Initial BIOS update & security baseline verified"
              className={inputClass("maintenance_notes")}
            />
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? (
            <HardDrive className="h-4 w-4 animate-pulse" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {submitting ? "Saving to PostgreSQL..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
