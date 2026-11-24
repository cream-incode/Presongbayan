import { Search, X } from "lucide-react";
import { CATEGORY_OPTIONS } from "@/lib/catalog";
import { RELIABILITY, RELIABILITY_ORDER } from "@/lib/reliability";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SORT_OPTIONS = [
  { value: "lowest", label: "Lowest price first" },
  { value: "highest", label: "Highest price first" },
  { value: "recent", label: "Most recently updated" },
  { value: "name", label: "Product name (A–Z)" },
];

export default function CompareFilters({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  market,
  onMarketChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  markets,
  onReset,
}) {
  return (
    <div className="mt-7 space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search a staple — rice, chicken, eggs, tomatoes…"
          aria-label="Search products"
          className="h-12 rounded-full border-border bg-white pl-11 pr-11 text-sm shadow-sm"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <FilterChip active={category === "all"} onClick={() => onCategoryChange("all")}>
          All categories
        </FilterChip>
        {CATEGORY_OPTIONS.map((option) => (
          <FilterChip
            key={option.value}
            active={category === option.value}
            onClick={() => onCategoryChange(option.value)}
          >
            {option.label}
          </FilterChip>
        ))}
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Select value={market} onValueChange={onMarketChange}>
          <SelectTrigger className="h-10 rounded-full border-border bg-white text-sm">
            <SelectValue placeholder="All markets" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All markets</SelectItem>
            {markets.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={status} onValueChange={onStatusChange}>
          <SelectTrigger className="h-10 rounded-full border-border bg-white text-sm">
            <SelectValue placeholder="Any reliability" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any reliability state</SelectItem>
            {RELIABILITY_ORDER.map((key) => (
              <SelectItem key={key} value={key}>
                {RELIABILITY[key].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sort} onValueChange={onSortChange}>
          <SelectTrigger className="h-10 rounded-full border-border bg-white text-sm">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button variant="outline" className="h-10 rounded-full text-sm" onClick={onReset}>
          Reset filters
        </Button>
      </div>
    </div>
  );
}

export function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-white text-muted-foreground hover:border-emerald-700/30 hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}