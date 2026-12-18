// Pointer and keyboard input: reports clicks in field coordinates; main.js
// owns the game state machine that interprets them.

export function attachInput(canvas, field, handlers) {
  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (field.w / rect.width),
      y: (event.clientY - rect.top) * (field.h / rect.height),
    };
  }
  canvas.addEventListener('pointermove', (e) => handlers.onMove(toField(e)));
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button === 2) handlers.onCancel();
    else handlers.onClick(toField(e));
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', (e) => handlers.onKey(e.key));
}
