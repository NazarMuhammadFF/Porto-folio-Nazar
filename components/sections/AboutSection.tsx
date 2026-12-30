"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  BriefcaseBusiness,
  FolderKanban,
  GraduationCap,
  MapPin,
  X,
} from "lucide-react";
import {
  getProjectContextLabel,
  getTimelineKindLabel,
  hasPartnerContext,
  type Locale,
} from "../../lib/i18n";
import { pickLocalizedStringList, pickLocalizedText } from "../../lib/i18n-content";
import { formatSectionEyebrow } from "../../lib/section-numbering";
import type { PortfolioProject, SiteProfileData } from "../../lib/portfolio-repository";
import type { Project, TimelineItem, TimelineItemKind } from "../../types/portfolio";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { ProjectPlaceholderCover } from "../ui/ProjectPlaceholderCover";
import { ProjectCoverMedia } from "../ui/ProjectCoverMedia";
import { getCoverPreviewImageUrl } from "../../lib/media";
import { usePreferences } from "../providers/PreferencesProvider";

const defaultStatuses = [
  "Informatics Student",
  "Based in Indonesia",
  "Open for Internship",
  "Open for Freelance",
  "Open for Collaboration",
];

const HOVER_MEDIA_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeHoverMedia(callback: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia(HOVER_MEDIA_QUERY);
  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", callback);
    return () => mq.removeEventListener("change", callback);
  }
  mq.addListener(callback);
  return () => mq.removeListener(callback);
}

function getHoverMediaSnapshot() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(HOVER_MEDIA_QUERY).matches;
}

const getServerHoverFalse = () => false;

type UnifiedEntry = {
  key: string;
  year: string;
  kind: TimelineItemKind | "project";
  title: string;
  subtitle: string;
  contextLabel: string;
  description: string;
  previewImageUrl: string | null;
  posterOffsetSeconds?: number | null;
  visual?: Project["visual"];
  href: string | null;
  isExternal: boolean;
  sortRank: number;
};

type AboutSectionProps = {
  profile?: SiteProfileData;
  projects?: PortfolioProject[];
  timelineItems?: TimelineItem[];
  sectionNumber?: string;
};

const PREVIEW_WIDTH = 296;
const PREVIEW_HEIGHT = 208;
const VIEWPORT_PADDING = 18;

function isAvailabilityStatus(status: string): boolean {
  return /\b(open|terbuka|available|tersedia)\b/i.test(status);
}

function kindIcon(kind: UnifiedEntry["kind"]) {
  switch (kind) {
    case "experience":
      return <BriefcaseBusiness size={14} aria-hidden="true" />;
    case "achievement":
      return <Award size={14} aria-hidden="true" />;
    case "certification":
      return <BadgeCheck size={14} aria-hidden="true" />;
    case "education":
      return <GraduationCap size={14} aria-hidden="true" />;
    default:
      return <FolderKanban size={14} aria-hidden="true" />;
  }
}

function getPreviewCoords(clientX: number, clientY: number) {
  const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
  const vh = typeof window !== "undefined" ? window.innerHeight : 720;

  let x = clientX + 22;
  let y = clientY - PREVIEW_HEIGHT * 0.45;

  if (x + PREVIEW_WIDTH + VIEWPORT_PADDING > vw) {
    x = Math.max(VIEWPORT_PADDING, clientX - PREVIEW_WIDTH - 22);
  }
  if (y + PREVIEW_HEIGHT + VIEWPORT_PADDING > vh) {
    y = Math.max(VIEWPORT_PADDING, vh - PREVIEW_HEIGHT - VIEWPORT_PADDING);
  }
  if (y < VIEWPORT_PADDING) {
    y = VIEWPORT_PADDING;
  }

  return { x, y };
}

