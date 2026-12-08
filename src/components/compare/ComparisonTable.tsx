import type { Distro } from "../../types/distro";
import StatusBadge from "../ui/StatusBadge";
import Tag from "../ui/Tag";
import { IMAGE_BASE_URL } from "../../congig";
import { useLanguage } from "../../context/LanguageContext";

interface ComparisonTableProps {
  distros: Distro[];
  onRemove: (slug: string) => void;
}

function ComparisonRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode[];
}) {
  return (
    <tr>
      <th scope="row" className="comparison-label">
        {label}
      </th>
      {children.map((child, i) => (
        <td key={i}>{child}</td>
      ))}
    </tr>
  );
}

function TagList({ value, categories = false }: { value?: string; categories?: boolean }) {
  const { t, categoryLabel } = useLanguage();
  if (!value) return <span>—</span>;

  return (
    <div className="comparison-tags">
      {value.split(",").map((v) => (
        <Tag key={v.trim()} variant="subtle" label={categories ? categoryLabel(v.trim()) : t(v.trim())} />
      ))}
    </div>
  );
}

export default function ComparisonTable({
  distros,
  onRemove,
}: ComparisonTableProps) {
  const { t } = useLanguage();
  return (
    <div className="comparison-wrapper">
      <table className="comparison-table">
        <thead>
          <tr>
            <th scope="col"></th>
            {distros.map((distro) => (
              <th scope="col" key={distro.slug}>
                <div className="comparison-header">
                  <img
                    src={`${IMAGE_BASE_URL}/${distro.localPaths?.logo || ""}`}
                    alt=""
                    className="comparison-logo"
                  />
                  <span>{distro.name}</span>

                  <button
                    className="comparison-remove"
                    aria-label={t("Remove {{name}} from comparison", { name: distro.name })}
                    onClick={() => onRemove(distro.slug)}
                  >
                    ×
                  </button>
                </div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          <ComparisonRow label="">
            {distros.map((d) => (
              <img
                key={d.slug}
                className="comparison-thumbnail"
                src={`${IMAGE_BASE_URL}/${d.localPaths?.thumbnail || ""}`}
                alt=""
              />
            ))}
          </ComparisonRow>

          <ComparisonRow label={t("Status")}>
            {distros.map((d) => (
              <StatusBadge key={d.slug} status={d.status} />
            ))}
          </ComparisonRow>

          <ComparisonRow label={t("Based on")}>
            {distros.map((d) => (
              <span key={d.slug}>{d.basedOn || "—"}</span>
            ))}
          </ComparisonRow>

          <ComparisonRow label={t("Default Desktop")}>
            {distros.map((d) => (
              <TagList key={d.slug} value={d.defaultDesktop || undefined} />
            ))}
          </ComparisonRow>

          <ComparisonRow label={t("Available Desktops")}>
            {distros.map((d) => (
              <TagList key={d.slug} value={d.desktop || undefined} />
            ))}
          </ComparisonRow>

          <ComparisonRow label={t("Default Browser")}>
            {distros.map((d) => (
              <TagList key={d.slug} value={d.defaultBrowser || undefined} />
            ))}
          </ComparisonRow>

          <ComparisonRow label={t("Installation")}>
            {distros.map((d) => (
              <TagList key={d.slug} value={d.installation || undefined} />
            ))}
          </ComparisonRow>

          <ComparisonRow label={t("Package Management")}>
            {distros.map((d) => (
              <TagList key={d.slug} value={d.packageManagement || undefined} />
            ))}
          </ComparisonRow>

          <ComparisonRow label={t("Office Suite")}>
            {distros.map((d) => (
              <TagList key={d.slug} value={d.officeSuite || undefined} />
            ))}
          </ComparisonRow>

          <ComparisonRow label={t("Processor Architecture")}>
            {distros.map((d) => (
              <TagList
                key={d.slug}
                value={d.processorArchitecture || undefined}
              />
            ))}
          </ComparisonRow>

          <ComparisonRow label={t("Init System")}>
            {distros.map((d) => (
              <TagList key={d.slug} value={d.initSystem || undefined} />
            ))}
          </ComparisonRow>

          <ComparisonRow label={t("File Systems")}>
            {distros.map((d) => (
              <TagList key={d.slug} value={d.fileSystems || undefined} />
            ))}
          </ComparisonRow>

          <ComparisonRow label={t("Category")}>
            {distros.map((d) => (
              <TagList key={d.slug} value={d.category} categories />
            ))}
          </ComparisonRow>

          <ComparisonRow label={t("Origin")}>
            {distros.map((d) => (
              <span key={d.slug}>{d.origin}</span>
            ))}
          </ComparisonRow>
        </tbody>
      </table>
    </div>
  );
}
