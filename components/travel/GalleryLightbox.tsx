"use client";

import Image from "next/image";
import { ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import styles from "./TravelContent.module.css";

export type LightboxImage = {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
};

export type LightboxSection = {
  id: string;
  title: string;
  imageIndices: readonly number[];
};

type GalleryLightboxProps = {
  images: readonly LightboxImage[];
  sections?: readonly LightboxSection[];
  labels: {
    gallery: string;
    openImage: string;
    close: string;
    previous: string;
    next: string;
    position: string;
  };
};

export default function GalleryLightbox({
  images,
  sections,
  labels,
}: GalleryLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const pointerStartX = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    () => new Set(sections?.slice(0, 1).map((section) => section.id) ?? []),
  );

  function toggleSection(id: string) {
    setExpandedSections((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function close() {
    dialogRef.current?.close();
  }

  function previous() {
    setActiveIndex((index) =>
      index === null ? null : (index - 1 + images.length) % images.length,
    );
  }

  function next() {
    setActiveIndex((index) =>
      index === null ? null : (index + 1) % images.length,
    );
  }

  useEffect(() => {
    if (activeIndex !== null && !dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousRootOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousRootOverflow;
    };
  }, [activeIndex]);

  function open(index: number, opener: HTMLButtonElement) {
    openerRef.current = opener;
    setActiveIndex(index);
  }

  function handlePointerDown(event: PointerEvent<HTMLDialogElement>) {
    pointerStartX.current = event.clientX;
  }

  function handlePointerUp(event: PointerEvent<HTMLDialogElement>) {
    if (pointerStartX.current === null) return;
    const distance = event.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(distance) < 48) return;
    if (distance > 0) previous();
    else next();
  }

  const activeImage =
    activeIndex === null ? undefined : images[activeIndex];

  function imageButton(index: number) {
    const image = images[index];
    return (
      <button
        key={image.id}
        type="button"
        className={styles.galleryButton}
        onClick={(event) => open(index, event.currentTarget)}
        aria-label={labels.openImage.replace("%index%", String(index + 1))}
      >
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(max-width: 680px) calc(100vw - 40px), (max-width: 1040px) 46vw, 444px"
          quality={90}
        />
      </button>
    );
  }

  return (
    <>
      {sections ? (
        <div className={styles.gallerySections}>
          {sections.map((section, index) => {
            const expanded = expandedSections.has(section.id);

            return (
              <section
                key={section.id}
                id={section.id}
                className={styles.gallerySection}
                aria-labelledby={`${section.id}-title`}
              >
                <div className={styles.gallerySectionHeading}>
                  <h2 id={`${section.id}-title`}>
                    <span className={styles.gallerySectionNumber} aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{section.title}</span>
                  </h2>
                  <button
                    type="button"
                    className={styles.gallerySectionToggle}
                    aria-labelledby={`${section.id}-title`}
                    aria-expanded={expanded}
                    aria-controls={`${section.id}-images`}
                    onClick={() => toggleSection(section.id)}
                  >
                    <ChevronDown aria-hidden="true" />
                  </button>
                </div>
                <div
                  id={`${section.id}-images`}
                  className={styles.gallerySectionPanel}
                  hidden={!expanded}
                >
                  {expanded ? (
                    <div className={styles.galleryGrid}>
                      {section.imageIndices.map(imageButton)}
                    </div>
                  ) : null}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className={styles.galleryGrid} aria-label={labels.gallery}>
          {images.map((_, index) => imageButton(index))}
        </div>
      )}

      <dialog
        ref={dialogRef}
        className={styles.lightbox}
        aria-label={labels.gallery}
        onClose={() => {
          setActiveIndex(null);
          openerRef.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            previous();
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            next();
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        {activeImage && activeIndex !== null ? (
          <div className={styles.lightboxInner}>
            <button
              type="button"
              className={`${styles.lightboxControl} ${styles.lightboxClose}`}
              onClick={close}
              aria-label={labels.close}
              autoFocus
            >
              <X aria-hidden="true" />
            </button>

            <Image
              className={styles.lightboxImage}
              src={activeImage.src}
              alt={activeImage.alt}
              width={activeImage.width}
              height={activeImage.height}
              sizes="100vw"
              quality={90}
              unoptimized
              draggable={false}
            />

            {images.length > 1 ? (
              <>
                <button
                  type="button"
                  className={`${styles.lightboxControl} ${styles.lightboxPrevious}`}
                  onClick={previous}
                  aria-label={labels.previous}
                >
                  <ChevronLeft aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={`${styles.lightboxControl} ${styles.lightboxNext}`}
                  onClick={next}
                  aria-label={labels.next}
                >
                  <ChevronRight aria-hidden="true" />
                </button>
              </>
            ) : null}

            <p className={styles.lightboxPosition} aria-live="polite">
              {labels.position
                .replace("%current%", String(activeIndex + 1))
                .replace("%total%", String(images.length))}
            </p>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
