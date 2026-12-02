// Keyboard and mouse, read once a frame. Clicks are reported as a single
// "use" action at the pointer's position; keys 1-4 pick a seed packet, Space
// uses the tool on the plot under the keyboard cursor, P pauses, Esc closes
// the day summary.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput(canvas) {
  let actions = 0;
  let seedKey = null;
  let mouseX = 0;
  let mouseY = 0;
  let mouseIn = false;
  let clickX = null;
  let clickY = null;
  let cursorLeft = false;
  let cursorRight = false;
  let cursorUp = false;
  let cursorDown = false;

  function pointer(event) {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((event.clientX - rect.left) / rect.width) * 1280;
    mouseY = ((event.clientY - rect.top) / rect.height) * 720;
    mouseIn = true;
  }

  canvas.addEventListener('pointermove', pointer);
  canvas.addEventListener('pointerdown', (event) => {
    pointer(event);
    clickX = mouseX;
    clickY = mouseY;
    actions |= ACTION_CONFIRM;
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.key === ' ' || event.key === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.key === 'p' || event.key === 'P') actions |= ACTION_PAUSE;
    else if (event.key >= '1' && event.key <= '4') seedKey = event.key;
    else if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') cursorLeft = true;
    else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') cursorRight = true;
    else if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') cursorUp = true;
    else if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') cursorDown = true;
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') cursorLeft = false;
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') cursorRight = false;
    if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') cursorUp = false;
    if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') cursorDown = false;
  });
  canvas.addEventListener('pointerleave', () => { mouseIn = false; });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeSeedKey() {
      const taken = seedKey;
      seedKey = null;
      return taken;
    },
    takeClick() {
      if (clickX === null) return null;
      const at = { x: clickX, y: clickY };
      clickX = null;
      clickY = null;
      return at;
    },
    mouse() {
      return { x: mouseX, y: mouseY, inside: mouseIn };
    },
    cursorMove() {
      const dx = (cursorRight ? 1 : 0) - (cursorLeft ? 1 : 0);
      const dy = (cursorDown ? 1 : 0) - (cursorUp ? 1 : 0);
      return { dx, dy };
    },
  };
}
