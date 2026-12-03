export function parseDomain(text: string): string | undefined {
  const match = text.match(/Domain\s*:?\s*([a-zA-Z0-9-]+)/i);

  return match?.[1];
}
