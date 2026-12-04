export function parseDomain(text: string): string | undefined {
  const lines = text.split("\n").map((line) => line.trim());

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];

    const inlineMatch = line.match(/^Domain\s*:\s*(.+)$/i);

    if (inlineMatch) {
      return inlineMatch[1].trim();
    }

    if (/^Domain$/i.test(line)) {
      const nextLine = lines[index + 1]?.trim();

      return nextLine || undefined;
    }
  }

  return undefined;
}
