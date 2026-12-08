import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";

interface CompareFABProps {
  selected: string[];
}

export function CompareFAB({ selected }: CompareFABProps) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  if (selected.length < 2) {
    return null;
  }

  const handleClick = () => {
    const params = selected.join(",");
    navigate(`/compare?distros=${encodeURIComponent(params)}`);
  };

  return (
    <button
      className="compare-fab"
      onClick={handleClick}
      aria-label={t("Compare {{count}} distributions", { count: selected.length })}
    >
      {t("Compare ({{count}})", { count: selected.length })}
    </button>
  );
}
