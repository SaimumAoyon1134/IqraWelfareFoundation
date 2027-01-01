import { useEffect, useRef, useState, type ReactNode } from "react";
import { createDocument } from "@tiptap/core";
import { TextAlign } from "@tiptap/extension-text-align";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import {
  AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, ImagePlus, Italic, Link2, List, ListOrdered, Minus, Quote, Redo2, Underline, Undo2, Unlink, type LucideIcon,
} from "lucide-react";
import { checkImageFile } from "@/components/admin/content/forms";
import { Button, inputClass } from "@/components/common";
import { ApiError } from "@/services/api";
import { mediaService } from "@/services/mediaService";
import type { Language } from "@/types";
import { cn } from "@/utils/cn";
import { Figure } from "./figureNode";

const ALIGNMENTS: { value: string; label: string; icon: LucideIcon }[] = [
  { value: "left", label: "Align left", icon: AlignLeft }, { value: "center", label: "Align centre", icon: AlignCenter },
  { value: "right", label: "Align right", icon: AlignRight }, { value: "justify", label: "Justify", icon: AlignJustify },
];

/** Accepts what people type ("example.org", an email address, "/donations") and returns a safe address, or null. */
export function normaliseLink(raw: string): string | null {
  const v = raw.trim();
  if (!v || /\s/.test(v)) return null;
  if (/^(https?:\/\/[^/]+|mailto:.+@.+|tel:\+?[\d-]+$|\/(?!\/))/i.test(v)) return v;
  if (/^[^@/:]+@[^@/:]+\.[^@/:]+$/.test(v)) return `mailto:${v}`;
  if (/^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(v)) return `https://${v}`;
  return null;
}

function Tool({ label, icon: Icon, active, disabled, onClick }: { label: string; icon: LucideIcon; active?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button" aria-label={label} title={label} aria-pressed={active} disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} // keep the selection in the text
      onClick={onClick}
      className={cn("grid h-9 w-9 place-items-center rounded-lg transition-colors disabled:opacity-35", active ? "bg-forest text-white" : "text-forest hover:bg-forest/10")}
    >
      <Icon aria-hidden className="h-[1.125rem] w-[1.125rem]" />
    </button>
  );
}
const Group = ({ children }: { children: ReactNode }) => <div className="flex items-center gap-0.5 border-r border-forest/15 pr-1.5 last:border-0">{children}</div>;

function Toolbar({ editor, onLink, onImage, uploading }: { editor: Editor; onLink: () => void; onImage: () => void; uploading: boolean }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: [1, 2, 3, 4].find((level) => e.isActive("heading", { level })) ?? 0,
      bold: e.isActive("bold"), italic: e.isActive("italic"), underline: e.isActive("underline"), link: e.isActive("link"),
      bullet: e.isActive("bulletList"), ordered: e.isActive("orderedList"), quote: e.isActive("blockquote"),
      align: ALIGNMENTS.find((a) => e.isActive({ textAlign: a.value }))?.value ?? "left",
      undo: e.can().undo(), redo: e.can().redo(),
    }),
  });
  const run = () => editor.chain().focus();
  return (
    <div role="toolbar" aria-label="Text formatting" className="sticky top-[4.25rem] z-10 flex flex-wrap items-center gap-1.5 rounded-t-xl border-b border-forest/15 bg-mist px-2 py-1.5">
      <select
        aria-label="Text style" value={s.block}
        onChange={(e) => { const level = Number(e.target.value); if (level) run().setHeading({ level: level as 1 | 2 | 3 | 4 }).run(); else run().setParagraph().run(); }}
        className="h-9 rounded-lg bg-white pl-3 text-sm font-semibold text-forest ring-1 ring-forest/20"
      >
        <option value={0}>Paragraph</option>
        {[1, 2, 3, 4].map((l) => <option key={l} value={l}>Heading {l}</option>)}
      </select>
      <Group>
        <Tool label="Bold" icon={Bold} active={s.bold} onClick={() => run().toggleBold().run()} />
        <Tool label="Italic" icon={Italic} active={s.italic} onClick={() => run().toggleItalic().run()} />
        <Tool label="Underline" icon={Underline} active={s.underline} onClick={() => run().toggleUnderline().run()} />
      </Group>
      <Group>{ALIGNMENTS.map((a) => <Tool key={a.value} label={a.label} icon={a.icon} active={s.align === a.value} onClick={() => run().setTextAlign(a.value).run()} />)}</Group>
      <Group>
        <Tool label="Bulleted list" icon={List} active={s.bullet} onClick={() => run().toggleBulletList().run()} />
        <Tool label="Numbered list" icon={ListOrdered} active={s.ordered} onClick={() => run().toggleOrderedList().run()} />
        <Tool label="Quotation" icon={Quote} active={s.quote} onClick={() => run().toggleBlockquote().run()} />
      </Group>
      <Group>
        <Tool label="Link" icon={Link2} active={s.link} onClick={onLink} />
        <Tool label="Insert picture" icon={ImagePlus} disabled={uploading} onClick={onImage} />
        <Tool label="Dividing line" icon={Minus} onClick={() => run().setHorizontalRule().run()} />
      </Group>
      <Group>
        <Tool label="Undo" icon={Undo2} disabled={!s.undo} onClick={() => run().undo().run()} />
        <Tool label="Redo" icon={Redo2} disabled={!s.redo} onClick={() => run().redo().run()} />
      </Group>
    </div>
  );
}

