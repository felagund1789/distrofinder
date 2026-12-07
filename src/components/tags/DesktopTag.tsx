import { useNavigate } from "react-router-dom";
import Tag from "../ui/Tag";
import { useLanguage } from "../../context/LanguageContext";

interface DesktopTagProps {
  desktop: string;
}

export function DesktopTag({ desktop }: DesktopTagProps) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <Tag
      interactive
      onClick={() => navigate(`/?desktop=${encodeURIComponent(desktop)}`)}
      label={t(desktop)}
    />
  );
}
