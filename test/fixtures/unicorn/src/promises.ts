export async function both(): Promise<void> {
  await Promise.all([await load(), save()]);
}
