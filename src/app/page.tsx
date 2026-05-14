"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, X } from "lucide-react";
import type { Advocate } from "@/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SortBy, SortDir } from "@/types";
import { cn } from "@/lib/utils";

// Since columns are iterated add clickKey for sortable fields
const COLUMNS = [
  { key: "firstName", label: "First Name", clickKey: "firstName" },
  { key: "lastName", label: "Last Name", clickKey: "lastName" },
  { key: "city", label: "City", clickKey: "city" },
  { key: "degree", label: "Degree" },
  { key: "specialties", label: "Specialties" },
  { key: "yearsOfExperience", label: "Years of Exp." },
  { key: "phoneNumber", label: "Phone" },
];

// Pure function to compute next sort state
// Easy to test
const getNextSortState = (
  oldSortBy: SortBy,
  newSortBy: SortBy,
  oldSortDir: SortDir,
) => {
  let returnSortBy: SortBy, returnSortDir: SortDir;
  if (oldSortBy === newSortBy) {
    if (oldSortDir === "asc") {
      returnSortBy = newSortBy;
      returnSortDir = "desc";
    } else {
      returnSortBy = null;
      returnSortDir = null;
    }
  } else {
    returnSortBy = newSortBy;
    returnSortDir = "asc";
  }
  return {
    sortBy: returnSortBy,
    sortDir: returnSortDir,
  };
};

export default function Home() {
  const [advocates, setAdvocates] = useState<Advocate[]>([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>(null);
  const [sortDir, setSortDir] = useState<SortDir>(null);

  useEffect(() => {
    const params = new URLSearchParams();

    if (search) {
      params.append("search", search);
    }
    if (sortBy) {
      params.append("sortBy", sortBy);
      params.append("sortDir", sortDir!);
    }
    const url = `/api/advocates?${params.toString()}`;
    fetch(url)
      .then((r) => r.json())
      .then((body) => setAdvocates(body.data ?? []));
  }, [search, sortBy, sortDir]);

  const onReset = () => {
    setSearch("");
    setSortBy(null);
    setSortDir(null);
  };

  const onSort = (column: SortBy) => {
    const newSort = getNextSortState(sortBy, column, sortDir);
    setSortBy(newSort.sortBy);
    setSortDir(newSort.sortDir);
  };

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="mb-8 text-2xl font-semibold tracking-tight">Advocates</h1>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search by name, city, degree, or specialty…"
            value={search} // This was a bug in test code!
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <Button variant="ghost" size="sm" onClick={onReset}>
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
                    onClick={() =>
                      col.clickKey ? onSort(col.clickKey as SortBy) : undefined
                    }
                    className={cn(
                      "px-4 py-3 text-left font-medium whitespace-nowrap transition-colors",
                      col.clickKey
                        ? "cursor-pointer hover:bg-black/5 select-none"
                        : "cursor-default",
                    )}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.label}
                      {col.clickKey &&
                        (sortBy === col.clickKey ? (
                          sortDir === "asc" ? (
                            <ArrowUp className="h-3.5 w-3.5" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3.5 w-3.5 opacity-40" />
                        ))}
                    </span>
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
