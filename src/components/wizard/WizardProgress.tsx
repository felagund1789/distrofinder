interface WizardProgressProps {
  currentStep: number;
  totalSteps: number;
}

export default function WizardProgress({
  currentStep,
  totalSteps,
}: WizardProgressProps) {
  const { t } = useLanguage();
  return (
    <div className="wizard-progress">
      <div className="wizard-progress__track">
        <div
          className="wizard-progress__bar"
          style={{
            width: `${((currentStep + 1) / totalSteps) * 100}%`,
          }}
        />
      </div>

      <span className="wizard-progress__label">
        {t("Step {{current}} of {{total}}", { current: currentStep + 1, total: totalSteps })}
      </span>
    </div>
  );
}
import { useLanguage } from "../../context/LanguageContext";
