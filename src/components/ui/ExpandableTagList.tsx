import { useState } from "react";
import Tag from "./Tag";
import { useLanguage } from "../../context/LanguageContext";

interface ExpandableTagListProps {
  tags: string[];
  maxVisible?: number;
  tagVariant?: "default" | "subtle";
  tagName?: string;
}

export default function ExpandableTagList({
  tags,
  maxVisible = 3,
  tagVariant = "default",
  tagName = "tag",
}: ExpandableTagListProps) {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);

  if (!tags || tags.length === 0) return null;

  const total = tags.length;
  const visibleTags = expanded ? tags : tags.slice(0, maxVisible);

  return (
    <>
      {visibleTags.map((tag) => (
        <Tag key={tag} label={t(tag.trim())} />
      ))}

      {total > maxVisible && (
        <button
          type="button"
          className="expandable-tag-btn"
          onClick={(e) => {
            e.preventDefault();
            setExpanded((s) => !s);
          }}
          aria-expanded={expanded}
          title={expanded
            ? t(tagName === "desktop" ? "Show fewer desktops" : "Show fewer tags")
            : t(tagName === "desktop" ? "Show all {{count}} desktops" : "Show all {{count}} tags", { count: total })}
        >
          <Tag
            label={expanded ? t("Show less") : `+${total - maxVisible}`}
            variant={tagVariant}
          />
        </button>
      )}
    </>
  );
}
