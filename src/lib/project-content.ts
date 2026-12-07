// The project page's "What's Inside & How the Project Ran" field is one rich-text editor in the admin
// (Laravel CorporateCrudController, `project_content`). The page still shows its parts as separate
// sections, as in the design: each <h2> starts a section, and each <h3> in it starts an item (a card
// under the first section, a step under the ones after it). Plain HTML without headings stays as is.

export type ProjectContentItem = {
  /** Inner HTML of the <h3>. */
  title: string;
  html: string;
  /** The item's first image, taken out of `html` to show as the card photo. */
  image: string | null;
};

export type ProjectContentSection = {
  /** Inner HTML of the <h2>; null for text before the first heading. */
  title: string | null;
  /** HTML between the heading and the first item. */
  intro: string;
  items: ProjectContentItem[];
};

const IMG = /<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)["'][^>]*>/i;
// Paragraphs and figures left empty once their image is taken out.
const EMPTY_BLOCK = /<(p|figure)\b[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/\1>/gi;

const isBlank = (html: string) => html.replace(/<[^>]*>|&nbsp;|\s/g, "") === "" && !IMG.test(html);

function headingSplit(html: string, tag: "h2" | "h3") {
  const open = new RegExp(`(?=<${tag}[\\s>])`, "i");
  const heading = new RegExp(`^<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, "i");
  const [lead, ...rest] = html.split(open);
  return {
    lead: heading.test(lead) ? "" : lead,
    parts: [...(heading.test(lead) ? [lead] : []), ...rest].map((part) => {
      const m = part.match(heading)!;
      return { title: m[1].trim(), body: part.slice(m[0].length) };
    }),
  };
}

export function splitProjectContent(html: string): ProjectContentSection[] {
  const toSection = (title: string | null, body: string): ProjectContentSection => {
    const { lead, parts } = headingSplit(body, "h3");
    return {
      title,
      intro: isBlank(lead) ? "" : lead.trim(),
      items: parts.map(({ title: itemTitle, body: itemBody }) => {
        const image = itemBody.match(IMG)?.[1] ?? null;
        const rest = image ? itemBody.replace(IMG, "").replace(EMPTY_BLOCK, "") : itemBody;
        return { title: itemTitle, html: isBlank(rest) ? "" : rest.trim(), image };
      }),
    };
  };

  const { lead, parts } = headingSplit(html, "h2");
  return [
    ...(isBlank(lead) ? [] : [toSection(null, lead)]),
    ...parts.map(({ title, body }) => toSection(title, body)),
  ];
}
