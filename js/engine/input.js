// Turns keyboard, mouse and touch into simple "intents" the scene can read every frame.
//   read() → { x, y, run }           movement vector from keys or the touch joystick (-1..1)
//   onTap(fn(worldPoint, hitObjects)) a short click / tap on the world
//   onAction(fn)                      E / Space / Enter or the on-screen button
export function createInput(scene, { canAct }) {
  const keys = scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SHIFT');
  const stick = document.getElementById('stick'), knob = document.getElementById('knob');
  let joy = null;
  const tapFns = [], actionFns = [];

  scene.input.keyboard.on('keydown', ev => {
    if (['e', 'E', ' ', 'Enter'].includes(ev.key) && canAct()) actionFns.forEach(f => f());
  });

  scene.input.on('pointerdown', (p, over) => {
    if (!canAct()) return;
    joy = { sx: p.x, sy: p.y, dx: 0, dy: 0, active: false, over };
  });
  scene.input.on('pointermove', p => {
    if (!joy || !p.isDown) return;
    const dx = p.x - joy.sx, dy = p.y - joy.sy;
    if (!joy.active && Math.hypot(dx, dy) > 14 && p.wasTouch) {
      joy.active = true;
      stick.style.left = joy.sx + 'px'; stick.style.top = joy.sy + 'px'; stick.classList.add('on');
    }
    if (joy.active) {
      const len = Math.min(44, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
      joy.dx = Math.cos(a) * len / 44; joy.dy = Math.sin(a) * len / 44;
      knob.style.transform = `translate(${Math.cos(a) * len}px, ${Math.sin(a) * len}px)`;
    }
  });
  scene.input.on('pointerup', p => {
    if (!joy) return;
    const was = joy; joy = null;
    stick.classList.remove('on'); knob.style.transform = '';
    if (was.active || !canAct()) return;
    const wp = scene.cameras.main.getWorldPoint(p.x, p.y);
    tapFns.forEach(f => f(wp, was.over || []));
  });
  document.getElementById('touch-act').addEventListener('pointerdown', e => {
    e.stopPropagation(); e.preventDefault();
    actionFns.forEach(f => f(true));
  });

  return {
    read() {
      if (joy && joy.active) return { x: joy.dx, y: joy.dy, run: false };
      let x = 0, y = 0;
      if (keys.A.isDown || keys.LEFT.isDown) x -= 1;
      if (keys.D.isDown || keys.RIGHT.isDown) x += 1;
      if (keys.W.isDown || keys.UP.isDown) y -= 1;
      if (keys.S.isDown || keys.DOWN.isDown) y += 1;
      return { x, y, run: keys.SHIFT.isDown };
    },
    onTap(fn) { tapFns.push(fn); },
    onAction(fn) { actionFns.push(fn); }
  };
}
