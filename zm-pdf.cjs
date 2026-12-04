const fs = require("fs");
const path = require("path");
const { jsPDF } = require("jspdf");

const SRC = "C:\\Users\\mam00\\Documents\\ZM-Flyer";
const jobs = [
  ["flyer2-a5-dunkel.png", "flyer-a5-dunkel.pdf"],
  ["flyer2-a5-hell.png", "flyer-a5-hell.pdf"]
];

for (const [png, pdf] of jobs) {
  const data = fs.readFileSync(path.join(SRC, png)).toString("base64");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: [148, 210], compress: true });
  doc.addImage("data:image/png;base64," + data, "PNG", 0, 0, 148, 210);
  fs.writeFileSync(path.join(SRC, pdf), Buffer.from(doc.output("arraybuffer")));
  const kb = Math.round(fs.statSync(path.join(SRC, pdf)).size / 1024);
  console.log("PDF ok:", pdf, kb + " KB");
}