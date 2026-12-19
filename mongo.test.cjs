const assert = require("node:assert/strict");
const openStore = require("./storage.cjs");
process.env.MONGODB_URI = "mongodb://127.0.0.1:27179";
process.env.MONGODB_DB = "stockcenter_test_" + Date.now();
const seed = { products: [{ id: "sample" }], settings: {} };
(async () => {
  let store = await openStore(seed);
  await Promise.all([
    store.save("create", { id: "a" }),
    store.save("create", { id: "b" }),
  ]);
  await store.save("update", { id: "a", price: 50 });
  await store.save("settings", { address: "تهران" });
  await store.close();
  store = await openStore(seed);
  const data = await store.read();
  assert.equal(data.products.length, 3);
  assert.equal(data.products.find((p) => p.id === "a").price, 50);
  assert.equal(data.settings.address, "تهران");
  for (const p of data.products) await store.save("delete", p);
  await store.close();
  store = await openStore(seed);
  assert.deepEqual((await store.read()).products, []);
  await store.close();
  console.log("MongoDB persistence passed");
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
