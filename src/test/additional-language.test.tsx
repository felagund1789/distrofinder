import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import AppLayout from "../components/layout/AppLayout";
import { LanguageProvider, useLanguage } from "../context/LanguageContext";

vi.mock("../locales/languages", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../locales/languages")>();
  const availableLanguages = [...actual.availableLanguages, { code: "pt-PT", name: "Português", emoji: "🇵🇹" }];
  return {
    ...actual,
    availableLanguages,
    catalogs: {
      ...actual.catalogs,
       "pt-PT": {
          "Language": "Idioma",
          "Desktop use": "Uso de ambiente de trabalho",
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
  vi.spyOn(navigator, "language", "get").mockReturnValue("pt-BR");
  const first = renderApp();
  expect(screen.getByText("Idioma / Uso de ambiente de trabalho / Back")).toBeInTheDocument();
  expect(document.documentElement.lang).toBe("pt-PT");
    expect(screen.getByRole("option", { name: "🇵🇹 Português" })).toHaveValue("pt-PT");

  fireEvent.change(screen.getByLabelText("Idioma"), { target: { value: "en-US" } });
  fireEvent.change(screen.getByLabelText("Language"), { target: { value: "pt-PT" } });
  expect(localStorage.getItem("distrofinder-language")).toBe("pt-PT");
  first.unmount();

  vi.spyOn(navigator, "language", "get").mockReturnValue("en-US");
  renderApp();
  expect(screen.getByText("Idioma / Uso de ambiente de trabalho / Back")).toBeInTheDocument();
  expect(document.documentElement.lang).toBe("pt-PT");
});
