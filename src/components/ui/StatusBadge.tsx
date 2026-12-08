interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const { t } = useLanguage();
  return <span className={`status ${status.toLowerCase()}`}>{t(status)}</span>;
}
import { useLanguage } from "../../context/LanguageContext";
