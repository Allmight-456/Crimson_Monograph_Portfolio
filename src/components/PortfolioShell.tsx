"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { GitHubSnapshot, ShelfData } from "@/content/fallback-snapshot";
import { ColophonFooter } from "./career/ColophonFooter";
import { BlueprintOverlay } from "./chrome/BlueprintOverlay";
import { CareerDrawer } from "./chrome/CareerDrawer";
import { ChapterRail } from "./chrome/ChapterRail";
import { ExecutiveIndexOverlay } from "./chrome/ExecutiveIndexOverlay";
import { Masthead } from "./chrome/Masthead";
import { HeroEdition } from "./hero/HeroEdition";
import { WorldviewSplit } from "./mind/WorldviewSplit";
import { TacticalArena } from "./tactics/TacticalArena";
import { VolumesMonograph } from "./volumes/VolumesMonograph";

type PortfolioShellProps = {
  github: GitHubSnapshot;
  shelf: ShelfData;
};

function clearTimeoutRef(ref: RefObject<number | null>) {
  if (ref.current !== null) {
    window.clearTimeout(ref.current);
    ref.current = null;
  }
}

export function PortfolioShell({ github, shelf }: PortfolioShellProps) {
  const [rolesPinned, setRolesPinned] = useState(false);
  const [rolesHover, setRolesHover] = useState(false);

  const [indexPinned, setIndexPinned] = useState(false);
  const [indexHover, setIndexHover] = useState(false);

  const [blueprintPinned, setBlueprintPinned] = useState(false);
  const [blueprintPreview, setBlueprintPreview] = useState(false);

  const rolesOpenTimerRef = useRef<number | null>(null);
  const rolesCloseTimerRef = useRef<number | null>(null);
  const indexOpenTimerRef = useRef<number | null>(null);
  const indexCloseTimerRef = useRef<number | null>(null);

  const rolesOpen = rolesPinned || rolesHover;
  const indexOpen = indexPinned || indexHover;
  const viewMode: "exhibition" | "index" = indexOpen ? "index" : "exhibition";
  const blueprintOpen = blueprintPinned || blueprintPreview;

  useEffect(() => {
    return () => {
      clearTimeoutRef(rolesOpenTimerRef);
      clearTimeoutRef(rolesCloseTimerRef);
      clearTimeoutRef(indexOpenTimerRef);
      clearTimeoutRef(indexCloseTimerRef);
    };
  }, []);

  const handleCloseRoles = useCallback(() => {
    clearTimeoutRef(rolesOpenTimerRef);
    clearTimeoutRef(rolesCloseTimerRef);
    setRolesPinned(false);
    setRolesHover(false);
  }, []);

  const handleCloseIndex = useCallback(() => {
    clearTimeoutRef(indexOpenTimerRef);
    clearTimeoutRef(indexCloseTimerRef);
    setIndexPinned(false);
    setIndexHover(false);
  }, []);

  const handleRolesHoverStart = () => {
    clearTimeoutRef(rolesCloseTimerRef);
    if (rolesOpen || rolesOpenTimerRef.current !== null) return;
    rolesOpenTimerRef.current = window.setTimeout(() => {
      rolesOpenTimerRef.current = null;
      clearTimeoutRef(indexOpenTimerRef);
      clearTimeoutRef(indexCloseTimerRef);
      setIndexPinned(false);
      setIndexHover(false);
      setRolesHover(true);
    }, 100);
  };

  const handleRolesHoverEnd = () => {
    clearTimeoutRef(rolesOpenTimerRef);
    if (rolesPinned) return;
    clearTimeoutRef(rolesCloseTimerRef);
    rolesCloseTimerRef.current = window.setTimeout(() => {
      rolesCloseTimerRef.current = null;
      setRolesHover(false);
    }, 320);
  };

  const handleRolesPanelEnter = () => {
    clearTimeoutRef(rolesCloseTimerRef);
  };

  const handleRolesPanelLeave = () => {
    if (rolesPinned) return;
    clearTimeoutRef(rolesCloseTimerRef);
    rolesCloseTimerRef.current = window.setTimeout(() => {
      rolesCloseTimerRef.current = null;
      setRolesHover(false);
    }, 320);
  };

  const handleToggleRoles = () => {
    clearTimeoutRef(rolesOpenTimerRef);
    clearTimeoutRef(rolesCloseTimerRef);
    if (rolesPinned) {
      setRolesPinned(false);
      setRolesHover(false);
    } else {
      clearTimeoutRef(indexOpenTimerRef);
      clearTimeoutRef(indexCloseTimerRef);
      setIndexPinned(false);
      setIndexHover(false);
      setRolesHover(false);
      setRolesPinned(true);
    }
  };

  const handleIndexHoverStart = () => {
    clearTimeoutRef(indexCloseTimerRef);
    if (indexOpen || indexOpenTimerRef.current !== null) return;
    indexOpenTimerRef.current = window.setTimeout(() => {
      indexOpenTimerRef.current = null;
      clearTimeoutRef(rolesOpenTimerRef);
      clearTimeoutRef(rolesCloseTimerRef);
      setRolesPinned(false);
      setRolesHover(false);
      setIndexHover(true);
    }, 120);
  };

  const handleIndexHoverEnd = () => {
    clearTimeoutRef(indexOpenTimerRef);
    if (indexPinned) return;
    clearTimeoutRef(indexCloseTimerRef);
    indexCloseTimerRef.current = window.setTimeout(() => {
      indexCloseTimerRef.current = null;
      setIndexHover(false);
    }, 320);
  };

  const handleIndexPanelEnter = () => {
    clearTimeoutRef(indexCloseTimerRef);
  };

  const handleIndexPanelLeave = () => {
    if (indexPinned) return;
    clearTimeoutRef(indexCloseTimerRef);
    indexCloseTimerRef.current = window.setTimeout(() => {
      indexCloseTimerRef.current = null;
      setIndexHover(false);
    }, 320);
  };

  const handleToggleView = (mode: "exhibition" | "index") => {
    clearTimeoutRef(indexOpenTimerRef);
    clearTimeoutRef(indexCloseTimerRef);
    clearTimeoutRef(rolesOpenTimerRef);
    clearTimeoutRef(rolesCloseTimerRef);

    if (mode === "index") {
      setRolesPinned(false);
      setRolesHover(false);
      setIndexHover(false);
      setIndexPinned(true);
    } else {
      setIndexPinned(false);
      setIndexHover(false);
      setRolesPinned(false);
      setRolesHover(false);
    }
  };

  const handleCloseBlueprint = useCallback(() => {
    setBlueprintPinned(false);
    setBlueprintPreview(false);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null;
      if (
        e.key.toLowerCase() === "i" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        activeEl?.tagName !== "INPUT" &&
        activeEl?.tagName !== "TEXTAREA" &&
        activeEl?.tagName !== "SELECT" &&
        !activeEl?.isContentEditable
      ) {
        if (indexOpen) {
          handleCloseIndex();
        } else {
          clearTimeoutRef(rolesOpenTimerRef);
          clearTimeoutRef(rolesCloseTimerRef);
          clearTimeoutRef(indexOpenTimerRef);
          clearTimeoutRef(indexCloseTimerRef);
          setRolesPinned(false);
          setRolesHover(false);
          setIndexHover(false);
          setIndexPinned(true);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [indexOpen, handleCloseIndex]);

  return (
    <div className="min-h-screen bg-ink text-ink">
      <Masthead
        viewMode={viewMode}
        onToggleView={handleToggleView}
        onIndexHoverStart={handleIndexHoverStart}
        onIndexHoverEnd={handleIndexHoverEnd}
        rolesOpen={rolesOpen}
        onToggleRoles={handleToggleRoles}
        onRolesHoverStart={handleRolesHoverStart}
        onRolesHoverEnd={handleRolesHoverEnd}
        blueprintOpen={blueprintOpen}
        blueprintPinned={blueprintPinned}
        onToggleBlueprint={() => setBlueprintPinned((p) => !p)}
        onBlueprintHoverStart={() => setBlueprintPreview(true)}
        onBlueprintHoverEnd={() => setBlueprintPreview(false)}
        syncedSource={github.source}
      />

      <BlueprintOverlay
        open={blueprintOpen}
        pinned={blueprintPinned}
        onClose={handleCloseBlueprint}
      />

      <ChapterRail />

      <ExecutiveIndexOverlay
        open={indexOpen}
        onClose={handleCloseIndex}
        onPanelEnter={handleIndexPanelEnter}
        onPanelLeave={handleIndexPanelLeave}
      />

      <CareerDrawer
        open={rolesOpen}
        onClose={handleCloseRoles}
        onPanelEnter={handleRolesPanelEnter}
        onPanelLeave={handleRolesPanelLeave}
      />

      <main>
        <HeroEdition />

        <TacticalArena />

        <VolumesMonograph github={github} />

        <WorldviewSplit shelf={shelf} />

        <ColophonFooter
          github={github}
          onOpenRoles={() => {
            clearTimeoutRef(rolesOpenTimerRef);
            clearTimeoutRef(rolesCloseTimerRef);
            clearTimeoutRef(indexOpenTimerRef);
            clearTimeoutRef(indexCloseTimerRef);
            setIndexPinned(false);
            setIndexHover(false);
            setRolesHover(false);
            setRolesPinned(true);
          }}
        />
      </main>
    </div>
  );
}
