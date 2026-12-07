import { useNavigate } from "react-router-dom";
import Tag from "../ui/Tag";
import { useLanguage } from "../../context/LanguageContext";

interface CategoryTagProps {
  category: string;
}

export function CategoryTag({ category }: CategoryTagProps) {
  const navigate = useNavigate();
  const { categoryLabel } = useLanguage();

  return (
    <Tag
      interactive
      onClick={() => navigate(`/?category=${encodeURIComponent(category)}`)}
      label={categoryLabel(category)}
    />
  );
}
