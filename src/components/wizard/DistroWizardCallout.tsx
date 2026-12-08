import { useNavigate } from 'react-router-dom';
import "../../styles/wizard-callout.css";
import { useLanguage } from "../../context/LanguageContext";

export default function DistroWizardCallout() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="wizard-callout">
      <div className="wizard-callout__content">
        <h2>{t("Not sure which distro to choose?")}</h2>
        <p>
          {t("Answer a few questions and we’ll recommend Linux distributions that best match your needs.")}
        </p>
      </div>

      <button
        className="wizard-callout__action"
        onClick={() => navigate('/wizard')}
      >
        {t("Find my distro")}
      </button>
    </div>
  );
}
