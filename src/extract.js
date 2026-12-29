(() => {
  const a = new Readability(document.cloneNode(true)).parse();
  return a && { title: a.title, byline: a.byline, content: a.content,
    lang: a.lang, dir: a.dir, url: location.href };
})();
