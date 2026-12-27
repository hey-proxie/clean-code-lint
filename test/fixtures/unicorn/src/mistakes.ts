export function fill(template: string, value: string): string {
  return template.replace("{name}", value);
}
