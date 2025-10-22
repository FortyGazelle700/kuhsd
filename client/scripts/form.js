// number input enhancements
document.querySelectorAll('input[type="number"]').forEach((inp) => {
  inp.addEventListener("keydown", (evt) => {
    if (evt.key != "ArrowUp" && evt.key != "ArrowDown") return;
    evt.preventDefault();
    let step = inp.step ? Number(inp.step) : 1;
    let value = inp.value ? Number(inp.value) : 0;
    if (evt.altKey) {
      step /= 10;
    }
    if (evt.shiftKey) {
      step *= 5;
    }
    if (evt.key == "ArrowUp") {
      value -= step;
    } else if (evt.key == "ArrowDown") {
      value += step;
    }
    value = Math.max(value, inp.min ? Number(inp.min) : -Infinity);
    value = Math.min(value, inp.max ? Number(inp.max) : Infinity);
    inp.value = String(Math.round(value * 10) / 10);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  });

  inp.addEventListener("mousedown", (evt) => {
    evt.preventDefault();
    const onMouseMove = (moveEvt) => {
      let value = inp.value ? Number(inp.value) : 0;
      let step = inp.step ? Number(inp.step) : 1;
      if (moveEvt.altKey) {
        step /= 10;
      }
      if (moveEvt.shiftKey) {
        step *= 5;
      }
      value += (moveEvt.movementX / 30) * step;
      value = Math.max(value, inp.min ? Number(inp.min) : -Infinity);
      value = Math.min(value, inp.max ? Number(inp.max) : Infinity);
      inp.value = String(Math.round(value * 100) / 100);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
    };

    const onMouseUp = () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  });

  inp.addEventListener("dblclick", (evt) => {
    evt.preventDefault();
    evt.target.select();
  });

  inp.addEventListener("click", (evt) => {
    evt.preventDefault();
    evt.target.select();
  });
});
