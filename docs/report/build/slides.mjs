/** Makes the slides for the 15 minute presentation. Run "npm run slides". Plain black on white, like the report. */
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pptxgen from "pptxgenjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 inches
pptx.title = "E-Commerce Store, Group 2";
const font = "Times New Roman";
const black = "000000";
let page = 0;

function picture(path) {
  const data = execFileSync("ffmpeg", ["-v", "error", "-i", join(root, path), "-vf", "format=gray", "-f", "image2pipe", "-c:v", "png", "-"], { maxBuffer: 1e8 });
  return { data: "image/png;base64," + data.toString("base64"), ratio: data.readUInt32BE(16) / data.readUInt32BE(20) };
}
function place(slide, path, x, y, w, h) {
  const { data, ratio } = picture(path);
  const width = Math.min(w, h * ratio), height = width / ratio;
  slide.addImage({ data, x: x + (w - width) / 2, y: y + (h - height) / 2, w: width, h: height });
}
function slide(title, speaker, points, image) {
  const s = pptx.addSlide();
  s.addText(title, { x: 0.7, y: 0.4, w: 11.9, h: 0.8, fontFace: font, fontSize: 32, bold: true, color: black });
  const wide = image ? 5.2 : 11.9;
  if (points.length)
    s.addText(points.map((text) => ({ text, options: { bullet: true, breakLine: true, paraSpaceAfter: 10 } })), { x: 0.7, y: 1.4, w: wide, h: 5.2, valign: "top", fontFace: font, fontSize: 22, color: black });
  if (image) place(s, image, points.length ? 6.2 : 0.7, 1.35, points.length ? 6.5 : 11.9, 5.4);
  s.addText(speaker, { x: 0.7, y: 6.9, w: 6, h: 0.35, fontFace: font, fontSize: 14, color: black });
  s.addText(String(++page), { x: 11.6, y: 6.9, w: 1, h: 0.35, align: "right", fontFace: font, fontSize: 14, color: black });
}

const first = pptx.addSlide();
page++;
const line = (text, y, size, bold) => first.addText(text, { x: 1, y, w: 11.33, h: 0.8, align: "center", fontFace: font, fontSize: size, bold, color: black });
line("E-Commerce Store", 1.7, 48, true);
line("Project name: Rakhlo", 2.6, 26);
line("Object Oriented Analysis and Design, Semester Project", 3.5, 22);
line("Group 2: Kaynat Tahir, Ayesha Majeed, Umar Aziz, Adeel Ahmad", 4.4, 22);
line("Submitted to: Rizwana Usman", 5.1, 22);
line("Government College University Faisalabad", 5.8, 20);

const [K, A, U, Me] = ["Kaynat Tahir", "Ayesha Majeed", "Umar Aziz", "Adeel Ahmad"];
slide("The problem", K, ["Many customers pay for a parcel before they can see what is inside", "If the item is wrong, they wait for their money", "In Rakhlo the customer opens the parcel first", "They pay only for the items they keep"], "screens/7-open.png");
slide("Actors and modules", K, ["Actors: Customer, Seller, Warehouse Staff, Delivery Agent, Administrator", "Modules: product catalog, cart and checkout, payment, order tracking, returns and refunds", "24 functional and 8 non-functional requirements, 10 business rules", "Out of scope: real card payments, a mobile app, outside couriers"]);
slide("UC-01 Place Order", K, ["Live demo: keep an item and place an order", "If one item is short, nothing is ordered (BR-01)", "At most 5 of the same product (BR-02)", "The same request sent twice makes one order"], "diagrams/ssd-place-order.png");
slide("Strategy pattern: payment", K, ["Cash on delivery works up to Rs 50,000 (BR-03)", "The test card has no such limit", "Each way to pay is its own class", "Order does not need to know which one it is"], "diagrams/strategy-payment.png");
slide("UC-03 Deliver Order", U, ["Live demo: pack, take and deliver the order", "The customer checks every item at the door", "Accepted, Partly Accepted or Refused (BR-05)", "After 2 failed attempts the order is Cancelled (BR-09)"], "diagrams/08-deliver-order-system.png");
slide("Observer pattern: news about orders", U, ["OrderEvents tells every OrderListener after an order is saved", "ActivityLog writes the news to the log", "PackingList tells Warehouse Staff what to pack", "PackingList was added without changing PlaceOrder", "A listener that fails never undoes an order"], "diagrams/observer-pattern.png");
slide("UC-02 Request Return", A, ["Live demo: ask for a return", "Only within 7 days of acceptance (BR-07)", "A late customer is told the last return day", "A refund only after an inspection (BR-08)"], "diagrams/return-state-machine.png");
slide("State pattern: can it be returned?", A, ["Every order state answers this question itself", "Accepted allows it", "Partly Accepted allows it only for kept items", "All other states refuse"], "diagrams/return-state-pattern.png");
slide("UC-04 Approve Seller", Me, ["Live demo: approve a shop", "A person applies once with a shop name", "An Administrator approves or rejects", "Only then can the seller list products (BR-10)", "The decision and the new role are saved together"]);
slide("Architecture", Me, ["A website in Next.js and an order service in Java 21", "One PostgreSQL database", "The business rules are in the domain package", "The domain package uses no other package"], "diagrams/package-diagram.png");
slide("Domain model", Me, [], "diagrams/domain-model.png");
slide("Tests", Me, ["35 Java tests: 29 unit tests and 6 integration tests", "22 more tests for the website", "Boundary cases: 5 and 6 items, day 7 and day 8, Rs 50,000 and Rs 50,001", "Joining our parts broke one test. We found it, fixed it and wrote it in the defect log.", "The traceability matrix connects every requirement with its use case, class, code and test"]);
slide("Questions", "All members", ["Website: https://rakhlo-store.vercel.app"]);

await pptx.writeFile({ fileName: join(root, "Group2_ECommerceStore_Presentation.pptx") });
console.log(page + " slides.");
