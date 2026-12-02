import test from "node:test"
import assert from "node:assert/strict"
import { curlyDoubleQuotes, curlyQuotesInBlockquotes } from "./typography.mjs"

test("curls a quote that wraps the whole line", () => {
  assert.equal(curlyDoubleQuotes('"Endless chaos."'), "“Endless chaos.”")
})

test("opens after a space, bracket or dash and closes after a letter or punctuation", () => {
  assert.equal(curlyDoubleQuotes('He said "go" (and "stop")'), "He said “go” (and “stop”)")
  assert.equal(curlyDoubleQuotes('slow —"really"'), "slow —“really”")
})

test("only touches blockquote lines", () => {
  const md = ['Body with "quotes" stays.', "", '> "A client quote."', ">", "> *Name, role*"].join("\n")
  const expected = ['Body with "quotes" stays.', "", "> “A client quote.”", ">", "> *Name, role*"].join("\n")
  assert.equal(curlyQuotesInBlockquotes(md), expected)
})

test("handles nested blockquote markers and leaves apostrophes alone", () => {
  assert.equal(curlyQuotesInBlockquotes('> > "It\'s fine."'), "> > “It's fine.”")
})
