import { useNavigate, useSearchParams } from "react-router-dom";
import ComparisonTable from "../components/compare/ComparisonTable";
import { useDistros } from "../context/DistroContext";
import { useLanguage } from "../context/LanguageContext";
import "../styles/compare-page.css";
import type { Distro } from "../types/distro";
import { useEffect } from "react";

export default function ComparePage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { getBySlug, isLoading, loadError } = useDistros();
  const { t } = useLanguage();

  const slugs =
    params
      .get("distros")
      ?.split(",")
      .map((s) => s.trim())
      .filter(Boolean) ?? [];

  const distros = slugs
    .map((slug) => getBySlug(slug))
    .filter(Boolean) as Distro[];

  useEffect(() => {
    document.title = t("Compare Distributions: {{names}} - DistroFinder", { names: distros.map(d => d.name).join(", ") });
  }, [distros, t]);

  const removeDistro = (slug: string) => {
    const next = slugs.filter((s) => s !== slug);

    if (next.length < 2) {
      navigate("/");
      return;
    }

    setParams({ distros: next.join(",") });
  };

  if (isLoading) {
    return <p className="loading">{t("Loading distributions...")}</p>;
  }

  if (loadError) {
    return <p className="error">{t("Unable to load distributions: {{error}}", { error: loadError })}</p>;
  }

  if (distros.length < 2) {
    return null;
  }

  return (
    <section className="compare-page">
      <header className="compare-header">
        <h1>{t("Compare Distributions")}</h1>
        <button
          type="button"
          className="back-btn"
          onClick={() => navigate("/")}
        >
          {t("Back to Distro list")}
        </button>
      </header>

      <ComparisonTable distros={distros} onRemove={removeDistro} />
    </section>
  );
}
