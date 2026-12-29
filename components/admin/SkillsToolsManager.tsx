"use client";

import { useRef, useState } from "react";
import { AlertTriangle, Plus, Save, Sparkles, Trash2 } from "lucide-react";
import {
  DISCIPLINE_DECK,
  getDisciplineCardConfig,
  type DisciplineCardKey,
} from "../../data/disciplineDeck";
import type { ContentLocale } from "../../lib/i18n-content";
import type { ToolGroup } from "../../lib/portfolio-repository";
import type { Skill } from "../../types/portfolio";
import { hasBrandToolIcon, ToolIcon } from "../ui/ToolIcon";
import { LocaleTabs } from "./LocaleTabs";

const MAX_DISCIPLINE_CARDS = DISCIPLINE_DECK.length;

type SkillsToolsManagerProps = {
  initialSkills: Skill[];
  initialToolGroups: ToolGroup[];
  source: "d1" | "fallback";
};

function strVal(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function isOverride(localizedValue: string, baseValue: string): boolean {
  const a = localizedValue.trim();
  const b = baseValue.trim();
  return Boolean(a && a !== b);
}

function parseToolsText(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toSkillState(item: Skill, key: string) {
  return {
    ...item,
    clientKey: key,
    technologiesText: item.technologies.join(", "),
    enTitle: strVal(item.translations?.en?.title),
    enDescription: strVal(item.translations?.en?.description),
    idTitle: strVal(item.translations?.id?.title),
    idDescription: strVal(item.translations?.id?.description),
  };
}

function toToolGroupState(group: ToolGroup, key: string) {
  return {
    ...group,
    id: group.id,
    targetCard: (group.targetCard ?? "") as DisciplineCardKey | "",
    clientKey: key,
    itemsText: group.items.join(", "),
    enLabel: strVal(group.translations?.en?.label),
    idLabel: strVal(group.translations?.id?.label),
  };
}

export function SkillsToolsManager({
  initialSkills,
  initialToolGroups,
  source,
}: SkillsToolsManagerProps) {
  const nextSkillKeyRef = useRef(initialSkills.length);
  const nextToolKeyRef = useRef(initialToolGroups.length);
  const [skillsLocale, setSkillsLocale] = useState<ContentLocale>("en");
  const [toolsLocale, setToolsLocale] = useState<ContentLocale>("en");
  const [skills, setSkills] = useState(() =>
    initialSkills.map((item, idx) => toSkillState(item, `skill-${idx}`)),
  );
  const [toolGroups, setToolGroups] = useState(() =>
    initialToolGroups.map((group, idx) => toToolGroupState(group, `tool-${idx}`)),
  );
  const [savingSkills, setSavingSkills] = useState(false);
  const [savingTools, setSavingTools] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const isSkillsEn = skillsLocale === "en";
  const isToolsEn = toolsLocale === "en";
  const atSkillLimit = skills.length >= MAX_DISCIPLINE_CARDS;
  const overSkillLimit = skills.length > MAX_DISCIPLINE_CARDS;

  async function saveSkills() {
    setSavingSkills(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/admin/skills", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          skills: skills.map((item, idx) => ({
            number: item.number || String(idx + 1).padStart(2, "0"),
            title: item.enTitle.trim() || item.idTitle.trim() || item.title.trim(),
            description:
              item.enDescription.trim() ||
              item.idDescription.trim() ||
              item.description.trim(),
            technologies: item.technologiesText,
            accent: item.accent,
            translations: {
              en: { title: item.enTitle, description: item.enDescription },
              id: { title: item.idTitle, description: item.idDescription },
            },
          })),
        }),
      });
      const data = (await response.json()) as { skills?: Skill[]; error?: string };
      if (!response.ok) {
        setFeedback({ type: "error", text: data.error ?? "Gagal menyimpan skills." });
        return;
      }
      if (Array.isArray(data.skills)) {
        const synced = data.skills;
        const droppedCount = Math.max(0, skills.length - synced.length);
        nextSkillKeyRef.current = synced.length;
        setSkills(synced.map((item, idx) => toSkillState(item, `skill-synced-${idx}-${nextSkillKeyRef.current}`)));
        setFeedback({
          type: "ok",
          text:
            droppedCount > 0
              ? `Daftar skills tersimpan (${droppedCount} item kosong dibuang otomatis).`
              : "Daftar skills tersimpan.",
        });
      } else {
        setFeedback({ type: "ok", text: "Daftar skills tersimpan." });
      }
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menyimpan skills." });
    } finally {
      setSavingSkills(false);
    }
  }

  async function saveTools() {
    setSavingTools(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/admin/tools", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          toolGroups: toolGroups.map((group) => ({
            ...(typeof group.id === "number" ? { id: group.id } : {}),
            label: group.enLabel.trim() || group.idLabel.trim() || group.label.trim(),
            items: group.itemsText,
            targetCard: group.targetCard,
            translations: {
              en: { label: group.enLabel },
              id: { label: group.idLabel },
            },
          })),
        }),
      });
      const data = (await response.json()) as { toolGroups?: ToolGroup[]; error?: string };
      if (!response.ok) {
        setFeedback({ type: "error", text: data.error ?? "Gagal menyimpan tools." });
        return;
      }
      if (Array.isArray(data.toolGroups)) {
        const synced = data.toolGroups;
        const droppedCount = Math.max(0, toolGroups.length - synced.length);
        nextToolKeyRef.current = synced.length;
        setToolGroups(synced.map((group, idx) => toToolGroupState(group, `tool-synced-${idx}-${nextToolKeyRef.current}`)));
        setFeedback({
          type: "ok",
          text:
            droppedCount > 0
              ? `Daftar tool groups tersimpan (${droppedCount} grup kosong dibuang otomatis).`
              : "Daftar tool groups tersimpan.",
        });
      } else {
        setFeedback({ type: "ok", text: "Daftar tool groups tersimpan." });
      }
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menyimpan tools." });
    } finally {
      setSavingTools(false);
    }
  }

  const enSkillsCount = skills.filter((s) => s.enTitle.trim()).length;
  const idSkillsCount = skills.filter((s) => s.idTitle.trim()).length;
  const enToolsCount = toolGroups.filter((g) => g.enLabel.trim()).length;
  const idToolsCount = toolGroups.filter((g) => g.idLabel.trim()).length;

  return (
    <div className="admin-section">
      <div className="admin-section__top">
        <div>
          <p className="eyebrow">Disciplines & Toolkit</p>
          <h1>Skills & Tools</h1>
          <p className="admin-shell__meta">
            Sumber data: <strong>{source === "d1" ? "Cloudflare D1" : "Fallback lokal"}</strong>
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`admin-alert ${feedback.type === "error" ? "admin-alert--error" : "admin-alert--ok"}`}
          role="status"
        >
          {feedback.text}
        </div>
      )}

      <section className="admin-panel">
        <div className="admin-panel__header">
          <div>
            <h2>Skills</h2>
            <p className="admin-field__hint">
              Tarot Deck di landing page mendukung tepat <strong>{MAX_DISCIPLINE_CARDS} kartu aktif</strong> ({skills.length}/{MAX_DISCIPLINE_CARDS}).
            </p>
          </div>
          <div className="admin-shell__actions">
            <button
              type="button"
              className="button button--secondary"
              disabled={atSkillLimit}
              title={
                atSkillLimit
                  ? `Maksimal ${MAX_DISCIPLINE_CARDS} kartu disiplin aktif sesuai Tarot Deck di landing page.`
                  : "Tambah kartu disiplin baru"
              }
              onClick={() => {
                if (atSkillLimit) return;
                const key = `skill-new-${nextSkillKeyRef.current}`;
                nextSkillKeyRef.current += 1;
                setSkills((current) => [
                  ...current,
                  toSkillState(
                    {
                      number: String(current.length + 1).padStart(2, "0"),
                      title: "",
                      description: "",
                      technologies: [],
                      accent: "frontend",
                    },
                    key,
                  ),
                ]);
              }}
            >
              <Plus size={15} aria-hidden="true" /> Tambah Skill ({skills.length}/{MAX_DISCIPLINE_CARDS})
            </button>
            <button
              type="button"
              className="button button--primary"
              onClick={() => void saveSkills()}
              disabled={savingSkills}
            >
              <Save size={15} aria-hidden="true" /> {savingSkills ? "Menyimpan..." : "Simpan Skills"}
            </button>
          </div>
        </div>

        {overSkillLimit && (
          <div className="admin-alert admin-alert--warning" role="alert">
            <AlertTriangle size={15} aria-hidden="true" />{" "}
            Saat ini terdapat <strong>{skills.length}</strong> skill. Landing page Tarot Deck hanya memiliki{" "}
            <strong>{MAX_DISCIPLINE_CARDS} kartu unik</strong> — kartu ke-5 dan seterusnya akan menduplikasi artwork, archetype, serta orbit kartu yang sudah ada. Hapus kelebihan kartu hingga tersisa {MAX_DISCIPLINE_CARDS}.
          </div>
        )}

        <LocaleTabs
          activeLocale={skillsLocale}
          onChange={setSkillsLocale}
          enStatus={`${enSkillsCount}/${skills.length}`}
          idStatus={`${idSkillsCount}/${skills.length}`}
          note="Tab aktif langsung mengedit judul & deskripsi yang tampil di landing page untuk bahasa tersebut tanpa menimpa bahasa lain."
          label="Bahasa Skills"
        />

        <div className="admin-list">
          {skills.map((skill, index) => {
            const activeTitle = isSkillsEn ? skill.enTitle : skill.idTitle;
            const activeDescription = isSkillsEn ? skill.enDescription : skill.idDescription;
            const tarotMeta = getDisciplineCardConfig(skill, index);
            const isDuplicateSlot = index >= MAX_DISCIPLINE_CARDS;
            return (
              <div key={skill.clientKey} className="admin-subcard">
                <div className="admin-tarot-meta" aria-label="Mapping kartu Tarot baca-saja">
                  <span className="admin-pill">
                    <Sparkles size={12} aria-hidden="true" />
                    Kartu {tarotMeta.number} · {tarotMeta.roman}
                  </span>
                  <span className="admin-pill">
                    {tarotMeta.archetype.en} / {tarotMeta.archetype.id}
                  </span>
                  <span className="admin-pill">suit: {tarotMeta.suit}</span>
                  <span className="admin-pill">orbit: {tarotMeta.key}</span>
                  {isDuplicateSlot && (
                    <span className="admin-pill is-draft">Duplikat slot Tarot</span>
                  )}
                </div>
                <div className="admin-form-grid">
                  <label className="admin-field">
                    <span>Nomor</span>
                    <input
                      className="admin-input"
                      value={skill.number}
                      onChange={(e) =>
                        setSkills((current) =>
                          current.map((item, i) =>
                            i === index ? { ...item, number: e.target.value } : item,
                          ),
                        )
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span className="admin-field__label-row">
                      <span>{isSkillsEn ? "Judul · EN" : "Judul · ID"}</span>
                      {isOverride(activeTitle, skill.title) && (
                        <span className="admin-field__badge">Override</span>
                      )}
                    </span>
                    <input
                      className="admin-input"
                      placeholder={skill.title}
                      value={activeTitle}
                      onChange={(e) =>
                        setSkills((current) =>
                          current.map((item, i) =>
                            i === index
                              ? isSkillsEn
                                ? { ...item, enTitle: e.target.value }
                                : { ...item, idTitle: e.target.value }
                              : item,
                          ),
                        )
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Accent</span>
                    <select
                      className="admin-input"
                      value={skill.accent}
                      onChange={(e) =>
                        setSkills((current) =>
                          current.map((item, i) =>
                            i === index ? { ...item, accent: e.target.value as Skill["accent"] } : item,
                          ),
                        )
                      }
                    >
                      <option value="game">game</option>
                      <option value="design">design</option>
                      <option value="ai">ai</option>
                      <option value="frontend">frontend</option>
                    </select>
                  </label>
                  <label className="admin-field">
                    <span className="admin-field__label-row">
                      <span>Teknologi (Arsip · baca-saja)</span>
                      <span className="admin-field__badge">Tidak tampil</span>
                    </span>
                    <input
                      className="admin-input admin-input--readonly"
                      value={skill.technologiesText}
                      readOnly
                      aria-readonly="true"
                    />
                    <small className="admin-field__hint">
                      Field lama (arsip). Badge tool di orbit kartu Tarot diambil dari <strong>Tool Groups</strong> di bawah.
                    </small>
                  </label>
                  <label className="admin-field admin-field--full">
                    <span className="admin-field__label-row">
                      <span>{isSkillsEn ? "Deskripsi · EN" : "Deskripsi · ID"}</span>
                      {isOverride(activeDescription, skill.description) && (
                        <span className="admin-field__badge">Override</span>
                      )}
                    </span>
                    <input
                      className="admin-input"
                      placeholder={skill.description}
                      value={activeDescription}
                      onChange={(e) =>
                        setSkills((current) =>
                          current.map((item, i) =>
                            i === index
                              ? isSkillsEn
                                ? { ...item, enDescription: e.target.value }
                                : { ...item, idDescription: e.target.value }
                              : item,
                          ),
                        )
                      }
                    />
                  </label>
                </div>
                <button
                  type="button"
                  className="button button--secondary admin-btn-danger"
                  onClick={() => setSkills((current) => current.filter((_, i) => i !== index))}
                >
                  <Trash2 size={14} aria-hidden="true" /> Hapus
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__header">
          <div>
            <h2>Tool Groups</h2>
            <p className="admin-field__hint">
              Atur <strong>Kartu Orbit</strong> eksplisit agar rename nama grup (mis. &ldquo;Design&rdquo; → &ldquo;Desain&rdquo;) tidak memindahkan tool ke kartu Frontend.
            </p>
          </div>
          <div className="admin-shell__actions">
            <button
              type="button"
              className="button button--secondary"
              onClick={() => {
                const key = `tool-new-${nextToolKeyRef.current}`;
                nextToolKeyRef.current += 1;
                setToolGroups((current) => [
                  ...current,
                  toToolGroupState(
                    {
                      label: "",
                      items: [],
                      targetCard: "",
                    },
                    key,
                  ),
                ]);
              }}
            >
              <Plus size={15} aria-hidden="true" /> Tambah Group
            </button>
            <button
              type="button"
              className="button button--primary"
              onClick={() => void saveTools()}
              disabled={savingTools}
            >
              <Save size={15} aria-hidden="true" /> {savingTools ? "Menyimpan..." : "Simpan Tools"}
            </button>
          </div>
        </div>

        <LocaleTabs
          activeLocale={toolsLocale}
          onChange={setToolsLocale}
          enStatus={`${enToolsCount}/${toolGroups.length}`}
          idStatus={`${idToolsCount}/${toolGroups.length}`}
          note="Label grup & terjemahannya bersifat internal/arsip — landing page hanya merender badge tool pada orbit kartu Tarot."
          label="Label Internal Tool Groups (Arsip)"
        />

        <div className="admin-list">
          {toolGroups.map((group, index) => {
            const activeLabel = isToolsEn ? group.enLabel : group.idLabel;
            const parsedItems = parseToolsText(group.itemsText);
            return (
              <div key={group.clientKey} className="admin-subcard">
                <div className="admin-form-grid">
                  <label className="admin-field">
                    <span className="admin-field__label-row">
                      <span>
                        {isToolsEn
                          ? "Nama Group · EN (Internal / Arsip)"
                          : "Nama Group · ID (Internal / Arsip)"}
                      </span>
                      {isOverride(activeLabel, group.label) && (
                        <span className="admin-field__badge">Override</span>
                      )}
                    </span>
                    <input
                      className="admin-input"
                      placeholder={group.label}
                      value={activeLabel}
                      onChange={(e) =>
                        setToolGroups((current) =>
                          current.map((item, i) =>
                            i === index
                              ? isToolsEn
                                ? { ...item, enLabel: e.target.value }
                                : { ...item, idLabel: e.target.value }
                              : item,
                          ),
                        )
                      }
                    />
                    <small className="admin-field__hint">
                      Tidak dirender di landing page. Hanya dipakai saat Kartu Orbit = Auto.
                    </small>
                  </label>
                  <label className="admin-field">
                    <span>Kartu Orbit</span>
                    <select
                      className="admin-input"
                      value={group.targetCard}
                      onChange={(e) =>
                        setToolGroups((current) =>
                          current.map((item, i) =>
                            i === index
                              ? { ...item, targetCard: e.target.value as DisciplineCardKey | "" }
                              : item,
                          ),
                        )
                      }
                    >
                      <option value="">Auto (deteksi nama grup &amp; override Platform)</option>
                      <option value="game">Game (The Witch)</option>
                      <option value="design">Design (The Alchemist)</option>
                      <option value="ai">AI (The Oracle)</option>
                      <option value="frontend">Frontend (The Weaver)</option>
                    </select>
                    <small className="admin-field__hint">
                      {group.targetCard
                        ? `Semua item grup ini diarahkan ke kartu ${group.targetCard.toUpperCase()}.`
                        : "Mode Auto: mendeteksi dari nama grup (default fallback ke Frontend) + override Platform."}
                    </small>
                  </label>
                  <label className="admin-field admin-field--full">
                    <span>Item Tools (pisahkan koma)</span>
                    <input
                      className="admin-input"
                      value={group.itemsText}
                      onChange={(e) =>
                        setToolGroups((current) =>
                          current.map((item, i) =>
                            i === index ? { ...item, itemsText: e.target.value } : item,
                          ),
                        )
                      }
                    />
                    {parsedItems.length > 0 && (
                      <div className="admin-tool-preview" aria-label="Preview ikon tool">
                        {parsedItems.map((toolName, toolIdx) => {
                          const hasBrand = hasBrandToolIcon(toolName);
                          return (
                            <span
                              key={`${toolName}-${toolIdx}`}
                              className={`admin-tool-chip${hasBrand ? "" : " is-generic"}`}
                              title={
                                hasBrand
                                  ? `${toolName}: ikon brand tersedia`
                                  : `${toolName}: memakai ikon generik Terminal`
                              }
                            >
                              <ToolIcon name={toolName} size={13} />
                              <span>{toolName}</span>
                              {!hasBrand && <small>fallback</small>}
                            </span>
                          );
                        })}
                      </div>
                    )}
                    <small className="admin-field__hint">
                      Chip bertanda <strong>fallback</strong> memakai ikon generik <code>&lt;Terminal /&gt;</code> karena belum ada ikon brand bawaan.
                    </small>
                  </label>
                </div>
                <button
                  type="button"
                  className="button button--secondary admin-btn-danger"
                  onClick={() => setToolGroups((current) => current.filter((_, i) => i !== index))}
                >
                  <Trash2 size={14} aria-hidden="true" /> Hapus
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
