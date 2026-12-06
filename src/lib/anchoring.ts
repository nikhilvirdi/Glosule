import {
  createTextQuoteSelectorMatcher,
  describeTextQuote,
} from "@apache-annotator/dom";
import type { Quote } from "./storage";
export async function describe(root: Element, range: Range): Promise<Quote> {
  const { exact, prefix, suffix } = await describeTextQuote(range, root, {
    minimumQuoteLength: range.toString().length + 64,
    maxWordLength: 0,
  });
  return { exact, prefix: prefix ?? "", suffix: suffix ?? "" };
}
export async function match(
  root: Element,
  quote: Quote,
): Promise<Range | null> {
  if (!quote.exact) return null;
  const contextual = await uniqueMatch(root, quote);
  if (contextual || (!quote.prefix && !quote.suffix)) return contextual;
  return uniqueMatch(root, { exact: quote.exact, prefix: "", suffix: "" });
}

async function uniqueMatch(root: Element, quote: Quote): Promise<Range | null> {
  const matcher = createTextQuoteSelectorMatcher({
    type: "TextQuoteSelector",
    ...quote,
  });
  let result: Range | null = null;
  for await (const range of matcher(root)) {
    if (result) return null;
    result = range;
  }
  return result;
}
