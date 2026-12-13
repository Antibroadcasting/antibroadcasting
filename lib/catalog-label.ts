/**
 * Turns a public image path into the "File · Name_Part.ext" catalog label
 * used on framed photos, so the label always matches the real file.
 *
 *   /images/about/crew-at-press.jpg  ->  File · Crew_At_Press.jpg
 *   /images/about/MJP_5273.JPG       ->  File · MJP_5273.jpg
 */
export function catalogLabel(src: string): string {
  const file = src.split("?")[0].split("/").pop() ?? "";
  const dot = file.lastIndexOf(".");
  const base = dot > 0 ? file.slice(0, dot) : file;
  const ext = dot > 0 ? file.slice(dot + 1).toLowerCase() : "";
  const name = base
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("_");
  return `File · ${name}${ext ? `.${ext}` : ""}`;
}
