// The caller fetches one extra row so a full final page has no next cursor.
export function cursorPage<T extends { _id: unknown }>(rows: T[], limit: number) {
  const items = rows.slice(0, limit);
  return { items, nextCursor: rows.length > limit ? items.at(-1)?._id : null };
}
