export type Locale = "de" | "en";
export type LocalizedText = Readonly<Record<Locale, string>>;
export type YearMonth = `${number}-${number}`;

export type CvEntry = {
  id: string;
  category: "experience" | "education";
  organization: LocalizedText;
  role: LocalizedText;
  from: YearMonth;
  to: YearMonth | null;
  location?: LocalizedText;
  bullets?: Readonly<Record<Locale, readonly string[]>>;
  logo: {
    src: string;
    alt: string;
    scale?: number;
  };
};

type LanguageEntry = {
  id: string;
  name: LocalizedText;
  level: LocalizedText;
};

export function localize<T>(value: Readonly<Record<Locale, T>>, locale: Locale): T {
  return value[locale];
}

export const cvPhone = "+49 177 2449085";

// Newest first.
export const experience: readonly CvEntry[] = [
  {
    id: "speira-it-governance",
    category: "experience",
    organization: { de: "Speira GmbH", en: "Speira GmbH" },
    role: {
      de: "Werkstudent IT Governance",
      en: "Working Student, IT Governance",
    },
    from: "2025-03",
    to: null,
    location: {
      de: "Teilzeit · Grevenbroich",
      en: "Part-time · Grevenbroich, Germany",
    },
    logo: {
      src: "/icons/Speira.png",
      alt: "Speira",
    },
    bullets: {
      de: [
        "Entwicklung interner Softwarelösungen zur Senkung laufender Kosten",
        "Eigenverantwortliche Umsetzung von IT-Projekten",
      ],
      en: [
        "Independently developed an in-house software solution that reduced recurring costs.",
        "Take ownership of IT projects and deliver them independently.",
      ],
    },
  },
] as const;

// Newest first.
export const education: readonly CvEntry[] = [
  {
    id: "tum-information-systems",
    category: "education",
    organization: {
      de: "Technische Universität München (TUM)",
      en: "Technical University of Munich (TUM)",
    },
    role: {
      de: "M.Sc. Information Systems",
      en: "M.Sc. Information Systems",
    },
    from: "2026-10",
    to: null,
    location: {
      de: "München",
      en: "Munich",
    },
    logo: {
      src: "/icons/tum-transparent.png",
      alt: "Technische Universität München",
      scale: 1.2,
    },
  },
  {
    id: "mannheim-business-informatics",
    category: "education",
    organization: { de: "Universität Mannheim", en: "University of Mannheim" },
    role: {
      de: "B.Sc. Wirtschaftsinformatik",
      en: "B.Sc. Information Systems",
    },
    from: "2021-09",
    to: "2026-07",
    location: {
      de: "Mannheim",
      en: "Mannheim",
    },
    logo: {
      src: "/icons/UniMannheim.png",
      alt: "Universität Mannheim",
    },
    bullets: {
      de: [
        "Notendurchschnitt: 2,4",
        "Bachelorarbeit: Entwicklung eines interaktiven Lern- und Übungsmoduls zum Thema Rot-Schwarz-Bäume für die E-Learning-Plattform der Universität Mannheim · Note: 1,0",
      ],
      en: [
        "Grade: 2.4",
        "Bachelor’s thesis: Development of an interactive learning and practice module on red-black trees for the University of Mannheim’s e-learning platform · Grade: 1.0",
      ],
    },
  },
  {
    id: "georg-buechner-abitur",
    category: "education",
    organization: { de: "Georg-Büchner-Gymnasium", en: "Georg-Büchner-Gymnasium" },
    role: {
      de: "Abitur",
      en: "Abitur",
    },
    from: "2013-09",
    to: "2021-06",
    location: {
      de: "Köln-Weiden",
      en: "Cologne-Weiden, Germany",
    },
    logo: {
      src: "/icons/GeorgBuechner.png",
      alt: "Georg-Büchner-Gymnasium",
      scale: 1.4,
    },
    bullets: {
      de: ["Abschlussnote: 2,5"],
      en: ["Final grade: 2.5"],
    },
  },
] as const;

export const languages: readonly LanguageEntry[] = [
  {
    id: "german",
    name: { de: "Deutsch", en: "German" },
    level: { de: "Muttersprache", en: "Native" },
  },
  {
    id: "english",
    name: { de: "Englisch", en: "English" },
    level: { de: "C1 (TOEFL iBT: 110/120)", en: "C1 (TOEFL iBT: 110/120)" },
  },
] as const;

export const cvEntries = [...experience, ...education] as const;
