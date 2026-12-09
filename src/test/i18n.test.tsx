import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "../context/LanguageContext";
import Home from "../pages/Home";
import { availableLanguages, catalogs, defaultLanguage, detectLanguage } from "../locales/languages";
import {
  HARDWARE_OPTIONS, INIT_SYSTEM_OPTIONS, PACKAGE_MANAGER_OPTIONS,
  PRIMARY_USE_OPTIONS, PRIORITY_OPTIONS,
} from "../components/wizard/wizardOptions";
import { getCategoryInfo } from "../utils/categories";
import type { Distro } from "../types/distro";

const distros: Distro[] = ["Alpha", "Beta"].map((name, index) => ({
  slug: name.toLowerCase(), name, lastUpdate: "2026-01-01",
  description: "Original description", homepage: "", osType: "Linux",
  basedOn: "Debian", origin: "Greece", architecture: "x86_64",
  desktop: "GNOME", category: "Desktop", status: "Active",
  defaultDesktop: "GNOME", installation: null, defaultBrowser: null,
  packageManagement: "DEB", releaseModel: null, officeSuite: null,
  processorArchitecture: null, initSystem: "systemd", fileSystems: null,
  popularity: index + 1, rating: null, reviewCount: null, logo: null,
  thumbnail: null, screenshot: null,
  localPaths: { logo: null, thumbnail: null, screenshot: null },
}));

vi.mock("../context/DistroContext", () => ({
  useDistros: () => ({
    distros, isLoading: false, loadError: null,
    getBySlug: (slug: string) => distros.find((distro) => distro.slug === slug),
    search: () => distros,
    desktopFacets: () => [{ value: "GNOME", count: 2 }],
    categoryFacets: () => [{ value: "Desktop", count: 2 }],
    baseDistroFacets: () => [{ value: "Debian", count: 2 }],
  }),
}));

