import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { ToolInstallation } from "@/lib/api/settings";
import { cn } from "@/lib/utils";

const INSTALL_SOURCE_LABELS: Record<string, string> = {
  official: "Official",
  homebrew: "Homebrew",
  npm: "npm",
  curl: "curl",
  powershell: "PowerShell",
  nix: "Nix",
  nvm: "nvm",
  volta: "Volta",
  fnm: "fnm",
  mise: "mise",
  bun: "Bun",
  pnpm: "pnpm",
  yarn: "Yarn",
  vite: "Vite+",
  scoop: "Scoop",
  winget: "WinGet",
  choco: "Chocolatey",
  macports: "MacPorts",
  msi: "MSI",
  pip: "pip",
  wsl: "WSL",
};

export function getToolInstallSourceLabel(source: string): string | undefined {
  return Object.prototype.hasOwnProperty.call(INSTALL_SOURCE_LABELS, source)
    ? INSTALL_SOURCE_LABELS[source]
    : undefined;
}

/**
 * 单处工具安装的信息行：来源徽章、可选路径与版本。
 * 冲突诊断列表与升级确认对话框共用，升级确认标注实际目标。
 */
export function ToolInstallRow({
  inst,
  packageVersion,
  updateTarget,
  hidePath,
  badgeClassName,
  action,
}: {
  inst: ToolInstallation;
  packageVersion?: string | null;
  updateTarget?: boolean;
  hidePath?: boolean;
  /** 来源徽章的底色默认是 surface；放在同色底上时用它换一个，否则徽章看不出来 */
  badgeClassName?: string;
  /** 行尾操作（如卸载按钮） */
  action?: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center gap-2 text-body">
      <span
        className={cn(
          "inline-flex h-5 shrink-0 items-center rounded-[4px] bg-surface px-1.5 font-mono text-badge text-fg-2",
          badgeClassName,
        )}
      >
        {inst.source === "desktop"
          ? t("appsPage.desktopInstallation")
          : (getToolInstallSourceLabel(inst.source) ??
            t("appsPage.installSourceUnknown"))}
      </span>
      {!hidePath && (
        <span
          className="min-w-0 flex-1 truncate font-mono text-fg-2"
          title={inst.path}
        >
          {inst.path}
        </span>
      )}
      <span
        className={
          inst.runnable
            ? "shrink-0 font-mono text-body text-foreground"
            : "shrink-0 text-body text-yellow-600 dark:text-yellow-400"
        }
      >
        {inst.runnable ? (
          inst.version
        ) : (
          <>
            {packageVersion && (
              <span className="me-1 font-mono text-fg-1">{packageVersion}</span>
            )}
            {t("settings.toolConflictNotRunnable")}
          </>
        )}
      </span>
      {inst.is_path_default && (
        <span className="inline-flex h-5 shrink-0 items-center rounded-[4px] border border-primary/30 bg-primary/10 px-1.5 text-badge text-primary">
          {t("settings.toolConflictDefault")}
        </span>
      )}
      {updateTarget && (
        <span className="inline-flex h-5 shrink-0 items-center rounded-[4px] bg-subtle px-1.5 text-badge text-fg-2">
          {t("appsPage.updateTarget")}
        </span>
      )}
      {action}
    </div>
  );
}
