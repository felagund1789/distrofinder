import { useNavigate } from "react-router-dom";
import { useDistros } from "../../../context/DistroContext";
import type { WizardAnswers } from "../../../utils/scoring";
import { scoreDistros } from "../../../utils/scoring";
import { IMAGE_BASE_URL } from "../../../congig";
import { useLanguage } from "../../../context/LanguageContext";

interface ResultsStepProps {
  answers: WizardAnswers;
  onRestart: () => void;
  onExit: () => void;
}

export default function ResultsStep({
  answers,
  onRestart,
  onExit,
}: ResultsStepProps) {
  const { distros, isLoading, loadError } = useDistros();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const scored = scoreDistros(distros, answers, t)
    .filter((r) => r.score > 0)
    .slice(0, 5);

  if (loadError) {
    return <p className="error">{t("Unable to load distributions: {{error}}", { error: loadError })}</p>;
  }

  if (isLoading) {
    return <p className="loading">{t("Loading distributions...")}</p>;
  }

  if (scored.length === 0) {
    return (
      <>
        <h2>{t("No strong matches found")}</h2>
        <p>{t("Try adjusting your answers or browsing all distributions.")}</p>

        <div className="wizard-actions">
          <button onClick={onRestart}>{t("Start over")}</button>
          <button onClick={onExit}>{t("Browse all distros")}</button>
        </div>
      </>
    );
  }

  return (
    <>
      <h2>{t("Recommended distributions")}</h2>
      <p className="wizard-subtitle">
        {t("Based on your answers, these distros best match your needs.")}
      </p>

      <div className="wizard-results">
        {scored.map(({ distro, reasons }) => (
          <div key={distro.slug} className="wizard-result-card">
            <div className="wizard-result-header">
              <img
                src={`${IMAGE_BASE_URL}/${distro.localPaths?.logo || ""}`}
                alt=""
                className="wizard-result-logo"
              />
              <h3>{distro.name}</h3>
            </div>

            <div className="wizard-result-about">
              <div className="wizard-result-about__content">
                <p>{distro.description}</p>
              </div>
              <div className="wizard-result-about__media">
                <img src={`${IMAGE_BASE_URL}/${distro.localPaths?.thumbnail || ""}`} alt="" />
              </div>
            </div>

            <div className="wizard-result-why">
              <h4>{t("Why this matches you")}</h4>

              <p className="wizard-result-why__intro">
                {t("This distro was recommended based on your answers:")}
              </p>

              <div className="wizard-result-why__tags">
                {reasons.slice(0, 4).map((reason) => (
                  <span key={reason} className="wizard-result-why__tag">
                    {reason}
                  </span>
                ))}
              </div>
            </div>

            <div className="wizard-result-actions">
              <button
                className="button-primary"
                onClick={() => navigate(`/d/${distro.slug}`)}
              >
                {t("View details")}
              </button>

              <button className="button-secondary" onClick={onExit}>
                {t("Browse all")}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="wizard-actions">
        <button className="button-secondary" onClick={onRestart}>
          {t("Start over")}
        </button>
        <button className="button-secondary" onClick={onExit}>
          {t("Exit wizard")}
        </button>
      </div>
    </>
  );
}
