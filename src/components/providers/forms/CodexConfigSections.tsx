import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import JsonEditor from "@/components/JsonEditor";
import type { ProviderEditorInactiveField } from "@/lib/api/providers";
import { InactiveFieldsPanel } from "./InactiveFieldsPanel";
import {
  extractCodexTopLevelInt,
  isCodexRemoteCompactionEnabled,
  removeCodexTopLevelField,
  setCodexRemoteCompaction,
  setCodexTopLevelInt,
} from "@/utils/codexConfigUtils";

interface CodexAuthSectionProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  isProxyTakeover?: boolean;
}

/**
 * CodexAuthSection - Auth JSON editor section
 */
export const CodexAuthSection: React.FC<CodexAuthSectionProps> = ({
  value,
  onChange,
  onBlur,
  error,
  isProxyTakeover = false,
}) => {
  const { t } = useTranslation();
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    setIsDarkMode(document.documentElement.classList.contains("dark"));

    const observer = new MutationObserver(() => {
      setIsDarkMode(document.documentElement.classList.contains("dark"));
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const handleChange = (newValue: string) => {
    onChange(newValue);
    if (onBlur) {
      onBlur();
    }
  };

  return (
    <div className="space-y-1.5">
      <label
        htmlFor="codexAuth"
        className="block text-body font-medium text-foreground"
      >
        {t("codexConfig.authJson")}
      </label>

      <JsonEditor
        id="codexAuth"
        value={value}
        onChange={handleChange}
        placeholder={t("codexConfig.authJsonPlaceholder")}
        darkMode={isDarkMode}
        rows={3}
        showValidation={true}
        language="json"
      />

      {error && (
        <p className="text-caption text-red-500 dark:text-red-400">{error}</p>
      )}

      {!error && (
        <p className="text-caption text-muted-foreground">
          {t(
            isProxyTakeover
              ? "codexConfig.authJsonStorageHint"
              : "codexConfig.authJsonHint",
          )}
        </p>
      )}
    </div>
  );
};

const CONTEXT_WINDOWS = [
  { size: 1_000_000, limit: 900_000, label: "codexConfig.contextWindow1M" },
  { size: 500_000, limit: 450_000, label: "codexConfig.contextWindow500K" },
] as const;

interface CodexConfigSectionProps {
  value: string;
  onChange: (value: string) => void;
  providerName?: string;
  showRemoteCompaction?: boolean;
  configError?: string;
  isProxyTakeover?: boolean;
  /** 行里保存着、但不随切换生效的全局设置（值是可以照抄的 TOML）。 */
  inactiveFields?: ProviderEditorInactiveField[];
}

/**
 * CodexConfigSection - Config TOML editor section
 */
export const CodexConfigSection: React.FC<CodexConfigSectionProps> = ({
  value,
  onChange,
  providerName,
  showRemoteCompaction = true,
  configError,
  isProxyTakeover = false,
  inactiveFields = [],
}) => {
  const { t } = useTranslation();
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    setIsDarkMode(document.documentElement.classList.contains("dark"));

    const observer = new MutationObserver(() => {
      setIsDarkMode(document.documentElement.classList.contains("dark"));
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  // Mirror value prop to local state (same pattern as CommonConfigEditor)
  const [localValue, setLocalValue] = useState(value);
  const localValueRef = useRef(value);
  useEffect(() => {
    setLocalValue(value);
    localValueRef.current = value;
  }, [value]);

  const handleLocalChange = useCallback(
    (newValue: string) => {
      if (newValue === localValueRef.current) return;
      localValueRef.current = newValue;
      setLocalValue(newValue);
      onChange(newValue);
    },
    [onChange],
  );

  const remoteCompactionEnabled = useMemo(
    () => isCodexRemoteCompactionEnabled(localValue),
    [localValue],
  );

  const handleRemoteCompactionToggle = useCallback(
    (checked: boolean) => {
      handleLocalChange(
        setCodexRemoteCompaction(
          localValueRef.current || "",
          checked,
          providerName,
        ),
      );
    },
    [handleLocalChange, providerName],
  );

  // Parse toggle states from TOML text
  const { activeWindow, compactLimit } = useMemo(() => {
    const contextWindow = extractCodexTopLevelInt(
      localValue,
      "model_context_window",
    );
    const compactLimit = extractCodexTopLevelInt(
      localValue,
      "model_auto_compact_token_limit",
    );
    return {
      activeWindow: CONTEXT_WINDOWS.find(({ size }) => size === contextWindow),
      compactLimit,
    };
  }, [localValue]);

  // Debounce timer for compact limit input
  const compactTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const handleContextWindowToggle = useCallback(
    (preset: (typeof CONTEXT_WINDOWS)[number], checked: boolean) => {
      clearTimeout(compactTimerRef.current);
      let toml = localValueRef.current || "";
      if (checked) {
        toml = setCodexTopLevelInt(toml, "model_context_window", preset.size);
        // Switch defaults with the window, but keep a custom limit that fits.
        if (
          compactLimit === undefined ||
          compactLimit === activeWindow?.limit ||
          compactLimit >= preset.size
        ) {
          toml = setCodexTopLevelInt(
            toml,
            "model_auto_compact_token_limit",
            preset.limit,
          );
        }
      } else {
        toml = removeCodexTopLevelField(toml, "model_context_window");
        toml = removeCodexTopLevelField(toml, "model_auto_compact_token_limit");
      }
      handleLocalChange(toml);
    },
    [activeWindow, compactLimit, handleLocalChange],
  );

  const handleCompactLimitChange = useCallback(
    (inputValue: string) => {
      clearTimeout(compactTimerRef.current);
      compactTimerRef.current = setTimeout(() => {
        const num = parseInt(inputValue, 10);
        if (!Number.isNaN(num) && num > 0) {
          handleLocalChange(
            setCodexTopLevelInt(
              localValueRef.current || "",
              "model_auto_compact_token_limit",
              num,
            ),
          );
        }
      }, 500);
    },
    [handleLocalChange],
  );

  // Cleanup debounce timer
  useEffect(() => {
    return () => clearTimeout(compactTimerRef.current);
  }, []);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="codexConfig"
          className="block text-body font-medium text-foreground"
        >
          {t("codexConfig.configToml")}
        </label>

        <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
          {showRemoteCompaction && (
            <label
              className="inline-flex cursor-pointer items-center gap-2 text-body text-muted-foreground"
              title={t("codexConfig.remoteCompactionHint")}
            >
              <input
                type="checkbox"
                checked={remoteCompactionEnabled}
                onChange={(e) => handleRemoteCompactionToggle(e.target.checked)}
                className="w-4 h-4 text-blue-500 bg-white dark:bg-gray-800 border-border-default rounded focus:ring-blue-500 dark:focus:ring-blue-400 focus:ring-2"
              />
              {t("codexConfig.enableRemoteCompaction")}
            </label>
          )}
        </div>
      </div>

      <p className="text-caption text-muted-foreground">
        {t("codexConfig.keyFieldsHint", {
          defaultValue:
            "地址、Key、模型、推理档位、上下文窗口和兼容开关随供应商切换；其余是 Codex 全局设置，保存后对所有供应商生效。",
        })}
      </p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {CONTEXT_WINDOWS.map((preset) => (
          <label
            key={preset.size}
            className="inline-flex items-center gap-2 text-body text-muted-foreground cursor-pointer"
          >
            <input
              type="checkbox"
              checked={activeWindow === preset}
              onChange={(e) =>
                handleContextWindowToggle(preset, e.target.checked)
              }
              className="ui-checkbox"
            />
            <span>{t(preset.label)}</span>
          </label>
        ))}
        <label className="inline-flex items-center gap-2 text-body text-muted-foreground">
          <span>{t("codexConfig.autoCompactLimit")}:</span>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            key={`${activeWindow?.size}-${compactLimit}`}
            defaultValue={
              compactLimit ?? activeWindow?.limit ?? CONTEXT_WINDOWS[0].limit
            }
            disabled={!activeWindow}
            onChange={(e) => handleCompactLimitChange(e.target.value)}
            className="w-28 h-8 px-2.5 text-body rounded-control border border-border bg-background text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </label>
      </div>

      <JsonEditor
        id="codexConfig"
        value={localValue}
        onChange={handleLocalChange}
        placeholder=""
        darkMode={isDarkMode}
        rows={3}
        showValidation={false}
        language="javascript"
      />

      <InactiveFieldsPanel
        fields={inactiveFields}
        hint={t("codexConfig.inactiveFieldsHint", {
          defaultValue:
            "这些是旧版存进卡里的设置，现在切换不会写出去。点一下复制 TOML，需要时粘贴到上方。",
        })}
        action={{
          kind: "copy",
          copiedText: t("codexConfig.inactiveFieldCopied", {
            defaultValue: "已复制",
          }),
        }}
      />

      {configError && (
        <p className="text-caption text-red-500 dark:text-red-400">
          {configError}
        </p>
      )}

      {!configError && (
        <p className="text-caption text-muted-foreground">
          {t(
            isProxyTakeover
              ? "codexConfig.configTomlStorageHint"
              : "codexConfig.configTomlHint",
          )}
        </p>
      )}
    </div>
  );
};
