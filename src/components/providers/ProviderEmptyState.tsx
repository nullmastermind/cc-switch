import { Download, Plus, Server } from "lucide-react";
import { useTranslation } from "react-i18next";
import { HelpTip } from "@/components/ui/help-tip";
import { Button } from "@/components/ui/button";
import type { AppId } from "@/lib/api/types";
import { appHas } from "@/config/appSpecs";

interface ProviderEmptyStateProps {
  appId: AppId;
  onCreate?: () => void;
  onImport?: () => void;
}

/**
 * 供应商页空状态（v7 PANELS_BRIEF 空状态规则）：列表区居中，标题 15/600 +
 * 操作按钮。辅助说明收进帮助卡；页头已有实心的「添加供应商」，这里一律描边。
 */
export function ProviderEmptyState({
  appId,
  onCreate,
  onImport,
}: ProviderEmptyStateProps) {
  const { t } = useTranslation();
  // Pi / MiniMax Code / Oh My Pi 的"当前供应商"可以是原生应用自管的内置账号（不在可管理的
  // live 节点里），没有可导入的内容，列表也不提供导入按钮，因此不能沿用
  // "请点击导入当前配置"的通用文案。
  const emptyCopyNs =
    appId === "pi" ||
    appId === "mcode" ||
    appId === "dsh" ||
    appId === "kimi" ||
    appId === "qoder" ||
    appId === "omp" ||
    appId === "stepcode" ||
    appId === "workbuddy" ||
    appId === "codebuddy"
      ? appId
      : null;
  // 「切换只替换关键字段」只对切换式应用成立（能力表的 editorView）
  const showKeyFieldsHint = appHas(appId, "editorView");

  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div
        data-tour="provider-empty"
        className="flex max-w-lg flex-col items-center gap-1.5 rounded-panel px-6 py-4"
      >
        <div className="mb-1.5 flex h-10 w-10 items-center justify-center rounded-panel border border-border bg-subtle text-fg-2">
          <Server className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
        </div>
        <h2 className="text-strong font-medium text-fg-1">
          {emptyCopyNs
            ? t(`${emptyCopyNs}.empty.title`)
            : t("provider.noProviders")}
        </h2>
        {emptyCopyNs && (
          <p className="max-w-lg text-body text-fg-2">
            {t(`${emptyCopyNs}.empty.description`)}
          </p>
        )}
        {showKeyFieldsHint && (
          <p className="max-w-lg text-body text-fg-2">
            {t("provider.noProvidersDescriptionKeyFields")}
          </p>
        )}
        {(onImport || onCreate) && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {onImport && (
              <Button variant="neutral" onClick={onImport}>
                <Download className="h-4 w-4" />
                {appId === "claude-desktop"
                  ? t("provider.importFromClaude")
                  : t("provider.importCurrent")}
              </Button>
            )}
            {onCreate && (
              <Button variant="neutral" onClick={onCreate}>
                <Plus className="h-4 w-4" />
                {t("provider.addProvider")}
              </Button>
            )}
            {!emptyCopyNs && onImport && (
              <HelpTip title={t("provider.noProviders")}>
                {t("provider.noProvidersDescription")}
              </HelpTip>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
