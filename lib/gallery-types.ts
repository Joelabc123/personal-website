import type { Locale, LocalizedText, YearMonth } from "@/lib/cv";

type GalleryLayout = "wide" | "tall" | "square";

type GalleryMeta = {
  country: LocalizedText;
  place: LocalizedText;
  date?: YearMonth;
  cover?: string;
  order?: number;
  collapsed?: boolean | "auto";
  layout?: Readonly<Record<string, GalleryLayout>>;
};

type GalleryImage = {
  id: string;
  src: string;
  width: number;
  height: number;
  aspectRatio: number;
  alt: LocalizedText;
  layout: GalleryLayout;
};

type GallerySection = {
  id: string;
  title: LocalizedText;
  description?: LocalizedText;
  imageIds: readonly string[];
};

export type GalleryTrip = {
  year: number;
  countrySlug: string;
  tripSlug: string;
  meta: GalleryMeta;
  cover: GalleryImage;
  images: readonly GalleryImage[];
  sections?: readonly GallerySection[];
  collapsed: boolean;
};

export type GalleryManifest = {
  version: 1;
  trips: readonly GalleryTrip[];
};

export function localizeGalleryText(
  value: LocalizedText,
  locale: Locale,
): string {
  return value[locale];
}
