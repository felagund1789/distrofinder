import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import AppLayout from "../components/layout/AppLayout";
import { LanguageProvider, useLanguage } from "../context/LanguageContext";

vi.mock("../locales/languages", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../locales/languages")>();
  const availableLanguages = [...actual.availableLanguages, { code: "fr-FR", name: "Français" }];
  return {
    ...actual,
    availableLanguages,
    catalogs: {
      ...actual.catalogs,
      "fr-FR": {
        Language: "Langue",
        "Desktop use": "Ordinateur de bureau",
      },
    },
    detectLanguage: (language: string) => actual.detectLanguage(language, availableLanguages),
  };
});

function Content() {
  const { t, categoryLabel } = useLanguage();
  return <p>{t("Language")} / {categoryLabel("Desktop")} / {t("Back")}</p>;
}

function renderApp() {
  return render(<LanguageProvider><AppLayout><Content /></AppLayout></LanguageProvider>);
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

it("detects, displays, persists and restores a newly registered language", () => {
  vi.spyOn(navigator, "language", "get").mockReturnValue("fr-CA");
  const first = renderApp();
  expect(screen.getByText("Langue / Ordinateur de bureau / Back")).toBeInTheDocument();
  expect(document.documentElement.lang).toBe("fr-FR");
  expect(screen.getByRole("option", { name: "Français" })).toHaveValue("fr-FR");

  fireEvent.change(screen.getByLabelText("Langue"), { target: { value: "en-US" } });
  fireEvent.change(screen.getByLabelText("Language"), { target: { value: "fr-FR" } });
  expect(localStorage.getItem("distrofinder-language")).toBe("fr-FR");
  first.unmount();

  vi.spyOn(navigator, "language", "get").mockReturnValue("en-US");
  renderApp();
  expect(screen.getByText("Langue / Ordinateur de bureau / Back")).toBeInTheDocument();
  expect(document.documentElement.lang).toBe("fr-FR");
});
