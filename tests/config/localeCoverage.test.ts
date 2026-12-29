import { describe, expect, it } from "vitest";
import ko from "@/i18n/locales/ko.json";
import ru from "@/i18n/locales/ru.json";
import tr from "@/i18n/locales/tr.json";
import de from "@/i18n/locales/de.json";
import en from "@/i18n/locales/en.json";
import ja from "@/i18n/locales/ja.json";
import vi from "@/i18n/locales/vi.json";
import zhTW from "@/i18n/locales/zh-TW.json";
import zh from "@/i18n/locales/zh.json";

type TranslationTree = Record<string, unknown>;

function flattenStrings(
  value: unknown,
  path: string[] = [],
  result = new Map<string, string>(),
): Map<string, string> {
  if (typeof value === "string") {
    result.set(path.join("."), value);
  } else if (typeof value === "object" && value !== null) {
    for (const [key, child] of Object.entries(value)) {
      flattenStrings(child, [...path, key], result);
    }
  }
  return result;
}

function interpolationVariables(value: string): string[] {
  return Array.from(
    value.matchAll(/\{\{\s*([^}]+?)\s*\}\}/g),
    ([, name]) => name,
  ).sort();
}

const reference = flattenStrings(en);
const piKeysOutsideNamespace = new Set([
  "apps.pi",
  "deeplink.api",
  "sessionManager.piDiscoveryUnavailable",
  "sessionManager.piRelativeSessionDir",
  "settings.browsePlaceholderPi",
  "settings.piConfigDir",
  "settings.piConfigDirDescription",
]);
const piReference = new Map(
  [...reference].filter(
    ([key]) => key.startsWith("pi.") || piKeysOutsideNamespace.has(key),
  ),
);
const piProductReferences = new Map(
  [...reference].filter(([, value]) => /\bPi\b/.test(value)),
);
const locales = [
  ["zh", zh],
  ["ja", ja],
  ["zh-TW", zhTW],
  ["vi", vi],
  ["de", de],
  ["ko", ko],
  ["ru", ru],
] as const;

describe("locale coverage", () => {
  it("covers every English key in vi", () => {
    const translations = flattenStrings(vi as TranslationTree);
    const missing = [...reference.keys()].filter(
      (key) => !translations.has(key),
    );

    expect(missing).toEqual([]);
  });

  it.each(locales)("covers every Pi translation key in %s", (_name, tree) => {
    const translations = flattenStrings(tree as TranslationTree);
    const missing = [...piReference.keys()].filter(
      (key) => !translations.has(key),
    );

    expect(missing).toEqual([]);
  });

  it.each(locales)(
    "preserves every Pi interpolation variable in %s",
    (_name, tree) => {
      const translations = flattenStrings(tree as TranslationTree);
      const mismatched = [...piReference].flatMap(([key, expected]) => {
        const actual = translations.get(key);
        return actual !== undefined &&
          interpolationVariables(actual).join("\0") !==
            interpolationVariables(expected).join("\0")
          ? [key]
          : [];
      });

      expect(mismatched).toEqual([]);
    },
  );

  it.each(locales)(
    "preserves explicit Pi product mentions in %s",
    (_name, tree) => {
      const translations = flattenStrings(tree as TranslationTree);
      const missingMentions = [...piProductReferences.keys()].filter((key) => {
        const actual = translations.get(key);
        return actual === undefined || !/\bPi\b/.test(actual);
      });

      expect(missingMentions).toEqual([]);
    },
  );
});

// Key coverage and interpolation for every locale live in localeParity.test.ts;
// these blocks pin literals that must survive translation verbatim.
describe("Turkish locale", () => {
  it("preserves protocol fields, configuration literals, and commands", () => {
    const translations = flattenStrings(tr);
    const exactLiterals = [
      "opencode.extraOptionKeyPlaceholder",
      "opencode.modelExtraFieldKeyPlaceholder",
      "opencode.modelOptionKeyPlaceholder",
      "opencode.modelOptionValuePlaceholder",
      "opencode.providerKeyPlaceholder",
      "grokBuild.rawConfig",
      "codexConfig.configToml",
      "providerPreset.plan.aksk",
    ];

    for (const key of exactLiterals) {
      expect(translations.get(key), key).toBe(reference.get(key));
    }

    expect(translations.get("usageScript.fieldRemaining")).toContain(
      "• remaining:",
    );
    expect(translations.get("usageScript.fieldUnit")).toContain("• unit:");
    expect(translations.get("usageScript.fieldTotal")).toContain("• total:");
    expect(translations.get("usageScript.fieldUsed")).toContain("• used:");
    expect(translations.get("usageScript.fieldExtra")).toContain("• extra:");
    expect(translations.get("settings.s3Sync.presets.r2Hint")).toContain(
      "'auto'",
    );
    expect(translations.get("settings.s3Sync.presets.cosHint")).toContain(
      "ap-beijing",
    );
    expect(translations.get("hermes.webui.launchConfirmMessage")).toContain(
      "pip install hermes-agent[web]",
    );
    expect(
      translations.get("settings.manualUninstallBunLauncherHint"),
    ).toContain("OpenClaw Bun launcher");
    expect(translations.get("prompts.contentPlaceholderHermes")).toMatch(
      /^# SOUL\.md\n/,
    );
  });
});

