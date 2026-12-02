function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

fetch(`data/posts.json?t=${Date.now()}`)
  .then((response) => response.json())
  .then((data) => {
    const posts = [...data.posts].sort((a, b) => (a.date < b.date ? 1 : -1));

    const list = document.getElementById("postList");
    const details = document.getElementById("postDetails");

    posts.forEach((post) => {
      const slug = slugify(post.title);

      const summary = document.createElement("li");
      summary.innerHTML = `
        <a href="#${slug}">
          <span class="post-title">${post.title}</span>
          <span class="post-date">${post.date}</span>
        </a>
        <p class="post-excerpt">${post.excerpt}</p>
      `;
      list.appendChild(summary);

      const bodyHtml = post.body
        .split("\n\n")
        .map((paragraph) => `<p>${paragraph}</p>`)
        .join("");

      const article = document.createElement("article");
      article.className = "post";
      article.id = slug;
      article.innerHTML = `
        <h2>${post.title}</h2>
        <p class="post-date">${post.date}</p>
        ${bodyHtml}
      `;
      details.appendChild(article);
    });
  })
  .catch((error) => {
    document.getElementById("postList").outerHTML = `
      <p style="color: #b00020; font-weight: 600;">
        Couldn't load blog posts: ${error.message}.
        If the address bar doesn't say http://localhost:..., open this page through the
        local server instead of double-clicking the file.
      </p>
    `;
  });
