import fs from "node:fs/promises";

const path = "data/sources.json";
const sources = JSON.parse(await fs.readFile(path, "utf8"));
const source = sources.find(item => item.id === "SRC-EIAR-50080323");
if (!source) throw new Error("SRC-EIAR-50080323 was not found in the source registry.");
source.specific_reference = "Volume 4, Appendix A16.2, page 37; DCC RPS 4049; additional identifier NIAH 50080323; Guinness Brewery, 98 James's Street; report describes a detached five-bay four-storey building over basement house, built c.1905.";
await fs.writeFile(path, JSON.stringify(sources, null, 2) + "\n");
console.log("Corrected SRC-EIAR-50080323 to Appendix A16.2, source-labelled page 37.");
