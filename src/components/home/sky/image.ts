const latest = new WeakMap<Element, HTMLImageElement>();

/**
 * Hangs a drawing as an image, with its custom properties resolved in place.
 * Moving a live SVG makes Firefox and Safari blur every cloud again on every frame;
 * an image is painted once.
 */
export async function paint(place: Element, svg: string, copies = 1) {
  const style = getComputedStyle(place);
  const resolved = svg.replace(/var\((--[\w-]+)\)/g, (_, name) =>
    style.getPropertyValue(name).trim(),
  );
  const image = new Image();
  image.alt = "";
  image.src = `data:image/svg+xml,${encodeURIComponent(resolved)}`;
  latest.set(place, image);
  await image.decode().catch(() => {});
  // A newer drawing or theme may have come along while this one was decoding.
  if (latest.get(place) !== image) return;
  place.replaceChildren(image);
  for (let i = 1; i < copies; i++) place.append(image.cloneNode());
}
