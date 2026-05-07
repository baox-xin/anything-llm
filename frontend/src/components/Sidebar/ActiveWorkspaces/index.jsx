import React, { useState, useEffect, useRef } from "react";
import * as Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import Workspace from "@/models/workspace";
import ManageWorkspace, {
  useManageWorkspaceModal,
} from "../../Modals/ManageWorkspace";
import paths from "@/utils/paths";
import { Link, useParams, useNavigate, useMatch } from "react-router-dom";
import {
  CaretRight,
  CircleNotch,
  DotsThreeVertical,
  GearSix,
  Plus,
  UploadSimple,
} from "@phosphor-icons/react";
import useUser from "@/hooks/useUser";
import ThreadContainer from "./ThreadContainer";
import { LAST_VISITED_WORKSPACE } from "@/utils/constants";
import { safeJsonParse } from "@/utils/request";
import showToast from "@/utils/toast";

const EXPANDED_WORKSPACES_STORAGE_KEY =
  "anythingllm-sidebar-expanded-workspaces";

export default function ActiveWorkspaces() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const [loading, setLoading] = useState(true);
  const [workspaces, setWorkspaces] = useState([]);
  const [expandedWorkspaces, setExpandedWorkspaces] = useState({});
  const [selectedWs, setSelectedWs] = useState(null);
  const [createdThreadsByWorkspace, setCreatedThreadsByWorkspace] = useState(
    {}
  );
  const { showing, showModal, hideModal } = useManageWorkspaceModal();
  const { user } = useUser();
  const isHomePage = !!useMatch("/");

  useEffect(() => {
    async function getWorkspaces() {
      const workspaces = await Workspace.all();
      setLoading(false);
      setWorkspaces(Workspace.orderWorkspaces(workspaces));
    }
    getWorkspaces();
  }, []);

  useEffect(() => {
    if (workspaces.length === 0) return;

    const storedExpanded = safeJsonParse(
      localStorage.getItem(EXPANDED_WORKSPACES_STORAGE_KEY),
      {}
    );
    const nextExpandedState = workspaces.reduce((acc, workspace) => {
      acc[workspace.slug] =
        typeof storedExpanded?.[workspace.slug] === "boolean"
          ? storedExpanded[workspace.slug]
          : true;
      return acc;
    }, {});

    setExpandedWorkspaces(nextExpandedState);
  }, [workspaces]);

  // When on the home page, resolve which workspace should be virtually active
  const virtualActiveSlug = (() => {
    if (!isHomePage || workspaces.length === 0) return null;
    const lastVisited = safeJsonParse(
      localStorage.getItem(LAST_VISITED_WORKSPACE)
    );
    if (
      lastVisited?.slug &&
      workspaces.some((ws) => ws.slug === lastVisited.slug)
    )
      return lastVisited.slug;
    return workspaces[0]?.slug ?? null;
  })();

  const canManageWorkspace = user?.role !== "default";
  const activeWorkspaceSlug = slug || virtualActiveSlug;

  useEffect(() => {
    if (!activeWorkspaceSlug) return;
    setExpandedWorkspaces((prev) => {
      if (prev[activeWorkspaceSlug] !== false) return prev;
      return { ...prev, [activeWorkspaceSlug]: true };
    });
  }, [activeWorkspaceSlug]);

  useEffect(() => {
    if (Object.keys(expandedWorkspaces).length === 0) return;
    localStorage.setItem(
      EXPANDED_WORKSPACES_STORAGE_KEY,
      JSON.stringify(expandedWorkspaces)
    );
  }, [expandedWorkspaces]);

  function toggleWorkspaceExpanded(workspaceSlug) {
    setExpandedWorkspaces((prev) => ({
      ...prev,
      [workspaceSlug]: !(prev[workspaceSlug] ?? true),
    }));
  }

  if (loading) {
    return (
      <Skeleton.default
        height={40}
        width="100%"
        count={5}
        baseColor="var(--theme-sidebar-item-default)"
        highlightColor="var(--theme-sidebar-item-hover)"
        enableAnimation={true}
        className="my-1"
      />
    );
  }

  return (
    <div
      role="list"
      aria-label="Workspaces"
      className="flex flex-col gap-y-1.5"
    >
      {workspaces.map((workspace) => {
        const isVirtuallyActive = workspace.slug === virtualActiveSlug;
        const isActive = workspace.slug === slug || isVirtuallyActive;
        const isExpanded = expandedWorkspaces[workspace.slug] ?? true;

        return (
          <div
            key={workspace.id}
            className="flex flex-col w-full group"
            role="listitem"
          >
            <div
              className={`
                flex w-full items-center gap-x-1 rounded-[12px] border px-1.5 py-[5px] transition-colors duration-200
                ${
                  isActive
                    ? "border-transparent bg-transparent"
                    : "border-transparent hover:border-theme-sidebar-border hover:bg-theme-sidebar-item-hover"
                }
              `}
            >
              <button
                type="button"
                onClick={() => toggleWorkspaceExpanded(workspace.slug)}
                className="mr-0.5 flex h-7 w-4 shrink-0 items-center justify-center text-theme-text-secondary transition-colors duration-150 hover:text-theme-text-primary"
                aria-label={`${isExpanded ? "Collapse" : "Expand"} ${workspace.name}`}
                aria-expanded={isExpanded}
              >
                <CaretRight
                  size={16}
                  weight="bold"
                  className={`transition-transform duration-200 ${
                    isExpanded ? "rotate-90" : ""
                  }`}
                />
              </button>
              <Link
                to={paths.workspace.chat(workspace.slug)}
                aria-current={isActive ? "page" : ""}
                className="flex min-w-0 flex-1 items-center"
              >
                <div
                  data-tooltip-id="workspace-name"
                  data-tooltip-content={workspace.name}
                  className="flex min-w-0 flex-grow items-center overflow-hidden"
                >
                  <div className="min-w-0 flex-1 overflow-hidden">
                    <p
                      className={`
                        w-full truncate whitespace-nowrap overflow-hidden text-[15px] leading-5 tracking-[-0.01em] text-theme-text-primary
                        ${isActive ? "font-bold" : "font-medium"}
                      `}
                    >
                      {workspace.name}
                    </p>
                  </div>
                </div>
              </Link>
              <WorkspaceHeaderActions
                workspace={workspace}
                isActive={isActive}
                canManageWorkspace={canManageWorkspace}
                onOpenUpload={() => {
                  setSelectedWs(workspace);
                  showModal();
                }}
                onOpenSettings={() =>
                  navigate(
                    paths.workspace.settings.generalAppearance(workspace.slug)
                  )
                }
                onThreadCreated={(thread) =>
                  setCreatedThreadsByWorkspace((prev) => ({
                    ...prev,
                    [workspace.slug]: thread,
                  }))
                }
              />
            </div>
            {isExpanded && (
              <ThreadContainer
                workspace={workspace}
                isWorkspaceActive={isActive}
                isVirtualThread={isVirtuallyActive}
                createdThread={createdThreadsByWorkspace[workspace.slug]}
              />
            )}
          </div>
        );
      })}
      {showing && (
        <ManageWorkspace
          hideModal={hideModal}
          providedSlug={selectedWs ? selectedWs.slug : null}
        />
      )}
    </div>
  );
}

