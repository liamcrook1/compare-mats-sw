export type Ask = { items: string; when: string; how: "deliver" | "collect"; postcode: string; name: string };
export function askMessage(a: Ask) {
  const where = a.postcode.trim() ? ` ${a.how === "deliver" ? "to" : "near"} ${a.postcode.trim().toUpperCase()}` : "";
  return ["Hello,", "", "Could you let me know the price and whether you have these in stock?", "", a.items.trim(), "",
    `${a.how === "deliver" ? "For delivery" : "To collect"}${where}${a.when.trim() ? `, needed ${a.when.trim()}` : ""}.`,
    `Please show prices without VAT${a.how === "deliver" ? " and any delivery charge separately" : ""}.`, "", "Thanks,", a.name.trim()].join("\n").trim();
}
/** Everyone goes in Bcc, so merchants cannot see who else was asked. */
export const mailLink = (emails: string[], a: Ask) =>
  `mailto:?bcc=${emails.map(encodeURIComponent).join(",")}&subject=${encodeURIComponent(`Price and stock check${a.postcode.trim() ? `, ${a.postcode.trim().toUpperCase()}` : ""}`)}&body=${encodeURIComponent(askMessage(a).replace(/\n/g, "\r\n"))}`;
