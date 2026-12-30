/**
 * Joins the text files in docs/report into one Word file and one PDF.
 * Run "npm install" once in this folder, then "npm run build". It needs LibreOffice, Poppler and ffmpeg.
 *
 * Text files use simple Markdown: ## and ### headings, paragraphs, "1." lists, tables,
 * "- " lists, **bold**, and pictures as ![Title](diagrams/name.png). A line "Table: Title" before a
 * table gives it a title. The first line starting with # is only for the reader.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as d from "docx";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const name = "Group2_ECommerceStore_Report";
const people = { K: "Kaynat Tahir", A: "Ayesha Majeed", U: "Umar Aziz", Me: "Adeel Ahmad" };
const { K, A, U, Me } = people;
const rollNumbers = { [K]: "232668", [A]: "232662", [U]: "232657", [Me]: "232693" };

// The 15 sections and their order come from the project PDF.
const sections = [
  ["Problem Statement", [["01-problem.md", K]]],
  ["Actors (Users)", [["02-actors.md", K]]],
  ["Scope", [["03-scope.md", K]]],
  ["Business Rules", [["04-business-rules.md", A]]],
  ["Requirements (SRS)", [["05-requirements-kaynat.md", K, "Requirements FR-01 to FR-08, NFR-01 and NFR-02"], ["05-requirements-ayesha.md", A, "Requirements FR-09 to FR-14, NFR-03 and NFR-04"], ["05-requirements-umar.md", U, "Requirements FR-15 to FR-20, NFR-05 and NFR-06"], ["05-requirements-adeel.md", Me]]],
  ["Use Case Model", [["06-use-case-diagram.md", U, "Use case diagram"], ["06-place-order.md", K, "UC-01 Place Order"], ["06-request-return.md", A, "UC-02 Request Return"], ["06-deliver-order.md", U, "UC-03 Deliver Order"], ["06-approve-seller.md", Me]]],
  ["Prototype", [["07-prototype.md", Me]]],
  ["Analysis Models", [["08-domain-model.md", Me], ["08-place-order.md", K, "Sequence diagrams of Place Order"], ["08-request-return.md", A, "Sequence diagrams of Request Return"], ["08-deliver-order.md", U, "Sequence diagrams of Deliver Order"]]],
  ["Verification", [["09-check-adeel.md", Me], ["09-review-returns.md", Me], ["09-review-delivery.md", Me], ["09-review-architecture.md", Me], ["09-defect-log.md", "all members", "Defect log and corrected models"]]],
  ["Architecture and Design", [["10-architecture.md", Me]]],
  ["Behavior Models", [["11-orders.md", Me], ["11-returns.md", A, "Returns: state machine and activity diagram"]]],
  ["Design Patterns", [["12-strategy.md", K, "Strategy"], ["12-state.md", A, "State"], ["12-observer.md", Me]]],
  ["Implementation", [["13-implementation.md", Me]]],
  ["Testing Requirements", [["14-testing.md", Me]]],
  ["Final Report and Presentation", [["15-presentation.md", Me]]],
];
const roles = [
  [K, "Ordering", "Sections 1, 2 and 3, UC-01 Place Order, Strategy pattern"],
  [A, "Returns", "Section 4, UC-02 Request Return, State pattern"],
  [U, "Delivery", "Use case diagram, UC-03 Deliver Order, the packing list in Java"],
  [Me, "Website and architecture", "Sections 7, 9 and 10, UC-04 Approve Seller, domain model, behavior models of an order, Observer pattern, traceability matrix, final report"],
];

const font = "Times New Roman";
const page = { width: 11906, height: 16838 };
const margin = 1304;
const portraitWidth = page.width - margin * 2;
const landscapeWidth = page.height - margin * 2;

function runs(text, base = {}) {
  return text.replaceAll("`", "").split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((part) =>
    part.startsWith("**") ? new d.TextRun({ ...base, text: part.slice(2, -2), bold: true }) : new d.TextRun({ ...base, text: part }));
}
const para = (text, options = {}, base) => new d.Paragraph({ spacing: { after: 140, line: 276 }, ...options, children: runs(text, base) });
const caption = (text, options) => para(text, { alignment: d.AlignmentType.CENTER, spacing: { before: 60, after: 200 }, ...options }, { size: 21 });

function table(rows, width) {
  // Columns follow the length of their text, but no word may be cut.
  const count = rows[0].length;
  const need = rows[0].map((_, c) => {
    const longest = Math.max(...rows.map((r) => (r[c] ?? "").length));
    const word = Math.max(...rows.flatMap((r) => (r[c] ?? "").replaceAll("**", "").split(/\s+/).map((w) => w.length)));
    return { min: Math.min(word * 130 + 260, width * 0.62), want: Math.sqrt(longest) };
  });
  const spare = Math.max(0, width - need.reduce((s, n) => s + n.min, 0));
  const wants = need.reduce((s, n) => s + n.want, 0);
  let widths = need.map((n) => n.min + (spare * n.want) / wants);
  const total = widths.reduce((s, w) => s + w, 0);
  widths = widths.map((w) => Math.floor((w * width) / total));
  const line = { style: d.BorderStyle.SINGLE, size: 4, color: "000000" };
  return new d.Table({
    width: { size: widths.reduce((s, w) => s + w, 0), type: d.WidthType.DXA },
    columnWidths: widths,
    borders: { top: line, bottom: line, left: line, right: line, insideHorizontal: line, insideVertical: line },
    rows: rows.map((row, r) => new d.TableRow({
      tableHeader: r === 0,
      cantSplit: true,
      children: Array.from({ length: count }, (_, c) => new d.TableCell({
        width: { size: widths[c], type: d.WidthType.DXA },
        margins: { top: 50, bottom: 50, left: 90, right: 90 },
        children: [new d.Paragraph({ children: runs(row[c] ?? "", { size: 21, bold: r === 0 }) })],
      })),
    })),
  });
}

function build(pages) {
  const parts = [{ landscape: false, children: [] }];
  const add = (...items) => parts.at(-1).children.push(...items);
  const turn = (landscape) => { if (parts.at(-1).landscape !== landscape) parts.push({ landscape, children: [] }); };
  const toc = [];
  let figure = 0, tableNo = 0, lists = 0, marks = 0;
  const missing = [];
  const heading = (level, text) => {
    const id = "h" + ++marks;
    if (level < 3) toc.push({ title: text, level, href: id, page: pages?.[id] ?? 1 });
    add(new d.Paragraph({ heading: [d.HeadingLevel.HEADING_1, d.HeadingLevel.HEADING_2, d.HeadingLevel.HEADING_3][level - 1], children: [new d.Bookmark({ id, children: [new d.TextRun(text)] })] }));
  };

  sections.forEach(([title, files], i) => {
    turn(false);
    const no = i + 1;
    heading(1, `${no}. ${title}`);
    let sub = 0;
    for (const [file, owner, label] of files) {
      if (!existsSync(join(root, file))) {
        missing.push(file);
        if (label) heading(2, `${no}.${++sub} ${label}`);
        add(para(`This part is not handed in yet. It is written by ${owner}.`));
        continue;
      }
      const lines = readFileSync(join(root, file), "utf8").split("\n");
      let list = null, turned = false;
      for (let n = 0; n < lines.length; n++) {
        const text = lines[n].trim();
        const item = /^\d+\. (.*)/.exec(text);
        const bullet = /^- (.*)/.exec(text);
        if (!item && text) list = null;
        if (!text || text.startsWith("# ")) continue;
        if (text === "<!-- landscape -->") turned = true, turn(true);
        else if (text === "<!-- portrait -->") turned = false, turn(false);
        else if (text.startsWith("### ")) heading(3, text.slice(4));
        else if (text.startsWith("## ")) heading(2, `${no}.${++sub} ${text.slice(3)}`);
        else if (item) add(para(item[1], { numbering: { reference: "steps", level: 0, instance: (list ??= ++lists) }, spacing: { after: 80, line: 276 } }));
        else if (bullet) add(para(bullet[1], { numbering: { reference: "bullets", level: 0 }, spacing: { after: 80, line: 276 } }));
        else if (text.startsWith("Table: ")) add(caption(`Table ${++tableNo}. ${text.slice(7)}`, { keepNext: true, spacing: { before: 160, after: 80 } }));
        else if (text.startsWith("|")) {
          const rows = [];
          for (; lines[n]?.trim().startsWith("|"); n++) rows.push(lines[n].trim().slice(1, -1).split("|").map((c) => c.trim()));
          n--;
          rows.splice(1, 1);
          add(table(rows, turned ? landscapeWidth : portraitWidth), new d.Paragraph({ spacing: { after: 120 }, children: [] }));
        } else if (text.startsWith("![")) {
          const [, alt, path, wide] = /^!\[(.+?)\]\((\S+?)(?: "(landscape)")?\)$/.exec(text);
          // Every picture is printed in black and white.
          const data = execFileSync("ffmpeg", ["-v", "error", "-i", join(root, path), "-vf", "format=gray", "-f", "image2pipe", "-c:v", "png", "-"], { maxBuffer: 1e8 });
          const [w, h] = [data.readUInt32BE(16), data.readUInt32BE(20)];
          if (wide) turn(true);
          const room = wide ? [landscapeWidth / 15, 545] : [path.startsWith("screens/") ? 410 : portraitWidth / 15, path.includes("package") ? 390 : 660];
          const scale = Math.min(room[0] / w, room[1] / h, 0.72);
          add(new d.Paragraph({ alignment: d.AlignmentType.CENTER, keepNext: true, children: [new d.ImageRun({ type: "png", data, transformation: { width: Math.round(w * scale), height: Math.round(h * scale) }, altText: { name: alt, title: alt, description: alt } })] }),
            caption(`Figure ${++figure}. ${alt}`));
          if (wide) turn(turned);
        } else add(para(text));
      }
    }
  });

  const center = (text, size, options = {}) => new d.Paragraph({ alignment: d.AlignmentType.CENTER, ...options, children: [new d.TextRun({ text, size, bold: options.bold })] });
  const front = [
    center("Government College University Faisalabad", 32, { bold: true, spacing: { before: 1200, after: 200 } }),
    center("Department of Software Engineering", 26, { spacing: { after: 80 } }),
    center("BS Software Engineering, Semester 7 (Morning)", 26, { spacing: { after: 1000 } }),
    center("Object Oriented Analysis and Design, 3(2-1)", 28, { spacing: { after: 200 } }),
    center("Semester Project Report", 28, { spacing: { after: 800 } }),
    center("E-Commerce Store", 44, { bold: true, spacing: { after: 160 } }),
    center("Project name: Rakhlo", 26, { spacing: { after: 900 } }),
    center("Submitted to", 26, { bold: true, spacing: { after: 100 } }),
    center("Rizwana Usman", 26, { spacing: { after: 700 } }),
    center("Submitted by", 26, { bold: true, spacing: { after: 100 } }),
    center("Group 2", 26, { spacing: { after: 160 } }),
    ...Object.values(people).map((p) => center(`${p}, ${rollNumbers[p]}`, 26, { spacing: { after: 80 } })),
    center("December 2026", 26, { spacing: { before: 800 } }),
  ];
  const title = (text, pageBreakBefore) => new d.Paragraph({ pageBreakBefore, keepNext: true, spacing: { before: 0, after: 200 }, children: [new d.TextRun({ text, bold: true, size: 32 })] });
  const start = [
    title("Group Members and Their Roles"),
    table([["Member", "Roll number", "Role", "Main parts of the report"], ...roles.map(([member, ...rest]) => [member, rollNumbers[member], ...rest])], portraitWidth),
    new d.Paragraph({ spacing: { after: 160 }, children: [] }),
    para("Every member also wrote requirements and committed their own Java code. The reviews in section 9 were done by Adeel Ahmad."),
    title("Table of Contents", true),
    new d.TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-2", cachedEntries: toc }),
  ];
  const footer = { default: new d.Footer({ children: [new d.Paragraph({ alignment: d.AlignmentType.CENTER, children: [new d.TextRun({ children: [d.PageNumber.CURRENT], size: 20 })] })] }) };
  const around = { top: margin, bottom: margin, left: margin, right: margin };
  const layout = (landscape, extra = {}) => ({ type: d.SectionType.NEXT_PAGE, ...extra, page: { size: { ...page, orientation: landscape ? d.PageOrientation.LANDSCAPE : d.PageOrientation.PORTRAIT }, margin: around } });
  const head = (size, before, after) => ({ run: { font, size, bold: true, italics: false, color: "000000" }, paragraph: { spacing: { before, after }, keepNext: true } });
  const entry = (id, left) => ({ id, name: id === "TOC1" ? "toc 1" : "toc 2", basedOn: "Normal", next: "Normal", run: { font, size: 22, color: "000000" }, paragraph: { spacing: { after: 10 }, indent: { left }, tabStops: [{ type: d.TabStopType.RIGHT, position: portraitWidth, leader: d.LeaderType.DOT }] } });
  const doc = new d.Document({
    title: "E-Commerce Store, Semester Project Report",
    creator: "Group 2",
    styles: {
      default: { document: { run: { font, size: 24, color: "000000" } }, heading1: head(32, 360, 180), heading2: head(27, 280, 120), heading3: head(24, 200, 100), heading4: head(24, 160, 80), heading5: head(24, 160, 80), heading6: head(24, 160, 80), title: head(32, 0, 200), hyperlink: { run: { color: "000000", underline: { type: d.UnderlineType.NONE } } } },
      paragraphStyles: [entry("TOC1", 0), entry("TOC2", 360)],
    },
    numbering: { config: [{ reference: "bullets", levels: [{ level: 0, format: d.LevelFormat.BULLET, text: "\u2022", alignment: d.AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 260 } } } }] }, { reference: "steps", levels: [{ level: 0, format: d.LevelFormat.DECIMAL, text: "%1.", alignment: d.AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 380 } } } }] }] },
    sections: [
      { properties: layout(false), children: front },
      { properties: layout(false), footers: footer, children: start },
      ...parts.filter((p) => p.children.length).map((p) => ({ properties: layout(p.landscape), footers: footer, children: p.children })),
    ],
  });
  return { doc, toc, missing };
}

const docx = join(root, name + ".docx");
async function write(pages) {
  const made = build(pages);
  writeFileSync(docx, await d.Packer.toBuffer(made.doc));
  execFileSync("soffice", ["--headless", "--convert-to", "pdf", "--outdir", root, docx], { stdio: "ignore", timeout: 50_000 });
  return made;
}
// The first run shows on which page each heading lands, the second writes those numbers.
const first = await write();
const flat = (s) => s.replace(/\s+/g, " ").trim();
const text = execFileSync("pdftotext", ["-layout", join(root, name + ".pdf"), "-"], { encoding: "utf8", maxBuffer: 1e8 }).split("\f").map((p) => p.split("\n").map(flat));
const pages = {};
let from = 0;
for (const { title, href } of first.toc) {
  const at = text.findIndex((lines, i) => i >= from && lines.includes(flat(title)));
  if (at < 0) throw new Error("Heading not found in the PDF: " + title);
  pages[href] = at + 1;
  from = at;
}
const { missing } = await write(pages);
console.log(`${text.length - 1} pages. Not handed in yet: ${missing.length ? missing.join(", ") : "nothing"}.`);
