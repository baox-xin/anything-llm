import useScrollActiveItemIntoView from "@/hooks/useScrollActiveItemIntoView";
import Workspace from "@/models/workspace";
import paths from "@/utils/paths";
import showToast from "@/utils/toast";
import {
  ArrowCounterClockwise,
  DotsThree,
  PencilSimple,
  Trash,
  X,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

export default function ThreadItem({
  isActive,
  workspace,
  thread,
  onRemove,
  toggleMarkForDeletion,
  ctrlPressed = false,
}) {
  const { slug: urlSlug, threadSlug = null } = useParams();
  const { pathname } = useLocation();
  const workspaceSlug = workspace?.slug ?? urlSlug;
  const optionsContainer = useRef(null);
  const [showOptions, setShowOptions] = useState(false);
  const linkTo = thread.virtual
    ? "/"
    : !thread.slug
      ? paths.workspace.chat(workspaceSlug)
      : paths.workspace.thread(workspaceSlug, thread.slug);

  const { ref } = useScrollActiveItemIntoView({
    isActive,
    behavior: "instant",
    block: "center",
  });
  return (
    <div className="w-full pl-5" role="listitem">
      <div
        className={`group relative flex min-h-[32px] w-full items-center justify-between rounded-[10px] border pr-1.5 transition-colors duration-200 ${
          isActive
            ? "border-theme-sidebar-border bg-[var(--theme-sidebar-thread-selected)]"
            : "border-transparent hover:border-theme-sidebar-border hover:bg-theme-sidebar-subitem-hover"
        }`}
      >
        {thread.deleted ? (
          <div className="w-full flex justify-between">
            <div className="w-full px-2.5 py-[6px]">
              <p className="text-left text-sm italic text-theme-text-secondary">
                deleted thread
              </p>
            </div>
            {ctrlPressed && (
              <button
                type="button"
                className="border-none"
                onClick={() => toggleMarkForDeletion(thread.id)}
              >
                <ArrowCounterClockwise
                  className="text-theme-text-secondary hover:text-theme-text-primary"
                  size={18}
                />
              </button>
            )}
          </div>
        ) : (
          <Link
            ref={ref}
            to={linkTo}
            onClick={(event) => {
              if (ctrlPressed || pathname === linkTo) {
                event.preventDefault();
              }
            }}
            data-tooltip-id="workspace-thread-name"
            data-tooltip-content={thread.name}
            className="w-full overflow-hidden px-1.5 py-[6px]"
            aria-current={isActive ? "page" : ""}
          >
            <p
              className={`max-w-[170px] truncate text-left text-[13px] leading-5 ${
                isActive
                  ? "font-semibold text-theme-text-primary"
                  : "font-normal text-theme-text-secondary"
              }`}
            >
              {thread.name}
            </p>
          </Link>
        )}
        {!!thread.slug && !thread.deleted && !thread.virtual && (
          <div ref={optionsContainer} className="flex items-center">
            {ctrlPressed ? (
              <button
                type="button"
                className="border-none"
                onClick={() => toggleMarkForDeletion(thread.id)}
              >
                <X
                  className="text-theme-text-secondary hover:text-theme-text-primary"
                  weight="bold"
                  size={18}
                />
              </button>
            ) : (
              <div
                className={`flex w-fit items-center gap-x-1 transition-opacity duration-150 ${
                  isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
              >
                <button
                  type="button"
                  className="border-none"
                  onClick={() => setShowOptions(!showOptions)}
                  aria-label="Thread options"
                >
                  <DotsThree
                    className="text-theme-text-secondary hover:text-theme-text-primary"
                    size={25}
                  />
                </button>
              </div>
            )}
            {showOptions && (
              <OptionsMenu
                containerRef={optionsContainer}
                workspace={workspace}
                thread={thread}
                onRemove={onRemove}
                close={() => setShowOptions(false)}
                currentThreadSlug={threadSlug}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function OptionsMenu({
  containerRef,
  workspace,
  thread,
  onRemove,
  close,
  currentThreadSlug,
}) {
  const menuRef = useRef(null);
  const navigate = useNavigate();

  // Ref menu options
  const outsideClick = (e) => {
    if (!menuRef.current) return false;
    if (
      !menuRef.current?.contains(e.target) &&
      !containerRef.current?.contains(e.target)
    )
      close();
    return false;
  };

  const isEsc = (e) => {
    if (e.key === "Escape" || e.key === "Esc") close();
  };

  function cleanupListeners() {
    window.removeEventListener("click", outsideClick);
    window.removeEventListener("keyup", isEsc);
  }
  // end Ref menu options

  useEffect(() => {
    function setListeners() {
      if (!menuRef?.current || !containerRef.current) return false;
      window.document.addEventListener("click", outsideClick);
      window.document.addEventListener("keyup", isEsc);
    }

    setListeners();
    return cleanupListeners;
  }, [menuRef.current, containerRef.current]);

  const renameThread = async () => {
    const name = window
      .prompt("What would you like to rename this thread to?")
      ?.trim();
    if (!name || name.length === 0) {
      close();
      return;
    }

    const { message } = await Workspace.threads.update(
      workspace.slug,
      thread.slug,
      { name }
    );
    if (!!message) {
      showToast(`Thread could not be updated! ${message}`, "error", {
        clear: true,
      });
      close();
      return;
    }

    thread.name = name;
    window.dispatchEvent(
      new CustomEvent("renameThread", {
        detail: { threadSlug: thread.slug, newName: name },
      })
    );
    close();
  };

  const handleDelete = async () => {
    if (
      !window.confirm(
        "Are you sure you want to delete this thread? All of its chats will be deleted. You cannot undo this."
      )
    )
      return;
    const success = await Workspace.threads.delete(workspace.slug, thread.slug);
    if (!success) {
      showToast("Thread could not be deleted!", "error", { clear: true });
      return;
    }
    if (success) {
      showToast("Thread deleted successfully!", "success", { clear: true });
      onRemove(thread.id);
      // Redirect if deleting the active thread
      if (currentThreadSlug === thread.slug) {
        navigate(paths.workspace.chat(workspace.slug));
      }
      return;
    }
  };

  return (
    <div
      ref={menuRef}
      className="absolute right-[6px] top-[calc(100%+4px)] z-[20] w-fit rounded-[14px] border border-theme-sidebar-border bg-theme-bg-container p-1 shadow-lg"
    >
      <button
        onClick={renameThread}
        type="button"
        className="flex w-full items-center gap-x-2 rounded-[10px] p-2 text-theme-text-primary transition-colors duration-150 hover:bg-theme-sidebar-subitem-hover"
      >
        <PencilSimple size={18} />
        <p className="text-sm">Rename</p>
      </button>
      <button
        onClick={handleDelete}
        type="button"
        className="flex w-full items-center gap-x-2 rounded-[10px] p-2 text-theme-text-primary transition-colors duration-150 hover:bg-red-500/10 hover:text-red-300"
      >
        <Trash size={18} />
        <p className="text-sm">Delete Thread</p>
      </button>
    </div>
  );
}
