import { useNavigate, useParams } from "react-router-dom";
import { CategoryTag } from "../components/tags/CategoryTag";
import { DesktopTag } from "../components/tags/DesktopTag";
import DefinitionRow from "../components/ui/DefinitionRow";
import StatusBadge from "../components/ui/StatusBadge";
import { useDistros } from "../context/DistroContext";
import { useLanguage } from "../context/LanguageContext";
import "../styles/distro-detail.css";
import { useEffect } from "react";
import { IMAGE_BASE_URL } from "../congig";

const splitValues = (value?: string | null) =>
  value
    ? value
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean)
    : [];

export default function DistroDetail() {
  const { slug } = useParams();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { getBySlug, isLoading, loadError } = useDistros();
  const distro = slug ? getBySlug(slug) : undefined;

  useEffect(() => {
    document.title = distro ? `${distro.name} - DistroFinder` : t("DistroFinder - Distro not found");
  }, [distro, t]);

  if (loadError) {
    return <p className="error">{t("Unable to load distributions: {{error}}", { error: loadError })}</p>;
  }

  if (isLoading) {
    return <p className="loading">{t("Loading distributions...")}</p>;
  }

  if (!distro) {
    return <p className="error">{t("Distro not found.")}</p>;
  }

  const logo = (() => {
    if (distro.localPaths?.logo) {
      const normalized = distro.localPaths?.logo.replace(/\\\\|\\/g, "/");
      return normalized.startsWith("/") ? `${IMAGE_BASE_URL}${normalized}` : `${IMAGE_BASE_URL}/${normalized}`;
    }
    return distro.logo || "";
  })();

  const screenshot = (() => {
    if (distro.localPaths?.screenshot) {
      const normalized = distro.localPaths?.screenshot.replace(/\\\\|\\/g, "/");
      return normalized.startsWith("/") ? `${IMAGE_BASE_URL}${normalized}` : `${IMAGE_BASE_URL}/${normalized}`;
    }
    return distro.screenshot || "";
  })();

  return (
    <article className="detail">
      <nav className="breadcrumbs" aria-label={t("Breadcrumb")}>
        <button className="breadcrumbs__link" onClick={() => navigate("/")}>
          {t("Home")}
        </button>
        <span className="breadcrumbs__separator">/</span>
        <span className="breadcrumbs__current">{distro.name}</span>
      </nav>
      <header className="distro-hero">
        <div className="distro-hero__identity">
          <div className="distro-hero__logo-wrap">
            <img
              src={logo}
              alt={t("{{name}} logo", { name: distro.name })}
              className="distro-hero__logo"
            />
          </div>

          <div className="distro-hero__title">
            <h1>{distro.name}</h1>
            <StatusBadge status={distro.status} />
          </div>
        </div>

        <div className="distro-hero__meta">
          {distro.basedOn && (
            <div className="distro-hero__meta-item">
              <span className="label">{t("Based on")}</span>
              <span>{distro.basedOn}</span>
            </div>
          )}

          <div className="distro-hero__meta-item">
            <span className="label">{t("Origin")}</span>
            <span>{distro.origin}</span>
          </div>

          <div className="distro-hero__meta-item">
            <span className="label">{t("OS Type")}</span>
            <span>{distro.osType}</span>
          </div>

          {distro.popularity != null && (
            <div className="distro-hero__meta-item">
              <span className="label">{t("Popularity")}</span>
              <span>{distro.popularity}</span>
            </div>
          )}

          {(distro.rating != null || distro.reviewCount != null) && (
            <div className="distro-hero__meta-item">
              <span className="label">{t("Rating")}</span>
              <span>
                {distro.rating != null ? distro.rating : '—'}
                {distro.reviewCount != null ? ` (${distro.reviewCount})` : ''}
              </span>
            </div>
          )}

          {distro.homepage && (
            <div className="distro-hero__meta-item">
              <span className="label">{t("Homepage")}</span>
              <span>
                <a href={distro.homepage} target="_blank" rel="noopener noreferrer">
                  {distro.homepage}
                </a>
              </span>
            </div>
          )}
        </div>
      </header>

      <section className="distro-about">
        <div className="distro-about__content">
          <h2>{t("About")}</h2>
          <p>{distro.description}</p>
        </div>

        <div className="distro-about__media">
          {screenshot && (
            <a href={screenshot} target="_blank" rel="noopener noreferrer">
              <img
                src={screenshot}
                alt=""
                loading="lazy"
              />
            </a>
          )}
        </div>
      </section>

      <section className="distro-tech">
        <h2>{t("Technical Overview")}</h2>

        <div className="distro-tech__group">
          <DefinitionRow label={t("OS Type")}>{distro.osType}</DefinitionRow>
          <DefinitionRow label={t("Based on")}>{distro.basedOn}</DefinitionRow>
        </div>

        <div className="distro-tech__group">
          <DefinitionRow label={t("Default Desktop")}>
            {distro.defaultDesktop && (<div className="definition-tags">
              {splitValues(distro.defaultDesktop).map((desktop) => (
                <DesktopTag key={desktop} desktop={desktop} />
              ))}
            </div>) || '—'}
          </DefinitionRow>

          <DefinitionRow label={t("Available Desktops")}>
            {distro.desktop && (<div className="definition-tags">
              {splitValues(distro.desktop).map((desktop) => (
                <DesktopTag key={desktop} desktop={desktop} />
              ))}
            </div>) || '—'}
          </DefinitionRow>

          <DefinitionRow label={t("Default Browser")}>{distro.defaultBrowser || '—'}</DefinitionRow>
          <DefinitionRow label={t("Installation")}>{distro.installation || '—'}</DefinitionRow>
          <DefinitionRow label={t("Package Management")}>{distro.packageManagement || '—'}</DefinitionRow>
          <DefinitionRow label={t("Office Suite")}>{distro.officeSuite || '—'}</DefinitionRow>
          <DefinitionRow label={t("Processor Architecture")}>{distro.processorArchitecture || '—'}</DefinitionRow>
          <DefinitionRow label={t("Init System")}>{distro.initSystem || '—'}</DefinitionRow>
          <DefinitionRow label={t("File Systems")}>{distro.fileSystems || '—'}</DefinitionRow>

          <DefinitionRow label={t("Category")}>
            <div className="definition-tags">
              {splitValues(distro.category).map((category) => (
                <CategoryTag key={category} category={category} />
              ))}
            </div>
          </DefinitionRow>
        </div>

        <div className="distro-tech__group">
          <DefinitionRow label={t("Status")}>{t(distro.status)}</DefinitionRow>
          <DefinitionRow label={t("Origin")}>{distro.origin}</DefinitionRow>
          <DefinitionRow label={t("Last Update")}>{distro.lastUpdate}</DefinitionRow>
        </div>
      </section>

      <footer className="detail-footer">
        <DefinitionRow label={t("Slug")}>
          <code>{distro.slug}</code>
        </DefinitionRow>
      </footer>
    </article>
  );
}