function renderPage(path = "/") {
  return render(<MemoryRouter initialEntries={[path]}><LanguageProvider><Home /></LanguageProvider></MemoryRouter>);
}

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(navigator, "language", "get").mockReturnValue("en-US");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("internationalization", () => {
  it("keeps all catalogs and interpolation placeholders in sync", () => {
    const fallback = catalogs[defaultLanguage];
    const placeholders = (text: string) => [...text.matchAll(/\{\{\w+\}\}/g)].map((match) => match[0]).sort();
    for (const { code } of availableLanguages) {
      expect(Object.keys(catalogs[code]).sort()).toEqual(Object.keys(fallback).sort());
      for (const [key, value] of Object.entries(fallback)) {
        expect(placeholders(catalogs[code][key]), `${code}: ${key}`).toEqual(placeholders(value));
      }
    }

    const categories = new Set([
      ...HARDWARE_OPTIONS.flatMap((option) => option.categories),
      ...PRIMARY_USE_OPTIONS.flatMap((option) => option.categories),
      ...PRIORITY_OPTIONS.flatMap((option) => option.categories),
      "Source-based", "Declarative",
    ]);
    const strings = [
      ...HARDWARE_OPTIONS.flatMap(({ label, description }) => [label, description]),
      ...PRIMARY_USE_OPTIONS.flatMap(({ label, description }) => [label, description]),
      ...PRIORITY_OPTIONS.flatMap(({ label, description }) => [label, description]),
      ...INIT_SYSTEM_OPTIONS.map(({ label }) => label),
      ...PACKAGE_MANAGER_OPTIONS.map(({ label }) => label),
      ...[...categories].flatMap((category) => {
        const info = getCategoryInfo(category);
        return [info.label, ...(info.explanation ? [info.explanation] : [])];
      }),
    ];
    for (const { code } of availableLanguages) {
      for (const text of strings) {
        expect(catalogs[code], `${code}: ${text}`).toHaveProperty(text);
      }
    }
  });

  it("prefers an exact locale before matching a base language", () => {
    const languages = [
      { code: "en-US" }, { code: "fr-FR" }, { code: "fr-CA" },
    ];
    expect(detectLanguage("FR-ca", languages)).toBe("fr-CA");
    expect(detectLanguage("fr-BE", languages)).toBe("fr-FR");
    expect(detectLanguage("fr", languages)).toBe("fr-FR");
    expect(detectLanguage("de-DE", languages)).toBe(defaultLanguage);
  });

  it("shows all registered languages in the selector", () => {
    renderPage();
    const options = screen.getAllByRole("option");
    for (const { code, name, emoji } of availableLanguages) {
      expect(options.some((option) => option.textContent === `${emoji} ${name}` && option.getAttribute("value") === code)).toBe(true);
    }
  });

  it.each([
    { code: "fr-FR", browser: "fr-CA", language: "Langue", compare: "Comparer les distributions", next: "Suivant", wizard: "Quel est votre niveau de familiarité avec Linux ?" },
    { code: "de-DE", browser: "de-AT", language: "Sprache", compare: "Distributionen vergleichen", next: "Weiter", wizard: "Wie vertraut sind Sie mit Linux?" },
    { code: "es-ES", browser: "es-MX", language: "Idioma", compare: "Comparar distribuciones", next: "Siguiente", wizard: "¿Qué experiencia tienes con Linux?" },
    { code: "it-IT", browser: "it-CH", language: "Lingua", compare: "Confronta distribuzioni", next: "Avanti", wizard: "Quanto conosci Linux?" },
  ])("detects and persists $code across the comparison and wizard pages", ({ code, browser, language, compare, next, wizard }) => {
    vi.spyOn(navigator, "language", "get").mockReturnValue(browser);
    const first = renderPage("/compare?distros=alpha,beta");
    expect(screen.getByRole("heading", { name: compare })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe(code);
    fireEvent.change(screen.getByLabelText(language), { target: { value: "en-US" } });
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: code } });
    expect(localStorage.getItem("distrofinder-language")).toBe(code);
    first.unmount();

    vi.spyOn(navigator, "language", "get").mockReturnValue("en-US");
    renderPage("/wizard");
    expect(screen.getByRole("heading", { name: wizard })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: next })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe(code);
  });

  it("detects Greek, falls back to English, and honors a saved choice", () => {
    localStorage.setItem("distrofinder-language", "invalid");
    vi.spyOn(navigator, "language", "get").mockReturnValue("el-CY");
    const first = renderPage();
    expect(screen.getByText("Δεν ξέρετε ποια διανομή να επιλέξετε;")).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("el-GR");
    first.unmount();

    vi.spyOn(navigator, "language", "get").mockReturnValue("zz-ZZ");
    const second = renderPage();
    expect(screen.getByText("Not sure which distro to choose?")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "el-GR" } });
    expect(localStorage.getItem("distrofinder-language")).toBe("el-GR");
    expect(document.documentElement.lang).toBe("el-GR");
    second.unmount();

    renderPage();
    expect(screen.getByText("Δεν ξέρετε ποια διανομή να επιλέξετε;")).toBeInTheDocument();
  });

  it("preserves filter values when switching language", () => {
    renderPage();
    fireEvent.change(screen.getByLabelText("All categories"), { target: { value: "Desktop" } });
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "el-GR" } });
    expect(screen.getByLabelText("Όλες οι κατηγορίες")).toHaveValue("Desktop");
    expect(screen.getByRole("option", { name: "Χρήση υπολογιστή (2)" })).toBeInTheDocument();
  });

  it("still switches language when local storage is unavailable", () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    renderPage();
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "el-GR" } });
    expect(screen.getByText("Δεν ξέρετε ποια διανομή να επιλέξετε;")).toBeInTheDocument();
    expect(warning).toHaveBeenCalledTimes(2);
  });

  it("switches the detail and comparison screens while preserving source values", () => {
    renderPage("/d/alpha");
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "el-GR" } });
    expect(screen.getByText("Τεχνική επισκόπηση")).toBeInTheDocument();
    expect(screen.getByText("Original description")).toBeInTheDocument();
    expect(screen.getAllByText("Ενεργή").length).toBeGreaterThan(0);
    cleanup();

    renderPage("/compare?distros=alpha,beta");
    expect(screen.getByRole("heading", { name: "Σύγκριση διανομών" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Αφαίρεση του Alpha από τη σύγκριση" })).toBeInTheDocument();
  });

  it("keeps wizard answers when switching language and translates recommendation reasons", () => {
    renderPage("/wizard");
    fireEvent.click(screen.getByLabelText("I have used Linux before"));
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "el-GR" } });
    expect(screen.getByLabelText("Έχω χρησιμοποιήσει Linux στο παρελθόν")).toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Επόμενο" }));
    fireEvent.click(screen.getByRole("button", { name: /Καθημερινή χρήση υπολογιστή/ }));
    fireEvent.click(screen.getByRole("button", { name: "Επόμενο" }));
    fireEvent.click(screen.getByRole("button", { name: "Επόμενο" }));
    fireEvent.click(screen.getByRole("button", { name: "Επόμενο" }));
    fireEvent.click(screen.getByRole("button", { name: "Δείτε τα αποτελέσματα" }));
    expect(screen.getByRole("heading", { name: "Προτεινόμενες διανομές" })).toBeInTheDocument();
    expect(screen.getAllByText("Κατάλληλη για καθημερινή χρήση υπολογιστή.").length).toBeGreaterThan(0);
  });

  it("translates advanced wizard options without changing their values", () => {
    renderPage("/wizard");
    fireEvent.click(screen.getByLabelText("I am an experienced user"));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: /Daily desktop use/ }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByLabelText("No Desktop"));
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "el-GR" } });
    expect(screen.getByLabelText("Χωρίς περιβάλλον εργασίας")).toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Επόμενο" }));
    fireEvent.click(screen.getByLabelText("APT (Debian, Ubuntu κ.λπ.)"));
    fireEvent.click(screen.getByRole("button", { name: "Επόμενο" }));
    expect(screen.getByRole("button", { name: "Θέλω η διανομή μου να χρησιμοποιεί systemd" })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("distrofinder:wizard:v1")!).answers).toMatchObject({
      desktop: "No Desktop", packageManager: "DEB",
    });
  });
});
