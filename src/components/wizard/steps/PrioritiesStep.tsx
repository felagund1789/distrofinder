import { PRIORITY_OPTIONS } from "../wizardOptions";
import { useLanguage } from "../../../context/LanguageContext";

interface PrioritiesStepProps {
  value: string[];
  onChange: (categories: string[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function PrioritiesStep({
  value,
  onChange,
  onNext,
  onBack,
}: PrioritiesStepProps) {
  const { t } = useLanguage();
  const toggleOption = (categories: string[]) => {
    const exists = categories.every((c) => value.includes(c));

    if (exists) {
      onChange(value.filter((v) => !categories.includes(v)));
    } else {
      onChange([...new Set([...value, ...categories])]);
    }
  };

  return (
    <>
      <h2>{t("What matters most to you?")}</h2>
      <p className="wizard-subtitle">{t("This step is optional.")}</p>

      <div className="wizard-options">
        {PRIORITY_OPTIONS.map((option) => {
          const selected = option.categories.some((c) => value.includes(c));

          return (
            <button
              key={option.label}
              type="button"
              className={`wizard-option ${selected ? "is-selected" : ""}`}
              onClick={() => toggleOption(option.categories)}
            >
              <span className="wizard-option__label">{t(option.label)}</span>
              <span className="wizard-option__description">
                {t(option.description)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="wizard-actions">
        <button onClick={onBack} className="button-secondary">
          {t("Back")}
        </button>

        <button onClick={onNext} className="button-primary">
          {t("See results")}
        </button>
      </div>
    </>
  );
}
