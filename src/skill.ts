import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Skills-over-MCP: the skill text is served as a plain MCP resource + prompt so any
 * client can fetch it, not only Claude Code. (MCP has no standard "skills" primitive as
 * of SDK 1.30; resources/prompts are the portable carrier. Any future skills extension
 * should be additive, not a replacement.)
 */
export const SKILL_URI = "skill://clickr/SKILL.md";
export const SKILL_PROMPT = "clickr-skill";

const here = dirname(fileURLToPath(import.meta.url));

/** Read SKILL.md from the packaged skills dir (single source; shipped via package.json "files"). */
export function readSkill(): string {
  const p = join(here, "..", "skills", "Clickr", "SKILL.md");
  if (!existsSync(p)) throw new Error(`SKILL.md not found at ${p}`);
  return readFileSync(p, "utf8");
}

export const INSTRUCTIONS_SKILL_CAP = 2000;

/** Skill text cut to `cap` chars; a pointer to the prompt replaces the cut part. */
export function capSkillForInstructions(text: string, cap = INSTRUCTIONS_SKILL_CAP): string {
  const t = text.trim();
  if (t.length <= cap) return t;
  const pointer = `\n[...truncated; full text: MCP prompt "${SKILL_PROMPT}" (prompts/get)]`;
  return t.slice(0, Math.max(0, cap - pointer.length)).trimEnd() + pointer;
}

/** base instructions + capped skill text (fallback for clients without prompt/resource support). */
export function withSkillInstructions(base: string, cap = INSTRUCTIONS_SKILL_CAP): string {
  let skill = "";
  try { skill = capSkillForInstructions(readSkill().replace(/^---[\s\S]*?\n---\n/, ""), cap); } catch { /* skill missing: base only */ }
  return skill ? `${base.trimEnd()}\n\n## Skill: ${SKILL_PROMPT}\n${skill}\n` : base;
}
