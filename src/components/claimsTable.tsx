import { useState } from "react";
import type { Claim } from "../features/claims/types";
import type { SortKey } from "../features/claims/hooks/useClaimFilters";
import { ClaimRow } from "./claimRow";
import { ClaimCard } from "./claimCard";

interface ClaimsTableProps {
  claims: Claim[];
  sort: SortKey;
  onSort: (key: SortKey) => void;
  onOpen: (id: string) => void;
}

const DESKTOP_PAGE_SIZE = 10;
const MOBILE_PAGE_SIZE = 5;

const SORT_DIRECTION: Record<SortKey, "ascending" | "descending"> = {
  sla: "ascending",
  amount: "descending",
  severity: "descending",
};

const SORT_LABEL: Record<SortKey, string> = {
  sla: "SLA due date, soonest first",
  amount: "amount, highest first",
  severity: "severity, highest first",
};

interface SortableThProps {
  label: string;
  sortKey: SortKey;
  activeSort: SortKey;
  onSort: (key: SortKey) => void;
  align?: "left" | "right";
}

function SortableTh({ label, sortKey, activeSort, onSort, align = "left" }: SortableThProps) {
  const isActive = activeSort === sortKey;
  const direction = SORT_DIRECTION[sortKey];
  return (
    <th
      scope="col"
      aria-sort={isActive ? direction : "none"}
      className={`px-3 py-2 ${align === "right" ? "text-right" : "text-left"}`}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        aria-label={`Sort by ${label}${isActive ? `, currently ${direction}` : ""}`}
        className="inline-flex items-center gap-1 font-semibold
                   focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {label}
        <span aria-hidden="true">
          {isActive ? (direction === "ascending" ? "▲" : "▼") : ""}
        </span>
      </button>
    </th>
  );
}

interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  label: string;
}

function Pagination({ page, pageCount, onPageChange, label }: PaginationProps) {
  if (pageCount <= 1) return null;

  return (
    <nav className="flex items-center justify-between gap-3 px-3 py-3" aria-label={label}>
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        aria-label={`Go to previous page of ${label}`}
        disabled={page === 1}
        className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Previous
      </button>
      <span className="text-sm text-slate-600" aria-live="polite">
        Page {page} of {pageCount}
      </span>
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        aria-label={`Go to next page of ${label}`}
        disabled={page === pageCount}
        className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
      </button>
    </nav>
  );
}

export function ClaimsTable({ claims, sort, onSort, onOpen }: ClaimsTableProps) {
  const [desktopPage, setDesktopPage] = useState(1);
  const [mobilePage, setMobilePage] = useState(1);

  const desktopPageCount = Math.max(1, Math.ceil(claims.length / DESKTOP_PAGE_SIZE));
  const mobilePageCount = Math.max(1, Math.ceil(claims.length / MOBILE_PAGE_SIZE));
  const currentDesktopPage = Math.min(desktopPage, desktopPageCount);
  const currentMobilePage = Math.min(mobilePage, mobilePageCount);

  const desktopStart = (currentDesktopPage - 1) * DESKTOP_PAGE_SIZE;
  const mobileStart = (currentMobilePage - 1) * MOBILE_PAGE_SIZE;
  const desktopClaims = claims.slice(desktopStart, desktopStart + DESKTOP_PAGE_SIZE);
  const mobileClaims = claims.slice(mobileStart, mobileStart + MOBILE_PAGE_SIZE);

  const handleSort = (key: SortKey) => {
    setDesktopPage(1);
    setMobilePage(1);
    onSort(key);
  };

  return (
    <>
      {/* Desktop and tablet: real table */}
      <div className="hidden rounded-lg border border-slate-200 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Claims, sorted by {SORT_LABEL[sort]}</caption>
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">Claim</th>
                <th scope="col" className="px-3 py-2 font-semibold">Type</th>
                <SortableTh label="Severity" sortKey="severity" activeSort={sort} onSort={handleSort} />
                <SortableTh label="Amount" sortKey="amount" activeSort={sort} onSort={handleSort} align="right" />
                <SortableTh label="SLA" sortKey="sla" activeSort={sort} onSort={handleSort} />
                <th scope="col" className="px-3 py-2 font-semibold">Status</th>
                <th scope="col" className="px-3 py-2 font-semibold">Assignee</th>
              </tr>
            </thead>
            <tbody>
              {desktopClaims.map((claim) => (
                <ClaimRow key={claim.id} claim={claim} onOpen={onOpen} />
              ))}
            </tbody>
          </table>
        </div>
        <Pagination
          page={currentDesktopPage}
          pageCount={desktopPageCount}
          onPageChange={setDesktopPage}
          label="Desktop claims pagination"
        />
      </div>

      {/* Mobile: stacked cards */}
      <div className="md:hidden">
        <ul className="space-y-3">
          {mobileClaims.map((claim) => (
            <li key={claim.id}>
              <ClaimCard claim={claim} onOpen={onOpen} />
            </li>
          ))}
        </ul>
        <Pagination
          page={currentMobilePage}
          pageCount={mobilePageCount}
          onPageChange={setMobilePage}
          label="Mobile claims pagination"
        />
      </div>
    </>
  );
}