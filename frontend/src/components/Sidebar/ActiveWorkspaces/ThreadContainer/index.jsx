import Workspace from "@/models/workspace";
import paths from "@/utils/paths";
import { Trash } from "@phosphor-icons/react";
import { useCallback, useEffect, useState } from "react";
import ThreadItem from "./ThreadItem";
import { useNavigate, useParams } from "react-router-dom";
export const THREAD_RENAME_EVENT = "renameThread";

export default function ThreadContainer({
  workspace,
  isWorkspaceActive = false,
  isVirtualThread = false,
  createdThread = null,
}) {
  const { slug: activeWorkspaceSlug, threadSlug = null } = useParams();
  const navigate = useNavigate();
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ctrlPressed, setCtrlPressed] = useState(false);
  const fetchThreads = useCallback(async () => {
    if (!workspace.slug) return [];
    const { threads } = await Workspace.threads.all(workspace.slug);
    setLoading(false);
    setThreads(threads);
    return threads;
  }, [workspace.slug]);

  useEffect(() => {
    const chatHandler = (event) => {
      const { threadSlug, newName } = event.detail;
      setThreads((prevThreads) =>
        prevThreads.map((thread) => {
          if (thread.slug === threadSlug) {
            return { ...thread, name: newName };
          }
          return thread;
        })
      );
    };

    window.addEventListener(THREAD_RENAME_EVENT, chatHandler);

    return () => {
      window.removeEventListener(THREAD_RENAME_EVENT, chatHandler);
    };
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchThreads();
  }, [fetchThreads]);

  useEffect(() => {
    if (!createdThread?.slug) return;

    setThreads((prevThreads) => {
      if (prevThreads.some((thread) => thread.slug === createdThread.slug)) {
        return prevThreads;
      }
      return [...prevThreads, { ...createdThread, deleted: false }];
    });
  }, [createdThread]);

  useEffect(() => {
    if (!isWorkspaceActive || activeWorkspaceSlug !== workspace.slug) return;
    if (!threadSlug) return;
    if (threads.some((thread) => thread.slug === threadSlug)) return;
    fetchThreads();
  }, [
    activeWorkspaceSlug,
    fetchThreads,
    isWorkspaceActive,
    threadSlug,
    threads,
    workspace.slug,
  ]);

  // Enable toggling of bulk-deletion by holding meta-key (ctrl on win and cmd/fn on others)
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (["Control", "Meta"].includes(event.key)) {
        setCtrlPressed(true);
      }
    };

    const handleKeyUp = (event) => {
      if (["Control", "Meta"].includes(event.key)) {
        setCtrlPressed(false);
        // when toggling, unset bulk progress so
        // previously marked threads that were never deleted
        // come back to life.
        setThreads((prev) =>
          prev.map((t) => {
            return { ...t, deleted: false };
          })
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  const toggleForDeletion = (id) => {
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        return { ...t, deleted: !t.deleted };
      })
    );
  };

  const handleDeleteAll = async () => {
    const slugs = threads.filter((t) => t.deleted === true).map((t) => t.slug);
    await Workspace.threads.deleteBulk(workspace.slug, slugs);
    setThreads((prev) => prev.filter((t) => !t.deleted));

    // Only redirect if current thread is being deleted
    if (slugs.includes(threadSlug)) {
      navigate(paths.workspace.chat(workspace.slug));
    }
  };

  function removeThread(threadId) {
    setThreads((prev) =>
      prev.map((_t) => {
        if (_t.id !== threadId) return _t;
        return { ..._t, deleted: true };
      })
    );

    // Show thread was deleted, but then remove from threads entirely so it will
    // not appear in bulk-selection.
    setTimeout(() => {
      setThreads((prev) => prev.filter((t) => !t.deleted));
    }, 500);
  }

  function getActiveThreadIdx() {
    if (!isWorkspaceActive && !isVirtualThread) return -1;
    if (isVirtualThread) return threads.length + 1;
    if (!threadSlug) return 0;
    const idx = threads.findIndex((t) => t?.slug === threadSlug);
    return idx >= 0 ? idx + 1 : -1;
  }

  if (loading) {
    return (
      <div className="flex h-10 w-full flex-col items-center justify-center">
        <p className="animate-pulse text-xs text-theme-text-secondary">
          loading threads....
        </p>
      </div>
    );
  }

  const activeThreadIdx = getActiveThreadIdx();

  return (
    <div className="flex flex-col" role="list" aria-label="Threads">
      <ThreadItem
        idx={0}
        activeIdx={activeThreadIdx}
        isActive={activeThreadIdx === 0}
        workspace={workspace}
        thread={{ slug: null, name: "default" }}
        hasNext={threads.length > 0 || isVirtualThread}
      />
      {threads.map((thread, i) => (
        <ThreadItem
          key={thread.slug}
          idx={i + 1}
          ctrlPressed={ctrlPressed}
          toggleMarkForDeletion={toggleForDeletion}
          activeIdx={activeThreadIdx}
          isActive={activeThreadIdx === i + 1}
          workspace={workspace}
          onRemove={removeThread}
          thread={thread}
          hasNext={i !== threads.length - 1 || isVirtualThread}
        />
      ))}
      {isVirtualThread && (
        <ThreadItem
          idx={activeThreadIdx}
          activeIdx={activeThreadIdx}
          isActive={true}
          workspace={workspace}
          thread={{ slug: null, name: "*New Thread", virtual: true }}
          hasNext={false}
        />
      )}
      <DeleteAllThreadButton
        ctrlPressed={ctrlPressed}
        threads={threads}
        onDelete={handleDeleteAll}
      />
    </div>
  );
}

function DeleteAllThreadButton({ ctrlPressed, threads, onDelete }) {
  if (!ctrlPressed || threads.filter((t) => t.deleted).length === 0)
    return null;
  return (
    <button
      type="button"
      onClick={onDelete}
      className="mt-1 flex min-h-[34px] w-full items-center rounded-[12px] border border-transparent pl-7 text-theme-text-secondary transition-colors duration-150 hover:bg-red-500/10 hover:text-red-300"
    >
      <div className="flex w-full items-center gap-x-2 px-3 py-[7px]">
        <div className="flex h-[24px] w-[24px] items-center justify-center rounded-lg bg-transparent">
          <Trash weight="bold" size={14} className="shrink-0" />
        </div>
        <p className="text-left text-sm">Delete Selected</p>
      </div>
    </button>
  );
}
