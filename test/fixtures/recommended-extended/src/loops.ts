export function print(lines: string[]): void {
  for (let i = 0; i < lines.length; i++) {
    write(i, lines[i]);
  }
}
