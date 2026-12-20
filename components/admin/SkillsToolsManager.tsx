"use client";

import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import type { ToolGroup } from "../../lib/portfolio-repository";
import type { Skill } from "../../types/portfolio";

type SkillsToolsManagerProps = {
  initialSkills: Skill[];
  initialToolGroups: ToolGroup[];
  source: "d1" | "fallback";
};

export function SkillsToolsManager({
  initialSkills,
  initialToolGroups,
  source,
}: SkillsToolsManagerProps) {
  const [skills, setSkills] = useState(
    initialSkills.map((item) => ({
      ...item,
      technologiesText: item.technologies.join(", "),
    })),
  );
  const [toolGroups, setToolGroups] = useState(
    initialToolGroups.map((group) => ({
      ...group,
      itemsText: group.items.join(", "),
    })),
  );
  const [savingSkills, setSavingSkills] = useState(false);
  const [savingTools, setSavingTools] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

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
            title: item.title,
            description: item.description,
            technologies: item.technologiesText,
            accent: item.accent,
          })),
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setFeedback({ type: "error", text: data.error ?? "Gagal menyimpan skills." });
        return;
      }
      setFeedback({ type: "ok", text: "Daftar skills tersimpan." });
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
            label: group.label,
            items: group.itemsText,
          })),
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setFeedback({ type: "error", text: data.error ?? "Gagal menyimpan tools." });
        return;
      }
      setFeedback({ type: "ok", text: "Daftar tool groups tersimpan." });
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menyimpan tools." });
    } finally {
      setSavingTools(false);
    }
  }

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
        <div className={`admin-alert ${feedback.type === "error" ? "admin-alert--error" : "admin-alert--ok"}`} role="status">
          {feedback.text}
        </div>
      )}

      <section className="admin-panel">
        <div className="admin-panel__header">
          <h2>Skills</h2>
          <div className="admin-shell__actions">
            <button
              type="button"
              className="button button--secondary"
              onClick={() =>
                setSkills((current) => [
                  ...current,
                  {
                    number: String(current.length + 1).padStart(2, "0"),
                    title: "",
                    description: "",
                    technologies: [],
                    technologiesText: "",
                    accent: "frontend",
                  },
                ])
              }
            >
              <Plus size={15} aria-hidden="true" /> Tambah Skill
            </button>
            <button type="button" className="button button--primary" onClick={() => void saveSkills()} disabled={savingSkills}>
              <Save size={15} aria-hidden="true" /> {savingSkills ? "Menyimpan..." : "Simpan Skills"}
            </button>
          </div>
        </div>

        <div className="admin-list">
          {skills.map((skill, index) => (
            <div key={`${skill.number}-${index}`} className="admin-subcard">
              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Nomor</span>
                  <input
                    className="admin-input"
                    value={skill.number}
                    onChange={(e) =>
                      setSkills((current) =>
                        current.map((item, i) => (i === index ? { ...item, number: e.target.value } : item)),
                      )
                    }
                  />
                </label>
                <label className="admin-field">
                  <span>Judul</span>
                  <input
                    className="admin-input"
                    value={skill.title}
                    onChange={(e) =>
                      setSkills((current) =>
                        current.map((item, i) => (i === index ? { ...item, title: e.target.value } : item)),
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
                  <span>Teknologi (koma)</span>
                  <input
                    className="admin-input"
                    value={skill.technologiesText}
                    onChange={(e) =>
                      setSkills((current) =>
                        current.map((item, i) =>
                          i === index ? { ...item, technologiesText: e.target.value } : item,
                        ),
                      )
                    }
                  />
                </label>
                <label className="admin-field admin-field--full">
                  <span>Deskripsi</span>
                  <input
                    className="admin-input"
                    value={skill.description}
                    onChange={(e) =>
                      setSkills((current) =>
                        current.map((item, i) =>
                          i === index ? { ...item, description: e.target.value } : item,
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
          ))}
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__header">
          <h2>Tool Groups</h2>
          <div className="admin-shell__actions">
            <button
              type="button"
              className="button button--secondary"
              onClick={() =>
                setToolGroups((current) => [
                  ...current,
                  { label: "", items: [], itemsText: "" },
                ])
              }
            >
              <Plus size={15} aria-hidden="true" /> Tambah Group
            </button>
            <button type="button" className="button button--primary" onClick={() => void saveTools()} disabled={savingTools}>
              <Save size={15} aria-hidden="true" /> {savingTools ? "Menyimpan..." : "Simpan Tools"}
            </button>
          </div>
        </div>

        <div className="admin-list">
          {toolGroups.map((group, index) => (
            <div key={`${group.label}-${index}`} className="admin-subcard">
              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Nama Group</span>
                  <input
                    className="admin-input"
                    value={group.label}
                    onChange={(e) =>
                      setToolGroups((current) =>
                        current.map((item, i) => (i === index ? { ...item, label: e.target.value } : item)),
                      )
                    }
                  />
                </label>
                <label className="admin-field">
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
          ))}
        </div>
      </section>
    </div>
  );
}
