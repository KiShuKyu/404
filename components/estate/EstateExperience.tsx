'use client';

import { useReducer, useEffect, useRef, useState, useCallback } from 'react';
import { estateReducer, createInitialState } from '@/lib/estate-machine';
import { getAudioController } from '@/lib/audio';
import { incrementVisit, loadMemory, saveMemory, clearMemory } from '@/lib/visit-memory';
import { PersistentControls } from './PersistentControls';
import { BulbRoom } from './BulbRoom';
import { BurnoutTransition } from './BurnoutTransition';
import { KeeperChoice } from './KeeperChoice';
import { Watcher } from './Watcher';

export function EstateExperience() {
  const [state, dispatch] = useReducer(estateReducer, undefined, createInitialState);
  // Effects are always on; sound starts enabled and remains user-toggleable.
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [pathname, setPathname] = useState('');
  const [visitCount, setVisitCount] = useState(0);
  const [mounted, setMounted] = useState(false);
  const liveRegionRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    setPathname(window.location.pathname);

    const count = incrementVisit();
    setVisitCount(count);

    getAudioController().enable();
  }, []);

  useEffect(() => {
    if (!liveRegionRef.current) return;
    const announcements: Record<string, string> = {
      DARK_ROOM: '404 — This page does not exist. A dark room with a hanging bulb.',
      BURNOUT: 'The bulb burns out. The room shifts.',
      KEEPER_CHOICE: 'The Estate Keeper appears. Choose mercy or defiance.',
      WATCHER: 'The Watcher. Four portraits — find the one watching you.',
    };
    liveRegionRef.current.textContent = announcements[state.scene] || '';
  }, [state.scene]);

  useEffect(() => {
    if (sceneRef.current) {
      const heading = sceneRef.current.querySelector('h1, h2, [data-scene-heading]');
      if (heading instanceof HTMLElement) {
        heading.focus();
      }
    }
  }, [state.scene]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        getAudioController().pauseActive();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      getAudioController().stopAll();
    };
  }, []);

  const handleSoundToggle = useCallback(() => {
    const audio = getAudioController();
    if (soundEnabled) {
      audio.disable();
      setSoundEnabled(false);
    } else {
      audio.enable();
      setSoundEnabled(true);
    }
  }, [soundEnabled]);

  const handleReset = useCallback(() => {
    getAudioController().resetSequenceLatches();
    getAudioController().stopAll();
    if (soundEnabled) {
      getAudioController().startAmbience();
    }
    clearMemory();
    dispatch({ type: 'RESET' });
    setVisitCount(0);
  }, [soundEnabled]);

  useEffect(() => {
    if (state.keeperChoice) {
      saveMemory({ lastChoice: state.keeperChoice });
    }
  }, [state.keeperChoice]);

  const memory = mounted ? loadMemory() : null;

  const renderScene = () => {
    switch (state.scene) {
      case 'DARK_ROOM':
        return (
          <BulbRoom
            charge={state.bulbCharge}
            pathname={pathname}
            visitCount={visitCount}
            memory={memory}
            calmMode={false}
            soundEnabled={soundEnabled}
            onTapBulb={() => dispatch({ type: 'TAP_BULB' })}
            onResetBulb={() => dispatch({ type: 'RESET_BULB' })}
            onRestoreLight={() => dispatch({ type: 'RESTORE_LIGHT' })}
          />
        );
      case 'BURNOUT':
        return (
          <BurnoutTransition
            calmMode={false}
            soundEnabled={soundEnabled}
            onComplete={() => dispatch({ type: 'BURNOUT_COMPLETE' })}
          />
        );
      case 'KEEPER_CHOICE':
        return (
          <KeeperChoice
            visitCount={visitCount}
            memory={memory}
            soundEnabled={soundEnabled}
            onDefiance={() => dispatch({ type: 'CHOOSE_DEFIANCE' })}
          />
        );
      case 'WATCHER':
        return (
          <Watcher
            anomalyIndex={state.watcherAnomalyIndex}
            calmMode={false}
            soundEnabled={soundEnabled}
            onToggleSound={handleSoundToggle}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div>
      <PersistentControls
        soundEnabled={soundEnabled}
        onSoundToggle={handleSoundToggle}
        onReset={handleReset}
        showReset={state.scene !== 'DARK_ROOM'}
      />

      <div className="estate-container" ref={sceneRef}>
        {renderScene()}
      </div>

      <div
        ref={liveRegionRef}
        className="live-status"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      />
    </div>
  );
}