describe("Korean locale", () => {
  it("preserves protocol fields, configuration literals, and commands", () => {
    const translations = flattenStrings(ko);
    const exactLiterals = [
      "codexConfig.authJsonPlaceholder",
      "hermes.form.modelIdPlaceholder",
      "openclaw.modelIdPlaceholder",
      "opencode.headerNamePlaceholder",
      "skills.repo.branchPlaceholder",
      "opencode.extraOptionKeyPlaceholder",
      "opencode.modelExtraFieldKeyPlaceholder",
      "opencode.modelOptionKeyPlaceholder",
      "opencode.modelOptionValuePlaceholder",
      "opencode.providerKeyPlaceholder",
      "grokBuild.rawConfig",
      "codexConfig.configToml",
      "providerPreset.plan.aksk",
    ];

    for (const key of exactLiterals) {
      expect(translations.get(key), key).toBe(reference.get(key));
    }

    expect(translations.get("usageScript.fieldRemaining")).toContain(
      "• remaining:",
    );
    expect(translations.get("usageScript.fieldUnit")).toContain("• unit:");
    expect(translations.get("usageScript.fieldTotal")).toContain("• total:");
    expect(translations.get("usageScript.fieldUsed")).toContain("• used:");
    expect(translations.get("usageScript.fieldExtra")).toContain("• extra:");
    expect(translations.get("settings.s3Sync.presets.r2Hint")).toContain(
      "'auto'",
    );
    expect(translations.get("settings.s3Sync.presets.cosHint")).toContain(
      "ap-beijing",
    );
    expect(translations.get("hermes.webui.launchConfirmMessage")).toContain(
      "pip install hermes-agent[web]",
    );
    expect(
      translations.get("settings.manualUninstallBunLauncherHint"),
    ).toContain("OpenClaw Bun launcher");
    expect(translations.get("prompts.contentPlaceholderHermes")).toMatch(
      /^# SOUL\.md\n/,
    );
  });
});

describe("Russian locale", () => {
  const translations = flattenStrings(ru);

  it("preserves protocol fields, configuration literals, and commands", () => {
    const exactLiterals = [
      "opencode.extraOptionKeyPlaceholder",
      "opencode.modelExtraFieldKeyPlaceholder",
      "opencode.modelOptionKeyPlaceholder",
      "opencode.modelOptionValuePlaceholder",
      "opencode.providerKeyPlaceholder",
      "grokBuild.rawConfig",
      "codexConfig.configToml",
      "providerPreset.plan.aksk",
    ];
    for (const key of exactLiterals.filter((key) => translations.has(key))) {
      expect(translations.get(key), key).toBe(reference.get(key));
    }

    const embeddedLiterals: [string, string][] = [
      ["usageScript.fieldRemaining", "• remaining:"],
      ["usageScript.fieldUnit", "• unit:"],
      ["usageScript.fieldTotal", "• total:"],
      ["usageScript.fieldUsed", "• used:"],
      ["usageScript.fieldExtra", "• extra:"],
      ["settings.s3Sync.presets.r2Hint", "'auto'"],
      ["settings.s3Sync.presets.cosHint", "ap-beijing"],
      ["hermes.webui.launchConfirmMessage", "pip install hermes-agent[web]"],
      ["settings.manualUninstallBunLauncherHint", "OpenClaw Bun launcher"],
    ];
    for (const [key, literal] of embeddedLiterals.filter(([key]) =>
      translations.has(key),
    )) {
      expect(translations.get(key), key).toContain(literal);
    }
  });
});
