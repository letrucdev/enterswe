const table = Array.from({ length: 5 }, (_, index) => ({ id: index + 1 }));

/** Stands in for: SELECT id FROM sale WHERE id > $1 ORDER BY id LIMIT 2 */
function readPage(afterId: number) {
  console.log(`read after ${afterId}`);
  return Promise.resolve(table.filter(({ id }) => id > afterId).slice(0, 2));
}

// #region pages
async function* sales() {
  let lastId = 0;
  for (;;) {
    const page = await readPage(lastId);
    if (page.length === 0) return;
    yield page;
    lastId = page.at(-1)!.id;
  }
}

for await (const page of sales()) {
  console.log(`send ${page.length} sales`);
}
// #endregion pages
