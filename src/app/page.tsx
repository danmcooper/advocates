"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { Advocate } from "@/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const COLUMNS = [
  { key: "firstName", label: "First Name" },
  { key: "lastName", label: "Last Name" },
  { key: "city", label: "City" },
  { key: "degree", label: "Degree" },
  { key: "specialties", label: "Specialties" },
  { key: "yearsOfExperience", label: "Years of Exp." },
  { key: "phoneNumber", label: "Phone" },
] as const;

export default function Home() {
  const [advocates, setAdvocates] = useState<Advocate[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const url = search
      ? `/api/advocates?search=${encodeURIComponent(search)}`
      : "/api/advocates";
    fetch(url)
      .then((r) => r.json())
      .then((body) => setAdvocates(body.data ?? []));
  }, [search]);

  function reset() {
    setSearch("");
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="mb-8 text-2xl font-semibold tracking-tight">Advocates</h1>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search by name, city, degree, or specialty…"
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <Button variant="ghost" size="sm" onClick={reset}>
            <X className="h-4 w-4" />
            Reset
          </Button>
          <span className="ml-auto text-sm text-muted-foreground">
            {advocates.length} result{advocates.length !== 1 ? "s" : ""}
          </span>
        </div>
        <div className="rounded-md border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    className="px-4 py-3 text-left font-medium whitespace-nowrap"
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {advocates.length === 0 ? (
                <tr>
                  <td
                    colSpan={COLUMNS.length}
                    className="px-4 py-10 text-center text-muted-foreground"
                  >
                    No advocates found.
                  </td>
                </tr>
              ) : (
                advocates.map((advocate) => (
                  <tr
                    key={advocate.id}
                    className="border-t border-border hover:bg-muted/50 transition-colors"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      {advocate.firstName}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {advocate.lastName}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {advocate.city}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {advocate.degree}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {advocate.specialties.map((s) => (
                          <span
                            key={s}
                            className="inline-flex items-center rounded-full border border-border px-2 py-0.5 text-xs font-medium"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-center">
                      {advocate.yearsOfExperience}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {advocate.phoneNumber}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
