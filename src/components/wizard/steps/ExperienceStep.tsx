import type { WizardAnswers } from "../../../utils/scoring";
import { RadioGroup } from "../../ui/RadioGroup";
import { useLanguage } from "../../../context/LanguageContext";

interface ExperienceStepProps {
  value: WizardAnswers["experienceLevel"];
  onChange: (v: WizardAnswers["experienceLevel"]) => void;
  onNext: () => void;
  onExit: () => void;
}

export default function ExperienceStep({
  value,
  onChange,
  onNext,
  onExit,
}: ExperienceStepProps) {
  const { t } = useLanguage();
  return (
    <>
      <h2>{t("How familiar are you with Linux?")}</h2>

      <div className="wizard-options">
        <RadioGroup
          value={value}
          options={[
            { value: "beginner", label: t("I am new to Linux") },
            { value: "intermediate", label: t("I have used Linux before") },
            { value: "advanced", label: t("I am an experienced user") },
          ]}
          onChange={onChange}
        />
      </div>

      <div className="wizard-actions">
        <button onClick={onExit} className="button-secondary">
          {t("Exit wizard")}
        </button>
        <button onClick={onNext} className="button-primary">
          {t("Next")}
        </button>
      </div>
    </>
  );
}
