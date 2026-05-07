import useUser from "@/hooks/useUser";
import paths from "@/utils/paths";
import { ArrowUUpLeft, Wrench } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import { useMatch } from "react-router-dom";

export const SIDEBAR_FOOTER_BUTTON_CLASS =
  "flex h-9 w-9 items-center justify-center rounded-[12px] border border-transparent bg-theme-sidebar-footer-icon transition-colors duration-200 hover:border-theme-sidebar-border hover:bg-theme-sidebar-footer-icon-hover";

export default function SettingsButton() {
  const isInSettings = !!useMatch("/settings/*");
  const { user } = useUser();

  if (user && user?.role === "default") return null;

  if (isInSettings)
    return (
      <div className="flex w-fit">
        <Link
          to={paths.home()}
          className={SIDEBAR_FOOTER_BUTTON_CLASS}
          aria-label="Home"
          data-tooltip-id="footer-item"
          data-tooltip-content="Back to workspaces"
        >
          <ArrowUUpLeft
            className="h-[18px] w-[18px] text-[var(--theme-sidebar-footer-icon-fill)]"
            weight="fill"
          />
        </Link>
      </div>
    );

  return (
    <div className="flex w-fit">
      <Link
        to={paths.settings.interface()}
        className={SIDEBAR_FOOTER_BUTTON_CLASS}
        aria-label="Settings"
        data-tooltip-id="footer-item"
        data-tooltip-content="Open settings"
      >
        <Wrench
          className="h-[18px] w-[18px] text-[var(--theme-sidebar-footer-icon-fill)]"
          weight="fill"
        />
      </Link>
    </div>
  );
}
