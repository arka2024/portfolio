import { JOURNEY_SCENES, type JourneySceneMeta, type SceneId, getSceneAtProgress } from "@/data/journey";

export interface JourneySnapshot {
  progress: number;
  targetProgress: number;
  velocity: number;
  activeScene: JourneySceneMeta;
  hasStarted: boolean;
  soundEnabled: boolean;
  isMobile: boolean;
  webglSupported: boolean;
  fallback2D: boolean;
  selectedProjectId: string | null;
  selectedStallId: string | null;
  visitingStallId: string | null;
  selectedPillarId: string | null;
}

type Listener = (snapshot: JourneySnapshot) => void;

class JourneyStore {
  public progress = 0;
  public targetProgress = 0;
  public velocity = 0;
  public activeScene: JourneySceneMeta = JOURNEY_SCENES[0];
  public hasStarted = false;
  public soundEnabled = false;
  public isMobile = false;
  public webglSupported = true;
  public fallback2D = false;
  public selectedProjectId: string | null = null;
  public selectedStallId: string | null = null;
  public visitingStallId: string | null = null;
  public selectedPillarId: string | null = null;

  private listeners = new Set<Listener>();
  private scrollToFn: ((progress: number, duration?: number) => void) | null = null;

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSnapshot(): JourneySnapshot {
    return {
      progress: this.progress,
      targetProgress: this.targetProgress,
      velocity: this.velocity,
      activeScene: this.activeScene,
      hasStarted: this.hasStarted,
      soundEnabled: this.soundEnabled,
      isMobile: this.isMobile,
      webglSupported: this.webglSupported,
      fallback2D: this.fallback2D,
      selectedProjectId: this.selectedProjectId,
      selectedStallId: this.selectedStallId,
      visitingStallId: this.visitingStallId,
      selectedPillarId: this.selectedPillarId,
    };
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public registerScrollHandler(fn: (progress: number, duration?: number) => void) {
    this.scrollToFn = fn;
  }

  public scrollToProgress(progress: number, duration = 1.8) {
    const clamped = Math.max(0, Math.min(1, progress));
    if (clamped > 0.01 && !this.hasStarted) {
      this.hasStarted = true;
    }
    if (this.scrollToFn) {
      this.scrollToFn(clamped, duration);
    } else {
      this.targetProgress = clamped;
      this.progress = clamped;
      this.activeScene = getSceneAtProgress(clamped);
      this.emit();
    }
  }

  public scrollToScene(sceneId: SceneId, duration = 2.0) {
    const meta = JOURNEY_SCENES.find((s) => s.id === sceneId);
    if (!meta) return;
    this.scrollToProgress(meta.anchorProgress, duration);
  }

  public setTargetProgress(nextProgress: number) {
    const clamped = Math.max(0, Math.min(1, nextProgress));
    this.targetProgress = clamped;
    if (clamped > 0.015 && !this.hasStarted) {
      this.hasStarted = true;
      this.emit();
    }
  }

  public tickProgress(smoothedProgress: number, deltaVelocity: number) {
    const prevSceneId = this.activeScene.id;
    const prevBucket = Math.round(this.progress * 200);
    const nextBucket = Math.round(smoothedProgress * 200);

    this.progress = smoothedProgress;
    this.velocity = deltaVelocity;
    const nextScene = getSceneAtProgress(smoothedProgress);
    this.activeScene = nextScene;

    if (nextScene.id !== prevSceneId || prevBucket !== nextBucket) {
      if (nextScene.id !== "new-market" && this.visitingStallId !== null) {
        this.visitingStallId = null;
      }
      this.emit();
    }
  }

  public setStarted(started: boolean) {
    if (this.hasStarted !== started) {
      this.hasStarted = started;
      this.emit();
    }
  }

  public setSoundEnabled(enabled: boolean) {
    if (this.soundEnabled !== enabled) {
      this.soundEnabled = enabled;
      this.emit();
    }
  }

  public setIsMobile(mobile: boolean) {
    if (this.isMobile !== mobile) {
      this.isMobile = mobile;
      this.emit();
    }
  }

  public setWebglSupported(supported: boolean) {
    if (this.webglSupported !== supported) {
      this.webglSupported = supported;
      if (!supported) this.fallback2D = true;
      this.emit();
    }
  }

  public setFallback2D(fallback: boolean) {
    if (this.fallback2D !== fallback) {
      this.fallback2D = fallback;
      this.emit();
    }
  }

  public setSelectedProjectId(id: string | null) {
    this.selectedProjectId = id;
    this.emit();
  }

  public setSelectedStallId(id: string | null) {
    this.selectedStallId = id;
    this.emit();
  }

  public setVisitingStallId(id: string | null) {
    this.visitingStallId = id;
    if (id) {
      this.selectedStallId = id;
    }
    this.emit();
  }

  public setSelectedPillarId(id: string | null) {
    this.selectedPillarId = id;
    this.emit();
  }
}

export const journeyStore = new JourneyStore();
