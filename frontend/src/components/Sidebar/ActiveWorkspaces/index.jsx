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
  CircleNotch,
  DotsSixVertical,
  DotsThree,
  GearSix,
  Plus,
  UploadSimple,
} from "@phosphor-icons/react";
import useUser from "@/hooks/useUser";
import ThreadContainer from "./ThreadContainer";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import showToast from "@/utils/toast";
import { LAST_VISITED_WORKSPACE } from "@/utils/constants";
import { safeJsonParse } from "@/utils/request";

export default function ActiveWorkspaces() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const [loading, setLoading] = useState(true);
  const [workspaces, setWorkspaces] = useState([]);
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

  /**
   * Reorders workspaces in the UI via localstorage on client side.
   * @param {number} startIndex - the index of the workspace to move
   * @param {number} endIndex - the index to move the workspace to
   */
  function reorderWorkspaces(startIndex, endIndex) {
    const reorderedWorkspaces = Array.from(workspaces);
    const [removed] = reorderedWorkspaces.splice(startIndex, 1);
    reorderedWorkspaces.splice(endIndex, 0, removed);
    setWorkspaces(reorderedWorkspaces);
    const success = Workspace.storeWorkspaceOrder(
      reorderedWorkspaces.map((w) => w.id)
    );
    if (!success) {
      showToast("Failed to reorder workspaces", "error");
      Workspace.all().then((workspaces) => setWorkspaces(workspaces));
    }
  }

  const onDragEnd = (result) => {
    if (!result.destination) return;
    reorderWorkspaces(result.source.index, result.destination.index);
  };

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

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="workspaces">
        {(provided) => (
          <div
            role="list"
            aria-label="Workspaces"
            className="flex flex-col gap-y-2"
            ref={provided.innerRef}
            {...provided.droppableProps}
          >
            {workspaces.map((workspace, index) => {
              const isVirtuallyActive = workspace.slug === virtualActiveSlug;
              const isActive = workspace.slug === slug || isVirtuallyActive;
              return (
                <Draggable
                  key={workspace.id}
                  draggableId={workspace.id.toString()}
                  index={index}
                >
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      className={`flex flex-col w-full group ${
                        snapshot.isDragging ? "opacity-50" : ""
                      }`}
                      role="listitem"
                    >
                      <div
                        className={`
                          transition-all duration-[200ms]
                          flex w-full items-center gap-x-2 py-[6px] pl-[4px] pr-[6px] rounded-[8px] text-white
                          bg-theme-sidebar-item-default
                          ${isActive ? "light:bg-blue-200 font-bold" : "hover:bg-theme-sidebar-subitem-hover light:hover:bg-slate-300"}
                        `}
                      >
                        <Link
                          to={paths.workspace.chat(workspace.slug)}
                          aria-current={isActive ? "page" : ""}
                          className="flex min-w-0 flex-1 items-center"
                        >
                          <div className="flex flex-row justify-between w-full items-center gap-x-2">
                            <div
                              {...provided.dragHandleProps}
                              className="cursor-grab shrink-0 mr-[3px]"
                            >
                              <DotsSixVertical
                                size={20}
                                className={`${isActive ? "text-white light:text-blue-800" : ""}`}
                                weight="bold"
                              />
                            </div>
                            <div
                              data-tooltip-id="workspace-name"
                              data-tooltip-content={workspace.name}
                              className="flex min-w-0 items-center space-x-2 overflow-hidden flex-grow"
                            >
                              <div className="min-w-0 flex-1 overflow-hidden">
                                <p
                                  className={`
                                  text-[14px] leading-loose whitespace-nowrap overflow-hidden
                                  ${isActive ? "font-bold text-white light:text-blue-900" : "font-medium "} truncate
                                  w-full
                                `}
                                >
                                  {workspace.name}
                                </p>
                              </div>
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
                              paths.workspace.settings.generalAppearance(
                                workspace.slug
                              )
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
                      <ThreadContainer
                        workspace={workspace}
                        isWorkspaceActive={isActive}
                        isVirtualThread={isVirtuallyActive}
                        createdThread={
                          createdThreadsByWorkspace[workspace.slug]
                        }
                      />
                    </div>
                  )}
                </Draggable>
              );
            })}
            {provided.placeholder}
            {showing && (
              <ManageWorkspace
                hideModal={hideModal}
                providedSlug={selectedWs ? selectedWs.slug : null}
              />
            )}
          </div>
        )}
      </Droppable>
    </DragDropContext>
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

  const buttonHoverClass = isActive
    ? "hover:bg-zinc-500 light:hover:bg-sky-800/30"
    : "hover:bg-zinc-500 light:hover:bg-slate-400";
  const iconClass = isActive
    ? "text-zinc-400 hover:text-white light:text-blue-700"
    : "text-zinc-400 hover:text-white light:text-slate-600";
  const actionVisibilityClass = isActive
    ? "opacity-100"
    : "opacity-0 group-hover:opacity-100";

  return (
    <div
      className={`relative flex shrink-0 items-center gap-x-[2px] transition-opacity duration-200 ${actionVisibilityClass}`}
    >
      <button
        type="button"
        onClick={handleCreateThread}
        className={`border-none rounded-md flex items-center justify-center p-[2px] ${buttonHoverClass}`}
        aria-label="New thread"
        disabled={isCreatingThread}
      >
        {isCreatingThread ? (
          <CircleNotch
            size={18}
            weight="bold"
            className={`animate-spin ${iconClass}`}
          />
        ) : (
          <Plus size={18} weight="bold" className={iconClass} />
        )}
      </button>
      {canManageWorkspace && (
        <>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setShowMenu((prev) => !prev)}
            className={`border-none rounded-md flex items-center justify-center p-[2px] ${buttonHoverClass}`}
            aria-label="Workspace actions"
          >
            <DotsThree size={20} weight="bold" className={iconClass} />
          </button>
          {showMenu && (
            <div
              ref={menuRef}
              className="absolute right-0 top-[calc(100%+6px)] z-[20] min-w-[190px] rounded-lg border border-theme-sidebar-border bg-zinc-900 p-1 shadow-lg light:bg-theme-bg-sidebar"
            >
              <button
                type="button"
                onClick={() => {
                  setShowMenu(false);
                  onOpenUpload?.();
                }}
                className="flex w-full items-center gap-x-2 rounded-md p-2 text-left text-slate-300 hover:bg-slate-500/20 light:text-theme-text-primary"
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
                className="flex w-full items-center gap-x-2 rounded-md p-2 text-left text-slate-300 hover:bg-slate-500/20 light:text-theme-text-primary"
              >
                <GearSix size={18} />
                <p className="text-sm">Workspace settings</p>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
