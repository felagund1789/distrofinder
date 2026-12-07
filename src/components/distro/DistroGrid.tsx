import { useEffect, useState } from "react";
import { NavLink, useSearchParams } from "react-router-dom";
import { useDistros } from "../../context/DistroContext";
import { useLanguage } from "../../context/LanguageContext";
import type {
  DistroFilters,
  SortByType,
  SortDirType,
} from "../../data/distroService";
import { useDebouncedValue } from "../../hooks/useDebouncedSearch";
import {
  filtersFromSearchParams,
  filtersToSearchParams,
} from "../../utils/filters";
import { CompareFAB } from "../compare/CompareFAB";
import DistroWizardCallout from "../wizard/DistroWizardCallout";
import DistroCard from "./DistroCard";

const DEFAULT_FILTERS: DistroFilters = {
  search: "",
  status: undefined,
  desktop: undefined,
  category: undefined,
  sortBy: "popularity" as SortByType,
  sortDir: "asc" as SortDirType,
};

export default function DistroGrid() {
  const { t, categoryLabel } = useLanguage();
  const [selected, setSelected] = useState<string[]>([]);
  const {
    search,
    desktopFacets,
    categoryFacets,
    baseDistroFacets,
    isLoading,
    loadError,
  } =
    useDistros();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState<DistroFilters>(() =>
    filtersFromSearchParams(searchParams),
  );

  const toggleSelection = (slug: string) => {
    setSelected((prev) =>
      prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : prev.length < 3
          ? [...prev, slug]
          : prev,
    );
  };

  useEffect(() => {
    document.title = t("DistroFinder - Find your perfect Linux distribution");
  }, [t]);

  /* debounce only the search text */
  const debouncedSearch = useDebouncedValue(filters.search ?? "", 300);

  /* Keep URL in sync when filters change */
  useEffect(() => {
    setSearchParams(
      filtersToSearchParams({
        ...filters,
        search: debouncedSearch || undefined,
      }),
      { replace: true },
    );
  }, [filters, debouncedSearch, setSearchParams]);

  const distros = search({
    ...filters,
    search: debouncedSearch.trim() || undefined,
  });

  const desktopOptions = desktopFacets({
    ...filters,
    search: debouncedSearch,
  });

  const categoryOptions = categoryFacets({
    ...filters,
    search: debouncedSearch,
  });

  const baseDistroOptions = baseDistroFacets({
    ...filters,
    search: debouncedSearch,
  });

  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.status) ||
    Boolean(filters.desktop) ||
    Boolean(filters.category) ||
    Boolean(filters.basedOn);

  if (loadError) {
    return (
      <>
        <DistroWizardCallout />
        <p className="error">{t("Unable to load distributions: {{error}}", { error: loadError })}</p>
      </>
    );
  }

  if (isLoading) {
    return (
      <>
        <DistroWizardCallout />
        <p className="loading">{t("Loading distributions...")}</p>
      </>
    );
  }

  return (
    <>
      <DistroWizardCallout />

      <section className="filters">
        <input
          type="search"
          placeholder={t("Search distributions…")}
          aria-label={t("Search distributions…")}
          value={filters.search ?? ""}
          onChange={(e) =>
            setFilters((f) => ({ ...f, search: e.target.value }))
          }
        />
        {/* 
        <select
          value={filters.status ?? ""}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              status: e.target.value || undefined,
            }))
          }
        >
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="Dormant">Dormant</option>
          <option value="Discontinued">Discontinued</option>
        </select> */}

        <select
          aria-label={t("All desktops")}
          value={filters.desktop ?? ""}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              desktop: e.target.value || undefined,
            }))
          }
        >
          <option value="">{t("All desktops")}</option>
          {desktopOptions.map(({ value, count }) => (
            <option key={value} value={value}>
              {t(value)} ({count})
            </option>
          ))}
        </select>

        <select
          aria-label={t("All categories")}
          value={filters.category ?? ""}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              category: e.target.value || undefined,
            }))
          }
        >
          <option value="">{t("All categories")}</option>
          {categoryOptions.map(({ value, count }) => (
            <option key={value} value={value}>
              {categoryLabel(value)} ({count})
            </option>
          ))}
        </select>

        <select
          aria-label={t("All base distros")}
          value={filters.basedOn ?? ""}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              basedOn: e.target.value || undefined,
            }))
          }
        >
          <option value="">{t("All base distros")}</option>
          {baseDistroOptions.map(({ value, count }) => (
            <option key={value} value={value}>
              {value} ({count})
            </option>
          ))}
        </select>

        <div className="filter-separator" />

        <select
          aria-label={t("Sort distributions")}
          value={`${filters.sortBy ?? "popularity"}.${filters.sortDir ?? "asc"}`}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              sortBy:
                (e.target.value.split(".")[0] as SortByType) || "popularity",
              sortDir: (e.target.value.split(".")[1] as SortDirType) || "asc",
            }))
          }
        >
          <option value="name.asc">{t("Sort by Name ↑")}</option>
          <option value="name.desc">{t("Sort by Name ↓")}</option>
          <option value="lastUpdate.asc">{t("Sort by Last updated ↑")}</option>
          <option value="lastUpdate.desc">{t("Sort by Last updated ↓")}</option>
          <option value="popularity.asc">{t("Sort by Popularity ↑")}</option>
          <option value="popularity.desc">{t("Sort by Popularity ↓")}</option>
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            className="filter-clear"
            onClick={() => setFilters(DEFAULT_FILTERS)}
          >
            {t("Clear filters")}
          </button>
        )}
      </section>

      <section className="grid">
        {distros.map((distro) => (
          <NavLink to={`/d/${distro.slug}`}>
            <DistroCard
              key={distro.slug}
              distro={distro}
              selected={selected.includes(distro.slug)}
              selectionDisabled={
                selected.length >= 3 && !selected.includes(distro.slug)
              }
              onToggleSelect={toggleSelection}
            />
          </NavLink>
        ))}
      </section>

      <CompareFAB selected={selected} />
    </>
  );
}
