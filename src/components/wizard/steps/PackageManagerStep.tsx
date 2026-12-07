import { RadioGroup } from "../../ui/RadioGroup";
import { PACKAGE_MANAGER_OPTIONS } from "../wizardOptions";
import { useLanguage } from "../../../context/LanguageContext";

interface PackageManagerStepProps {
  value: string | null;
  onChange: (value: string | null) => void;
  onNext?: () => void;
  onBack?: () => void;
}

export function PackageManagerStep({
  value,
  onChange,
  onNext,
  onBack,
}: PackageManagerStepProps) {
  const { t } = useLanguage();
  return (
    <>
      <h2>{t("How do you prefer to install software?")}</h2>
      <p className="wizard-subtitle">
        {t("Choose the package manager you prefer.")}
      </p>

      <div className="wizard-options">
        <RadioGroup
          value={value ?? "Any"}
          options={PACKAGE_MANAGER_OPTIONS.map((option) => ({
            value: option.packages,
            label: t(option.label),
          }))}
          onChange={(val) => onChange(val === "Any" ? null : val)}
        />
      </div>

      <div className="wizard-actions">
        <button onClick={onBack} className="button-secondary">
          {t("Back")}
        </button>

        <button onClick={onNext} className="button-primary">
          {t("Next")}
        </button>
      </div>
    </>
  );
}