interface Props { id: string; label: string; language: Language; value: string; onChange: (html: string) => void; error?: string | undefined }

/** Writing area for one language. Each language has its own, and both stay alive, so switching tabs keeps text and undo history. */
export function RichTextEditor({ id, label, language, value, onChange, error }: Props) {
  const notify = useRef(onChange);
  notify.current = onChange;
  const file = useRef<HTMLInputElement>(null);
  const [percent, setPercent] = useState<number | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] }, code: false, codeBlock: false, strike: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", protocols: ["mailto", "tel"], HTMLAttributes: { target: null, rel: null } },
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Figure,
    ],
    content: value,
    editorProps: { attributes: { id, role: "textbox", "aria-multiline": "true", "aria-label": label, lang: language, class: "article-body min-h-96 px-4 py-5 outline-none sm:px-6" } },
    onUpdate: ({ editor: e }) => notify.current(e.isEmpty ? "" : e.getHTML()),
  });

  // After a save the form holds the server's copy. Replace the text only if it really differs: doing it always would move the cursor and empty the undo history.
  useEffect(() => {
    if (!editor || value === (editor.isEmpty ? "" : editor.getHTML())) return;
    if (!createDocument(value, editor.schema).eq(editor.state.doc)) editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);

  useEffect(() => {
    if (!editor) return;
    const el = editor.view.dom;
    el.setAttribute("aria-invalid", String(!!error));
    if (error) el.setAttribute("aria-describedby", `${id}-error`); else el.removeAttribute("aria-describedby");
  }, [editor, error, id]);

  if (!editor) return <div className="h-96 animate-pulse rounded-xl bg-mist" />;

  const upload = async (picked: File | undefined) => {
    if (file.current) file.current.value = ""; // choosing the same file again must work
    if (!picked) return;
    const bad = checkImageFile(picked);
    setProblem(bad);
    if (bad) return;
    setPercent(0);
    try {
      const r = await mediaService.uploadImage(picked, setPercent);
      editor.chain().focus().insertContent({ type: "figure", attrs: { src: r.url, width: r.width ?? null, height: r.height ?? null } }).run();
    } catch (err) {
      setProblem(err instanceof ApiError ? err.message : "The upload failed. Please try again.");
    } finally {
      setPercent(null);
    }
  };
  const applyLink = () => {
    const href = normaliseLink(link ?? "");
    if (!href) { setProblem("Enter a web address such as https://example.org, an email address, or a page of this site such as /donations."); return; }
    const chain = editor.chain().focus().extendMarkRange("link");
    // With nothing selected the address itself becomes the linked text.
    if (editor.state.selection.empty && !editor.isActive("link")) chain.insertContent({ type: "text", text: href.replace(/^mailto:/, ""), marks: [{ type: "link", attrs: { href } }] }).run();
    else chain.setLink({ href }).run();
    setProblem(null);
    setLink(null);
  };

  const shown = problem ?? error;
  return (
    <div>
      <div className={cn("rounded-xl bg-white ring-1 focus-within:ring-2", error ? "ring-2 ring-red-700" : "ring-forest/45 focus-within:ring-forest")}>
        <Toolbar editor={editor} uploading={percent !== null} onImage={() => file.current?.click()} onLink={() => { setProblem(null); setLink(link === null ? ((editor.getAttributes("link").href as string | undefined) ?? "") : null); }} />
        {link !== null && (
          <div className="flex flex-wrap items-center gap-2 border-b border-forest/15 bg-mist/60 px-2 py-2">
            <input
              autoFocus aria-label="Link address" placeholder="https://example.org or /donations" value={link} onChange={(e) => setLink(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyLink(); } else if (e.key === "Escape") { setLink(null); editor.commands.focus(); } }}
              className={cn(inputClass, "min-h-10! min-w-0 flex-1 py-2!")}
            />
            <Button size="sm" onClick={applyLink}>Add link</Button>
            {editor.isActive("link") && <Button size="sm" variant="outline" leftIcon={<Unlink aria-hidden className="h-4 w-4" />} onClick={() => { editor.chain().focus().extendMarkRange("link").unsetLink().run(); setLink(null); }}>Remove link</Button>}
          </div>
        )}
        <EditorContent editor={editor} />
      </div>
      <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose a picture for the article" className="sr-only" tabIndex={-1} onChange={(e) => void upload(e.target.files?.[0])} />
      {percent !== null && <p role="status" className="mt-2 text-sm text-ink/70">Uploading the picture: {percent}%</p>}
      {shown && <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-medium text-red-700">{shown}</p>}
    </div>
  );
}
