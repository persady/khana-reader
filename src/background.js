const pending = new Map();

browser.browserAction.onClicked.addListener(async (tab) => {
  try {
    await browser.tabs.executeScript(tab.id, { file: "lib/Readability.js" });
    const [article] = await browser.tabs.executeScript(tab.id, { file: "extract.js" });
    if (!article) throw new Error("no article");
    const id = crypto.randomUUID();
    pending.set(id, article);
    await browser.tabs.update(tab.id, { url: browser.runtime.getURL("reader.html?id=" + id) });
  } catch (e) {
    console.error(e);
    browser.browserAction.setBadgeText({ text: "!", tabId: tab.id });
  }
});

browser.runtime.onMessage.addListener((msg) => {
  const article = pending.get(msg.id);
  pending.delete(msg.id);
  return Promise.resolve(article);
});
