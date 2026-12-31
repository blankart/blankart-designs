// Sizes every picture so each row is flush and as close as possible to the target height.
export function justify(list, ratios) {
  const width = list.getBoundingClientRect().width;
  if (!width) return;
  const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
  const widthTarget = window.innerWidth >= 1024 ? 460 : window.innerWidth >= 640 ? 300 : 190;
  // Shorter rows on short, wide screens so that one row never fills the screen.
  const target = Math.min(widthTarget, Math.max(190, window.innerHeight * 0.66));
  const floor = (value) => Math.floor(value * 100) / 100;
  // The height at which the pictures from start up to end fill the width exactly.
  const fitHeight = (start, end) =>
    (width - gap * (end - start - 1)) / ratios.slice(start, end).reduce((total, ratio) => total + ratio, 0);
  // How far a row is from the target height, with a heavy penalty for very tall rows.
  const cost = (height) => Math.log(height / target) ** 2 + (height > target * 1.5 ? 4 : 0);

  // Chooses all the row breaks together, so the last row is filled as evenly as the others.
  const best = [{ total: 0 }];
  for (let end = 1; end <= ratios.length; end += 1) {
    for (let start = 0; start < end; start += 1) {
      const total = best[start].total + cost(fitHeight(start, end));
      if (!best[end] || total < best[end].total) best[end] = { total, start };
    }
  }

  for (let end = ratios.length; end > 0; end = best[end].start) {
    const { start } = best[end];
    let height = fitHeight(start, end);
    // Only when there are too few pictures to make any sensible row: cap it and centre it.
    const capped = height > target * 1.8;
    if (capped) height = target * 1.8;
    let used = gap * (end - start - 1);
    for (let i = start; i < end; i += 1) {
      const itemWidth = floor(height * ratios[i]);
      const { style } = list.children[i];
      used += itemWidth;
      style.width = `${itemWidth}px`;
      style.height = `${floor(height)}px`;
      style.marginLeft = "";
      style.marginRight = "";
    }
    if (capped) {
      const side = `${floor((width - used) / 2)}px`;
      list.children[start].style.marginLeft = side;
      list.children[end - 1].style.marginRight = side;
    }
  }
  list.classList.add("sized");
}
