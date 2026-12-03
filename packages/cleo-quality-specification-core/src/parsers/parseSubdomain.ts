export function parseSubdomain(text: string): string | undefined {
  const match = text.match(/Subdomain\s*:?\s*([a-zA-Z0-9-]+)/i);

  return match?.[1];
}