function TimelinePreviewContent({
  entry,
  locale,
}: {
  entry: UnifiedEntry;
  locale: Locale;
}) {
  if (entry.previewImageUrl) {
    const previewImg = getCoverPreviewImageUrl(
      entry.previewImageUrl,
      entry.posterOffsetSeconds,
    );
    return (
      <div className="timeline-preview__media">
        {previewImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previewImg} alt="" />
        ) : (
          <ProjectCoverMedia
            src={entry.previewImageUrl}
            alt=""
            posterOffsetSeconds={entry.posterOffsetSeconds}
          />
        )}
        <div className="timeline-preview__caption">
          <span className="timeline-preview__eyebrow">
            {getTimelineKindLabel(entry.kind, locale)} · {entry.year}
          </span>
          <strong>{entry.title}</strong>
          {entry.subtitle && <small>{entry.subtitle}</small>}
        </div>
      </div>
    );
  }

  if (entry.kind === "project" && entry.visual) {
    return (
      <div className="timeline-preview__media">
        <ProjectPlaceholderCover
          title={entry.title}
          category={entry.subtitle || entry.visual}
          year={entry.year}
          variant="compact"
        />
        <div className="timeline-preview__caption">
          <span className="timeline-preview__eyebrow">
            {getTimelineKindLabel(entry.kind, locale)} · {entry.year}
            {entry.contextLabel ? ` · ${entry.contextLabel}` : ""}
          </span>
          <strong>{entry.title}</strong>
          {entry.subtitle && <small>{entry.subtitle}</small>}
        </div>
      </div>
    );
  }

  return (
    <div className="timeline-preview__card">
      <div className="timeline-preview__top">
        <span className={`timeline__kind timeline__kind--${entry.kind}`}>
          {kindIcon(entry.kind)}
          <span>{getTimelineKindLabel(entry.kind, locale)}</span>
        </span>
        <span className="timeline-preview__year">{entry.year}</span>
      </div>
      <strong>{entry.title}</strong>
      {entry.subtitle && <small>{entry.subtitle}</small>}
      {entry.description && <p>{entry.description}</p>}
    </div>
  );
}

