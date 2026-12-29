"use client";

import { useEffect, useMemo, useState, type PointerEvent as ReactPointerEvent } from "react";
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
} from "lucide-react";
import {
  getProjectContextLabel,
  getTimelineKindLabel,
  hasPartnerContext,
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

export function AboutSection({
  profile,
  projects = [],
  timelineItems = [],
  sectionNumber,
}: AboutSectionProps) {
  const { locale, t } = usePreferences();
  const reducedMotion = useReducedMotion();
  const [canHover, setCanHover] = useState(false);
  const [hovered, setHovered] = useState<UnifiedEntry | null>(null);

  const rawX = useMotionValue(-9999);
  const rawY = useMotionValue(-9999);
  const springX = useSpring(rawX, { stiffness: 420, damping: 34, mass: 0.4 });
  const springY = useSpring(rawY, { stiffness: 420, damping: 34, mass: 0.4 });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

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

  function handleEntryEnter(
    entry: UnifiedEntry,
    event: ReactPointerEvent<HTMLElement>,
  ) {
    if (!previewEnabled) return;
    const { x, y } = getPreviewCoords(event.clientX, event.clientY);
    rawX.set(x);
    rawY.set(y);
    if (!hovered) {
      springX.jump(x);
      springY.jump(y);
    }
    setHovered(entry);
  }

  function handleEntryMove(event: ReactPointerEvent<HTMLElement>) {
    if (!previewEnabled) return;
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
              <p className="timeline__hint">{t.about.timelineHint}</p>
            </div>

            <div className="timeline__groups" onPointerLeave={handleEntryLeave}>
              {yearGroups.map((group) => (
                <div key={group.year} className="timeline__year-row">
                  <div className="timeline__year">{group.year}</div>
                  <ul className="timeline__list">
                    {group.items.map((entry) => {
                      const content = (
                        <>
                          <div className="timeline__entry-main">
                            <span className={`timeline__kind timeline__kind--${entry.kind}`}>
                              {kindIcon(entry.kind)}
                              <span>{getTimelineKindLabel(entry.kind, locale)}</span>
                            </span>
                            <div className="timeline__entry-text">
                              <strong>{entry.title}</strong>
                              {entry.subtitle && (
                                <span className="timeline__entry-sub"> · {entry.subtitle}</span>
                              )}
                            </div>
                          </div>
                          <div className="timeline__entry-right">
                            {entry.contextLabel && (
                              <span className="project-context-pill">{entry.contextLabel}</span>
                            )}
                            {entry.href && (
                              <ArrowUpRight
                                size={15}
                                className="timeline__arrow"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        </>
                      );

                      const commonProps = {
                        className: `timeline__row${entry.href ? " is-link" : ""}`,
                        onPointerEnter: (e: ReactPointerEvent<HTMLElement>) =>
                          handleEntryEnter(entry, e),
                        onPointerMove: handleEntryMove,
                        onPointerLeave: handleEntryLeave,
                      };

                      return (
                        <li key={entry.key}>
                          {entry.href ? (
                            entry.isExternal ? (
                              <a
                                {...commonProps}
                                href={entry.href}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {content}
                              </a>
                            ) : (
                              <Link {...commonProps} href={entry.href}>
                                {content}
                              </Link>
                            )
                          ) : (
                            <div {...commonProps}>{content}</div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>
        )}
      </div>

      {previewEnabled && (
        <AnimatePresence>
          {hovered && (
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
              {hovered.previewImageUrl ? (
                <div className="timeline-preview__media">
                  {(() => {
                    const previewImg = getCoverPreviewImageUrl(
                      hovered.previewImageUrl,
                      hovered.posterOffsetSeconds,
                    );
                    return previewImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={previewImg} alt="" />
                    ) : (
                      <ProjectCoverMedia
                        src={hovered.previewImageUrl}
                        alt=""
                        posterOffsetSeconds={hovered.posterOffsetSeconds}
                      />
                    );
                  })()}
                  <div className="timeline-preview__caption">
                    <span className="timeline-preview__eyebrow">
                      {getTimelineKindLabel(hovered.kind, locale)} · {hovered.year}
                    </span>
                    <strong>{hovered.title}</strong>
                    {hovered.subtitle && <small>{hovered.subtitle}</small>}
                  </div>
                </div>
              ) : hovered.kind === "project" && hovered.visual ? (
                <div className="timeline-preview__media">
                  <ProjectPlaceholderCover
                    title={hovered.title}
                    category={hovered.subtitle || hovered.visual}
                    year={hovered.year}
                    variant="compact"
                  />
                  <div className="timeline-preview__caption">
                    <span className="timeline-preview__eyebrow">
                      {getTimelineKindLabel(hovered.kind, locale)} · {hovered.year}
                      {hovered.contextLabel ? ` · ${hovered.contextLabel}` : ""}
                    </span>
                    <strong>{hovered.title}</strong>
                    {hovered.subtitle && <small>{hovered.subtitle}</small>}
                  </div>
                </div>
              ) : (
                <div className="timeline-preview__card">
                  <div className="timeline-preview__top">
                    <span className={`timeline__kind timeline__kind--${hovered.kind}`}>
                      {kindIcon(hovered.kind)}
                      <span>{getTimelineKindLabel(hovered.kind, locale)}</span>
                    </span>
                    <span className="timeline-preview__year">{hovered.year}</span>
                  </div>
                  <strong>{hovered.title}</strong>
                  {hovered.subtitle && <small>{hovered.subtitle}</small>}
                  {hovered.description && <p>{hovered.description}</p>}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </section>
  );
}
