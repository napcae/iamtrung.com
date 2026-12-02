// Typographic quotes for markdown blockquotes (testimonials and pull quotes).
// Straight "…" in a serif italic quote looks unfinished; brand/guidelines.md §5
// asks for “…” on every testimonial. Only blockquote lines are touched, so links,
// code and frontmatter elsewhere in the file stay byte-for-byte as written in
// TrungOPS. Apostrophes are left straight to match the rest of the site.

const OPENS_AFTER = /[\s([{—–-]/

export function curlyDoubleQuotes(text) {
  let out = ""
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch !== '"') {
      out += ch
      continue
    }
    const prev = i === 0 ? "" : text[i - 1]
    out += prev === "" || OPENS_AFTER.test(prev) ? "“" : "”"
  }
  return out
}

export function curlyQuotesInBlockquotes(markdown) {
  return markdown
    .split("\n")
    .map((line) => {
      const match = line.match(/^(\s*(?:>\s?)+)(.*)$/)
      return match ? match[1] + curlyDoubleQuotes(match[2]) : line
    })
    .join("\n")
}