function TimelineEntryRow({
  entry,
  kindLabel,
  locale,
  canHover,
  isSelected,
  reducedMotion,
  onSelect,
  onClose,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
}: {
  entry: UnifiedEntry;
  kindLabel: string;
  locale: Locale;
  canHover: boolean;
  isSelected: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
  onClose: () => void;
  onPointerEnter: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
}) {
  const openActionLabel =
    locale === "id"
      ? entry.isExternal
        ? "Buka tautan"
        : "Buka detail"
      : entry.isExternal
        ? "Open link"
        : "Open detail";
  const closeLabel = locale === "id" ? "Tutup preview" : "Close preview";
  const arrowLabel =
    locale === "id" ? `Buka ${entry.title}` : `Open ${entry.title}`;
  const tapAgainHint =
    locale === "id"
      ? "Ketuk baris lagi untuk membuka"
      : "Tap row again to open";

  const previewId = `timeline-preview-${entry.key}`;
  const showInlinePreview = !canHover && isSelected;

  const rowMainContent = (
    <>
      <div className="timeline__entry-main">
        <span className={`timeline__kind timeline__kind--${entry.kind}`}>
          {kindIcon(entry.kind)}
          <span>{kindLabel}</span>
        </span>
        <div className="timeline__entry-text">
          <strong>{entry.title}</strong>
          {entry.subtitle && (
            <span className="timeline__entry-sub"> · {entry.subtitle}</span>
          )}
        </div>
      </div>
      {entry.contextLabel && (
        <div className="timeline__entry-right">
          <span className="project-context-pill">{entry.contextLabel}</span>
        </div>
      )}
    </>
  );

  function handleLinkedRowClick(event: ReactMouseEvent<HTMLAnchorElement>) {
    if (canHover) return;
    if (!isSelected) {
      event.preventDefault();
      onSelect();
    }
  }

  function handleArrowClick(event: ReactMouseEvent<HTMLAnchorElement>) {
    event.stopPropagation();
  }

  function handleStaticRowClick() {
    if (canHover) return;
    if (isSelected) {
      onClose();
    } else {
      onSelect();
    }
  }

  function handleStaticRowKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (canHover) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleStaticRowClick();
    } else if (event.key === "Escape" && isSelected) {
      event.preventDefault();
      onClose();
    }
  }

  return (
    <li
      className={`timeline__item${isSelected ? " is-selected" : ""}`}
      data-preview-open={showInlinePreview ? "true" : "false"}
    >
      <div
        className={`timeline__item-row${entry.href ? " is-link" : ""}${isSelected ? " is-selected" : ""}`}
        onPointerEnter={onPointerEnter}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        {entry.href ? (
          <>
            {entry.isExternal ? (
              <a
                className="timeline__row is-link"
                href={entry.href}
                target="_blank"
                rel="noreferrer"
                aria-expanded={!canHover ? isSelected : undefined}
                aria-controls={showInlinePreview ? previewId : undefined}
                onClick={handleLinkedRowClick}
              >
                {rowMainContent}
              </a>
            ) : (
              <Link
                className="timeline__row is-link"
                href={entry.href}
                aria-expanded={!canHover ? isSelected : undefined}
                aria-controls={showInlinePreview ? previewId : undefined}
                onClick={handleLinkedRowClick}
              >
                {rowMainContent}
              </Link>
            )}

            {entry.isExternal ? (
              <a
                className="timeline__arrow-link"
                href={entry.href}
                target="_blank"
                rel="noreferrer"
                aria-label={arrowLabel}
                onClick={handleArrowClick}
              >
                <ArrowUpRight
                  size={16}
                  className="timeline__arrow"
                  aria-hidden="true"
                />
              </a>
            ) : (
              <Link
                className="timeline__arrow-link"
                href={entry.href}
                aria-label={arrowLabel}
                onClick={handleArrowClick}
              >
                <ArrowUpRight
                  size={16}
                  className="timeline__arrow"
                  aria-hidden="true"
                />
              </Link>
            )}
          </>
        ) : (
          <div
            className="timeline__row timeline__row--static"
            role={!canHover ? "button" : undefined}
            tabIndex={!canHover ? 0 : undefined}
            aria-expanded={!canHover ? isSelected : undefined}
            aria-controls={showInlinePreview ? previewId : undefined}
            onClick={handleStaticRowClick}
            onKeyDown={handleStaticRowKeyDown}
          >
            {rowMainContent}
          </div>
        )}
      </div>

      <AnimatePresence initial={false}>
        {showInlinePreview && (
          <motion.div
            key={previewId}
            id={previewId}
            className="timeline-inline-preview"
            initial={reducedMotion ? false : { opacity: 0, height: 0 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
            exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <div className="timeline-inline-preview__inner">
              <div className="timeline-inline-preview__card">
                <TimelinePreviewContent entry={entry} locale={locale} />
                <div className="timeline-inline-preview__footer">
                  {entry.href ? (
                    <span className="timeline-inline-preview__hint">
                      {tapAgainHint}
                    </span>
                  ) : (
                    <span className="timeline-inline-preview__hint">
                      {kindLabel} · {entry.year}
                    </span>
                  )}
                  <div className="timeline-inline-preview__actions">
                    {entry.href &&
                      (entry.isExternal ? (
                        <a
                          className="timeline-inline-preview__cta"
                          href={entry.href}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {openActionLabel}
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      ) : (
                        <Link
                          className="timeline-inline-preview__cta"
                          href={entry.href}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {openActionLabel}
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </Link>
                      ))}
                    <button
                      type="button"
                      className="timeline-inline-preview__close"
                      aria-label={closeLabel}
                      onClick={(e) => {
                        e.stopPropagation();
                        onClose();
                      }}
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export function AboutSection({
  profile,
  projects = [],
  timelineItems = [],
  sectionNumber,
}: AboutSectionProps) {
  const { locale, t } = usePreferences();
  const reducedMotion = Boolean(useReducedMotion());
  const canHover = useSyncExternalStore(
    subscribeHoverMedia,
    getHoverMediaSnapshot,
    getServerHoverFalse,
  );
  const [hovered, setHovered] = useState<UnifiedEntry | null>(null);
  const [activeTouchKey, setActiveTouchKey] = useState<string | null>(null);
  const groupsRef = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(-9999);
  const rawY = useMotionValue(-9999);
  const springX = useSpring(rawX, { stiffness: 420, damping: 34, mass: 0.4 });
  const springY = useSpring(rawY, { stiffness: 420, damping: 34, mass: 0.4 });

  const hoveredEntry = canHover ? hovered : null;
  const selectedKey = !canHover ? activeTouchKey : null;

  useEffect(() => {
    if (canHover || !activeTouchKey) return;

    const handleOutsidePointerDown = (event: PointerEvent) => {
      const container = groupsRef.current;
      if (!container) return;
      if (event.target instanceof Node && !container.contains(event.target)) {
        setActiveTouchKey(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveTouchKey(null);
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [canHover, activeTouchKey]);

  const aboutText = pickLocalizedText(
    profile?.aboutText || t.about.description,
    profile?.translations,
    locale,
    "aboutText",
  );
  const locationLabel = profile?.locationLabel ?? "Indonesia / GMT+7";
  const baseStatuses =
    profile && profile.statuses.length > 0 ? profile.statuses : defaultStatuses;
  const statuses = pickLocalizedStringList(
    baseStatuses,
    profile?.translations,
    locale,
    "statuses",
  );

  const yearGroups = useMemo(() => {
    const entries: UnifiedEntry[] = [
      ...timelineItems.map((item) => {
        const href = item.linkUrl && item.linkUrl !== "#" ? item.linkUrl : null;
        return {
          key: `milestone-${item.id}`,
          year: item.year.trim() || "—",
          kind: item.kind,
          title: pickLocalizedText(item.title, item.translations, locale, "title"),
          subtitle: pickLocalizedText(
            item.organization,
            item.translations,
            locale,
            "organization",
          ),
          contextLabel: "",
          description: pickLocalizedText(
            item.description,
            item.translations,
            locale,
            "description",
          ),
          previewImageUrl: item.previewImageUrl,
          href,
          isExternal: Boolean(href && /^https?:\/\//i.test(href)),
          sortRank: item.sortOrder,
        } satisfies UnifiedEntry;
      }),
      ...projects.map((project, index) => {
        const partnerName =
          hasPartnerContext(project.projectContext) && project.partnerName
            ? pickLocalizedText(
                project.partnerName,
                project.translations,
                locale,
                "partnerName",
              )
            : "";
        return {
          key: `project-${project.id}`,
          year: project.year.trim() || "—",
          kind: "project" as const,
          title: project.title,
          subtitle: partnerName
            ? `${project.category} · ${partnerName}`
            : project.category,
          contextLabel: getProjectContextLabel(project.projectContext, locale),
          description: pickLocalizedText(
            project.description,
            project.translations,
            locale,
            "description",
          ),
          previewImageUrl: project.coverImageUrl,
          posterOffsetSeconds: project.posterOffsetSeconds,
          visual: project.visual,
          href: `/projects/${project.slug}`,
          isExternal: false,
          sortRank: 1000 + (project.sortOrder ?? index),
        };
      }),
    ];

    const grouped = new Map<string, UnifiedEntry[]>();
    for (const entry of entries) {
      const list = grouped.get(entry.year) ?? [];
      list.push(entry);
      grouped.set(entry.year, list);
    }

    return Array.from(grouped.entries())
      .sort(([yearA], [yearB]) => {
        const numA = Number.parseInt(yearA, 10);
        const numB = Number.parseInt(yearB, 10);
        if (Number.isFinite(numA) && Number.isFinite(numB) && numA !== numB) {
          return numB - numA;
        }
        return yearB.localeCompare(yearA);
      })
      .map(([year, items]) => ({
        year,
        items: items.sort((a, b) => a.sortRank - b.sortRank),
      }));
  }, [locale, projects, timelineItems]);

  const previewEnabled = canHover && !reducedMotion;
  const mobileHint =
    locale === "id"
      ? "Ketuk item untuk preview · Ketuk lagi atau panah untuk membuka."
      : "Tap an entry to preview · Tap again or use the arrow to open.";

  function handleEntryEnter(
    entry: UnifiedEntry,
    event: ReactPointerEvent<HTMLElement>,
  ) {
    if (!previewEnabled || event.pointerType !== "mouse") return;
    const { x, y } = getPreviewCoords(event.clientX, event.clientY);
    rawX.set(x);
    rawY.set(y);
    if (!hoveredEntry) {
      springX.jump(x);
      springY.jump(y);
    }
    setHovered(entry);
  }

  function handleEntryMove(event: ReactPointerEvent<HTMLElement>) {
    if (!previewEnabled || event.pointerType !== "mouse") return;
    const { x, y } = getPreviewCoords(event.clientX, event.clientY);
    rawX.set(x);
    rawY.set(y);
  }

  function handleEntryLeave() {
    setHovered(null);
  }

  return (
    <section className="section about" id="about">
      <div className="container">
        <div className="about__intro">
          <Reveal>
            <SectionHeading
              eyebrow={formatSectionEyebrow(sectionNumber, t.about.eyebrow)}
              title={t.about.title}
            />
            <p className="about__text">{aboutText}</p>
            <a className="button button--secondary" href="#contact">
              {t.about.moreAboutMe} <ArrowUpRight size={18} />
            </a>
          </Reveal>
          <Reveal className="about__meta-card" delay={0.08}>
            <div className="about__location">
              <MapPin size={18} aria-hidden="true" />
              <div>
                <span>{t.about.currentBase}</span>
                <strong>{locationLabel}</strong>
              </div>
            </div>
            <div className="about__status-chips">
              {statuses.map((status) => (
                <span key={status} className="about__status-chip">
                  <i className={isAvailabilityStatus(status) ? "available" : ""} aria-hidden="true" />
                  {status}
                </span>
              ))}
            </div>
          </Reveal>
        </div>

        {yearGroups.length > 0 && (
          <Reveal className="timeline" delay={0.12}>
            <div className="timeline__head">
              <h3>{t.about.timelineTitle}</h3>
              <p className="timeline__hint timeline__hint--desktop">{t.about.timelineHint}</p>
              <p className="timeline__hint timeline__hint--mobile">{mobileHint}</p>
            </div>

            <div
              ref={groupsRef}
              className="timeline__groups"
              onPointerLeave={handleEntryLeave}
            >
              {yearGroups.map((group) => (
                <div key={group.year} className="timeline__year-row">
                  <div className="timeline__year">{group.year}</div>
                  <ul className="timeline__list">
                    {group.items.map((entry) => (
                      <TimelineEntryRow
                        key={entry.key}
                        entry={entry}
                        kindLabel={getTimelineKindLabel(entry.kind, locale)}
                        locale={locale}
                        canHover={canHover}
                        isSelected={selectedKey === entry.key}
                        reducedMotion={reducedMotion}
                        onSelect={() => setActiveTouchKey(entry.key)}
                        onClose={() => setActiveTouchKey(null)}
                        onPointerEnter={(e) => handleEntryEnter(entry, e)}
                        onPointerMove={handleEntryMove}
                        onPointerLeave={handleEntryLeave}
                      />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>
        )}
      </div>

      {previewEnabled && (
        <AnimatePresence>
          {hoveredEntry && (
            <motion.div
              key="timeline-cursor-preview"
              className="timeline-preview"
              style={{ x: springX, y: springY }}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.14, ease: "easeOut" }}
              aria-hidden="true"
            >
              <TimelinePreviewContent entry={hoveredEntry} locale={locale} />
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </section>
  );
}
