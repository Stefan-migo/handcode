type Direction = -1 | 1;

export function listenForSceneInput(stage: HTMLElement, step: (direction: Direction) => void) {
  let lastWheel = -Infinity;
  let wheelDistance = 0;
  let wheelConsumed = false;
  let touch: {id: number; x: number; y: number} | undefined;

  const stageIsActive = () => stage.getBoundingClientRect().top >= -1;
  const onWheel = (event: WheelEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const now = performance.now();
    if (!stageIsActive()) {
      // Returning from contact should settle at the stage before stepping back.
      lastWheel = now;
      wheelConsumed = true;
      return;
    }
    event.preventDefault();
    if (now - lastWheel > 180) {
      wheelDistance = 0;
      wheelConsumed = false;
    }
    lastWheel = now;
    if (wheelConsumed) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
    wheelDistance += event.deltaY * unit;
    if (Math.abs(wheelDistance) < 28) return;
    wheelConsumed = true;
    step(wheelDistance > 0 ? 1 : -1);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!stageIsActive() || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && target.closest('a, button, input, select, textarea, [contenteditable]')) {
      // Space must still activate focused links and controls normally.
      if (event.key === ' ' || target.closest('input, select, textarea, [contenteditable]')) return;
    }
    const down = ['ArrowDown', 'ArrowRight', 'PageDown'].includes(event.key) || (event.key === ' ' && !event.shiftKey);
    const up = ['ArrowUp', 'ArrowLeft', 'PageUp'].includes(event.key) || (event.key === ' ' && event.shiftKey);
    if (!down && !up) return;
    event.preventDefault();
    if (!event.repeat) step(down ? 1 : -1);
  };

  const onPointerDown = (event: PointerEvent) => {
    if (!stageIsActive() || event.pointerType !== 'touch') return;
    touch = event.isPrimary ? {id: event.pointerId, x: event.clientX, y: event.clientY} : undefined;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (!touch || touch.id !== event.pointerId) return;
    const dx = event.clientX - touch.x;
    const dy = event.clientY - touch.y;
    touch = undefined;
    if (Math.abs(dy) >= 42 && Math.abs(dy) > Math.abs(dx)) {
      step(dy < 0 ? 1 : -1);
    }
  };
  const clearTouch = () => {touch = undefined;};
  const syncTouchAction = () => stage.toggleAttribute('data-active', stageIsActive());

  window.addEventListener('wheel', onWheel, {passive: false});
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('scroll', syncTouchAction, {passive: true});
  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointerup', onPointerUp);
  stage.addEventListener('pointercancel', clearTouch);
  syncTouchAction();
  return () => {
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('scroll', syncTouchAction);
    stage.removeEventListener('pointerdown', onPointerDown);
    stage.removeEventListener('pointerup', onPointerUp);
    stage.removeEventListener('pointercancel', clearTouch);
  };
}
