import Image from "next/image";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import LocalizedRouteLink from "@/components/detail/LocalizedRouteLink";
import GalleryLightbox, {
  type LightboxImage,
  type LightboxSection,
} from "@/components/travel/GalleryLightbox";
import type { Locale } from "@/lib/cv";
import { getGalleryTrips } from "@/lib/gallery";
import {
  localizeGalleryText,
  type GalleryTrip,
} from "@/lib/gallery-types";
import styles from "./TravelContent.module.css";

type TravelLabels = {
  title: string;
  emptyTitle: string;
  emptyDescription: string;
  cardDescription: string;
  openTrip: string;
  imageCountOne: string;
  imageCountMany: string;
  back: string;
  gallery: string;
  openImage: string;
  closeLightbox: string;
  previousImage: string;
  nextImage: string;
  imagePosition: string;
};

export function travelTitleId() {
  return "detail-title-travel";
}

export function travelTripTitleId(trip: GalleryTrip) {
  return `detail-title-travel-${trip.year}-${trip.countrySlug}-${trip.tripSlug}`;
}

async function getTravelContext(): Promise<{
  labels: TravelLabels;
  locale: Locale;
}> {
  const [rawLocale, t] = await Promise.all([
    getLocale(),
    getTranslations("travel"),
  ]);

  return {
    locale: rawLocale === "en" ? "en" : "de",
    labels: {
      title: t("title"),
      emptyTitle: t("emptyTitle"),
      emptyDescription: t("emptyDescription"),
      cardDescription: t("cardDescription"),
      openTrip: t("openTrip"),
      imageCountOne: t("imageCountOne"),
      imageCountMany: t("imageCountMany"),
      back: t("back"),
      gallery: t("gallery"),
      openImage: t("openImage"),
      closeLightbox: t("closeLightbox"),
      previousImage: t("previousImage"),
      nextImage: t("nextImage"),
      imagePosition: t("imagePosition"),
    },
  };
}

function imageCountLabel(labels: TravelLabels, count: number) {
  return (count === 1 ? labels.imageCountOne : labels.imageCountMany).replace(
    "%count%",
    String(count),
  );
}

function tripHref(trip: GalleryTrip) {
  return `/travel/${trip.year}/${trip.countrySlug}/${trip.tripSlug}`;
}

function TripHeading({
  trip,
  locale,
}: {
  trip: GalleryTrip;
  locale: Locale;
}) {
  return (
    <div className={styles.tripHeading}>
      <h3>{localizeGalleryText(trip.meta.place, locale)}</h3>
    </div>
  );
}

function TripCard({
  trip,
  labels,
  locale,
  preload,
}: {
  trip: GalleryTrip;
  labels: TravelLabels;
  locale: Locale;
  preload: boolean;
}) {
  const place = localizeGalleryText(trip.meta.place, locale);

  return (
    <article className={styles.tripEntry}>
      <TripHeading trip={trip} locale={locale} />
      <LocalizedRouteLink href={tripHref(trip)} className={styles.tripCard}>
        <div className={styles.tripCardMedia}>
          <Image
            src={trip.cover.src}
            alt={localizeGalleryText(trip.cover.alt, locale)}
            width={trip.cover.width}
            height={trip.cover.height}
            sizes="(max-width: 680px) 100vw, (max-width: 1100px) 38vw, 360px"
            quality={90}
            preload={preload}
          />
        </div>
        <div className={styles.tripCardBody}>
          <p className={styles.tripCountry}>
            {localizeGalleryText(trip.meta.country, locale)}
          </p>
          <p className={styles.tripDescription}>
            {labels.cardDescription.replace("%place%", place)}
          </p>
          <div className={styles.tripCardFooter}>
            <span>{imageCountLabel(labels, trip.images.length)}</span>
            <span className={styles.openTrip}>
              {labels.openTrip}
              <ArrowUpRight aria-hidden="true" />
            </span>
          </div>
        </div>
      </LocalizedRouteLink>
    </article>
  );
}

export async function TravelOverview() {
  const { labels, locale } = await getTravelContext();
  const trips = getGalleryTrips();
  const years = [...new Set(trips.map((trip) => trip.year))].sort(
    (left, right) => right - left,
  );

  return (
    <div className={styles.travel}>
      <header className={styles.overviewHeader}>
        <h1 id={travelTitleId()}>{labels.title}</h1>
      </header>

      {trips.length === 0 ? (
        <section className={styles.empty} aria-labelledby="travel-empty-title">
          <div aria-hidden="true" className={styles.emptyVisual}>
            <span />
            <span />
            <span />
          </div>
          <div>
            <h2 id="travel-empty-title">{labels.emptyTitle}</h2>
            <p>{labels.emptyDescription}</p>
          </div>
        </section>
      ) : (
        <div className={styles.yearList} role="group" aria-label={labels.gallery}>
          {years.map((year) => (
            <section
              key={year}
              className={styles.yearGroup}
              aria-labelledby={`travel-year-${year}`}
            >
              <h2 id={`travel-year-${year}`} className={styles.yearHeading}>
                {year}
              </h2>
              <div className={styles.tripList}>
                {trips.filter((trip) => trip.year === year).map((trip) => (
                  <TripCard
                    key={`${trip.year}-${trip.countrySlug}-${trip.tripSlug}`}
                    trip={trip}
                    labels={labels}
                    locale={locale}
                    preload={trip === trips[0]}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export async function TravelDetail({
  trip,
  showBackLink = true,
}: {
  trip: GalleryTrip;
  showBackLink?: boolean;
}) {
  const { labels, locale } = await getTravelContext();
  const images: LightboxImage[] = trip.images.map((image) => ({
    id: image.id,
    src: image.src,
    width: image.width,
    height: image.height,
    alt: localizeGalleryText(image.alt, locale),
  }));
  const imageIndexById = new Map(images.map((image, index) => [image.id, index]));
  const sections: LightboxSection[] | undefined = trip.sections?.map((section) => ({
    id: section.id,
    title: localizeGalleryText(section.title, locale),
    imageIndices: section.imageIds.map((id) => imageIndexById.get(id)!),
  }));
  const tripDate = trip.meta.date
    ? new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-US", {
        month: "long",
        year: "numeric",
      }).format(new Date(trip.year, Number(trip.meta.date.slice(5)) - 1, 1))
    : String(trip.year);

  return (
    <div className={`${styles.travelDetail} travel-detail-view`}>
      {showBackLink ? (
        <LocalizedRouteLink href="/travel" className={styles.backLink}>
          <ArrowLeft aria-hidden="true" />
          {labels.back}
        </LocalizedRouteLink>
      ) : null}

      <header className={styles.detailHeader}>
        <p className={styles.eyebrow}>
          {localizeGalleryText(trip.meta.country, locale)} · {tripDate}
        </p>
        <h1 id={travelTripTitleId(trip)}>
          {localizeGalleryText(trip.meta.place, locale)}
        </h1>
        <p>{imageCountLabel(labels, images.length)}</p>
      </header>

      <GalleryLightbox
        images={images}
        sections={sections}
        labels={{
          gallery: labels.gallery,
          openImage: labels.openImage,
          close: labels.closeLightbox,
          previous: labels.previousImage,
          next: labels.nextImage,
          position: labels.imagePosition,
        }}
      />
    </div>
  );
}
