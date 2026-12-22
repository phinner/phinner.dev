/**
 * Turns a drawing into an image, with its custom properties resolved where it will hang.
 * Moving a live SVG makes Firefox and Safari blur every cloud again on every frame;
 * an image is painted once.
 */
export async function toImage(svg: string, place: Element): Promise<HTMLImageElement> {
  const style = getComputedStyle(place);
  const resolved = svg.replace(/var\((--[\w-]+)\)/g, (_, name) =>
    style.getPropertyValue(name).trim(),
  );
  const image = new Image();
  image.alt = "";
  image.src = `data:image/svg+xml,${encodeURIComponent(resolved)}`;
  await image.decode().catch(() => {});
  return image;
}
