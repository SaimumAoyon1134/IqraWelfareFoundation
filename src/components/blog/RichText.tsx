import { Fragment, useMemo, type ReactNode } from "react";
import { Link } from "react-router-dom";

/*
 * Shows an article written in the editor WITHOUT putting its HTML into the page. The text is parsed into an inert document
 * (scripts never run, nothing loads), and only the elements below are rebuilt as React elements, which escape everything.
 * The server cleans the HTML before storing it; this is the second, independent check.
 */

const IMAGE_HOST = "https://res.cloudinary.com/";
const WIDTHS = [480, 800, 1200, 1600];
const ALIGN: Record<string, string> = { center: "text-center", right: "text-right", justify: "text-justify" };
/** The page title is the only <h1>, so headings in the text move down one level. Their size follows what the writer chose. */
const HEADINGS = { H1: "h2", H2: "h3", H3: "h4", H4: "h5" } as const;
const PLAIN = { STRONG: "strong", B: "strong", EM: "em", I: "em", U: "u", S: "s", UL: "ul", OL: "ol", LI: "li", BLOCKQUOTE: "blockquote" } as const;

const children = (node: Node): ReactNode[] => Array.from(node.childNodes, (c, i) => <Fragment key={i}>{render(c)}</Fragment>);
const alignment = (el: HTMLElement) => ALIGN[el.style.textAlign];
const size = (v: string | null) => (v && /^\d{1,5}$/.test(v) ? Number(v) : undefined);

function renderLink(el: HTMLElement): ReactNode {
  const href = el.getAttribute("href") ?? "";
  if (/^\/(?!\/)/.test(href)) return <Link to={href}>{children(el)}</Link>;
  if (/^https?:\/\//i.test(href)) return <a href={href} target="_blank" rel="noopener noreferrer">{children(el)}</a>;
  if (/^(mailto:|tel:)/i.test(href)) return <a href={href}>{children(el)}</a>;
  return <>{children(el)}</>;
}

function renderImage(el: HTMLElement): ReactNode {
  const src = el.getAttribute("src") ?? "";
  if (!src.startsWith(IMAGE_HOST)) return null;
  const srcSet = src.includes("/f_auto,q_auto/") ? WIDTHS.map((w) => `${src.replace("/f_auto,q_auto/", `/c_limit,w_${w},f_auto,q_auto/`)} ${w}w`).join(", ") : undefined;
  return <img src={src} srcSet={srcSet} sizes="(min-width:768px) 44rem, 100vw" alt={el.getAttribute("alt") ?? ""} width={size(el.getAttribute("width"))} height={size(el.getAttribute("height"))} loading="lazy" decoding="async" />;
}

function render(node: Node): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (!(node instanceof HTMLElement)) return null;
  const tag = node.tagName;
  if (tag in PLAIN) { const Tag = PLAIN[tag as keyof typeof PLAIN]; return <Tag>{children(node)}</Tag>; }
  if (tag in HEADINGS) { const Tag = HEADINGS[tag as keyof typeof HEADINGS]; return <Tag className={alignment(node)} data-level={tag[1]}>{children(node)}</Tag>; }
  switch (tag) {
    case "P": return <p className={alignment(node)}>{node.childNodes.length > 0 ? children(node) : <br />}</p>;
    case "A": return renderLink(node);
    case "IMG": return renderImage(node);
    case "FIGURE": return <figure>{children(node)}</figure>;
    case "FIGCAPTION": return <figcaption>{children(node)}</figcaption>;
    case "BR": return <br />;
    case "HR": return <hr />;
    case "SCRIPT": case "STYLE": case "TEMPLATE": case "IFRAME": case "OBJECT": return null;
    default: return <>{children(node)}</>; // unknown wrapper: keep its words, drop the element
  }
}

export function RichText({ html }: { html: string }) {
  const content = useMemo(() => {
    const { body } = new DOMParser().parseFromString(html, "text/html");
    // The editor keeps an empty line after a closing picture or divider: it is for typing, not for reading.
    while (body.lastElementChild?.tagName === "P" && body.lastElementChild.childNodes.length === 0) body.lastElementChild.remove();
    return children(body);
  }, [html]);
  return <div className="article-body">{content}</div>;
}