function WorkspaceHeaderActions({
  workspace,
  isActive = false,
  canManageWorkspace = false,
  onOpenUpload,
  onOpenSettings,
  onThreadCreated,
}) {
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const triggerRef = useRef(null);
  const [isCreatingThread, setIsCreatingThread] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    if (!showMenu) return;

    const onOutsideClick = (event) => {
      if (
        menuRef.current?.contains(event.target) ||
        triggerRef.current?.contains(event.target)
      ) {
        return;
      }
      setShowMenu(false);
    };

    const onEscape = (event) => {
      if (event.key === "Escape" || event.key === "Esc") {
        setShowMenu(false);
      }
    };

    window.document.addEventListener("click", onOutsideClick);
    window.document.addEventListener("keyup", onEscape);

    return () => {
      window.document.removeEventListener("click", onOutsideClick);
      window.document.removeEventListener("keyup", onEscape);
    };
  }, [showMenu]);

  const handleCreateThread = async () => {
    if (isCreatingThread) return;
    setIsCreatingThread(true);

    const { thread, error } = await Workspace.threads.new(workspace.slug);
    if (error) {
      showToast(`Could not create thread - ${error}`, "error", { clear: true });
      setIsCreatingThread(false);
      return;
    }

    onThreadCreated?.(thread);
    navigate(paths.workspace.thread(workspace.slug, thread.slug));
    setIsCreatingThread(false);
  };

  const buttonHoverClass = "hover:bg-theme-sidebar-subitem-hover";
  const iconClass = isActive
    ? "text-theme-text-primary"
    : "text-theme-text-secondary hover:text-theme-text-primary";

  return (
    <div className="relative flex shrink-0 items-center gap-x-0.5">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setShowMenu((prev) => !prev)}
        className={`border-none flex h-7 w-7 items-center justify-center rounded-[9px] transition-colors duration-150 ${buttonHoverClass}`}
        aria-label="Workspace actions"
      >
        <DotsThreeVertical size={18} weight="bold" className={iconClass} />
      </button>
      {showMenu && (
        <div
          ref={menuRef}
          className="absolute right-0 top-[calc(100%+6px)] z-[20] min-w-[190px] rounded-[14px] border border-theme-sidebar-border bg-theme-bg-container p-1 shadow-lg"
        >
          <button
            type="button"
            onClick={() => {
              setShowMenu(false);
              handleCreateThread();
            }}
            className="flex w-full items-center gap-x-2 rounded-[10px] p-2 text-left text-theme-text-primary transition-colors duration-150 hover:bg-theme-sidebar-subitem-hover"
            disabled={isCreatingThread}
          >
            {isCreatingThread ? (
              <CircleNotch
                size={18}
                weight="bold"
                className="animate-spin text-theme-text-primary"
              />
            ) : (
              <Plus size={18} weight="bold" />
            )}
            <p className="text-sm">New Thread</p>
          </button>
          {canManageWorkspace && (
            <>
              <button
                type="button"
                onClick={() => {
                  setShowMenu(false);
                  onOpenUpload?.();
                }}
                className="flex w-full items-center gap-x-2 rounded-[10px] p-2 text-left text-theme-text-primary transition-colors duration-150 hover:bg-theme-sidebar-subitem-hover"
              >
                <UploadSimple size={18} />
                <p className="text-sm">Upload documents</p>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowMenu(false);
                  onOpenSettings?.();
                }}
                className="flex w-full items-center gap-x-2 rounded-[10px] p-2 text-left text-theme-text-primary transition-colors duration-150 hover:bg-theme-sidebar-subitem-hover"
              >
                <GearSix size={18} />
                <p className="text-sm">Workspace settings</p>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
