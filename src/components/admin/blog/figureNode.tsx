import { mergeAttributes, Node } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import { Trash2 } from "lucide-react";
import { inputClass } from "@/components/common";

export interface FigureAttrs { src: string; alt: string; caption: string; width: number | null; height: number | null }

/** Only pictures uploaded here. One pasted from another website is left out: it could vanish, and would track visitors. */
const OWN = /^https:\/\/res\.cloudinary\.com\/.+\/iqra\/images\/[a-f0-9]{32}$/;
const number = (v: string | null) => (v && /^\d+$/.test(v) ? Number(v) : null);

function read(img: Element | null, caption = ""): FigureAttrs | false {
  const src = img?.getAttribute("src") ?? "";
  if (!img || !OWN.test(src)) return false;
  return { src, alt: img.getAttribute("alt") ?? "", caption, width: number(img.getAttribute("width")), height: number(img.getAttribute("height")) };
}

/** The picture in the editor, with its caption and description right below it. */
function FigureView({ node, updateAttributes, deleteNode, selected, editor }: NodeViewProps) {
  const a = node.attrs as FigureAttrs;
  const field = `${inputClass} min-h-10! py-2! text-sm`;
  return (
    <NodeViewWrapper as="figure" className={`rounded-2xl p-2 ring-1 ${selected ? "ring-2 ring-gold" : "ring-forest/15"}`}>
      <img src={a.src} alt={a.alt} width={a.width ?? undefined} height={a.height ?? undefined} draggable data-drag-handle className="mx-auto max-h-96 w-auto object-contain" />
      <div contentEditable={false} className="mt-2 flex flex-col gap-2 font-sans sm:flex-row">
        <input aria-label="Picture caption" placeholder="Caption shown under the picture (optional)" maxLength={300} value={a.caption} disabled={!editor.isEditable} onChange={(e) => updateAttributes({ caption: e.target.value })} className={field} />
        <input aria-label="Picture description for people who cannot see it" placeholder="Describe the picture (alt text)" maxLength={200} value={a.alt} disabled={!editor.isEditable} onChange={(e) => updateAttributes({ alt: e.target.value })} className={field} />
        <button type="button" aria-label="Remove this picture" title="Remove this picture" onClick={deleteNode} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-red-700 ring-1 ring-red-700/40 hover:bg-red-700 hover:text-white"><Trash2 aria-hidden className="h-4 w-4" /></button>
      </div>
    </NodeViewWrapper>
  );
}

export const Figure = Node.create({
  name: "figure",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return { src: { default: "" }, alt: { default: "" }, caption: { default: "" }, width: { default: null }, height: { default: null } };
  },
  parseHTML() {
    return [
      { tag: "figure", getAttrs: (el) => read(el.querySelector("img"), el.querySelector("figcaption")?.textContent ?? "") },
      { tag: "img", getAttrs: (el) => read(el) },
    ];
  },
  renderHTML({ node }) {
    const { caption, src, alt, width, height } = node.attrs as FigureAttrs;
    const img = ["img", mergeAttributes({ src, alt }, width && height ? { width, height } : {})] as const;
    return caption ? ["figure", {}, img, ["figcaption", {}, caption]] : ["figure", {}, img];
  },
  addNodeView() {
    return ReactNodeViewRenderer(FigureView);
  },
});
