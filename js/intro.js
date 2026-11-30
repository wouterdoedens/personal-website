// Fills in the homepage (index.html) from the JSON files in data/.

// 1. Intro text, photo, status line and CV link
fetch(`data/intro.json?t=${Date.now()}`)
  .then((response) => response.json())
  .then((intro) => {
    document.getElementById("profilePhoto").src = intro.profilePhoto;
    document.getElementById("nowStatus").textContent = intro.currentStatus;
    document.getElementById("aboutText").textContent = intro.aboutText;
    document.getElementById("cvDownloadLink").href = intro.cvFile;
  });

// 2. Latest posts: the 3 newest posts, shown as cards
fetch(`data/posts.json?t=${Date.now()}`)
  .then((response) => response.json())
  .then((data) => {
    const container = document.getElementById("latestPosts");
    const newest = [...data.posts]
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .slice(0, 3);

    if (newest.length === 0) {
      container.innerHTML = `<p class="empty-note">No posts yet.</p>`;
      return;
    }

    newest.forEach((post) => {
      const card = document.createElement("a");
      card.className = "post-card";
      card.href = "blog.html";
      card.innerHTML = `
        <span class="post-date">${post.date}</span>
        <h3>${post.title}</h3>
        <p>${post.excerpt}</p>
      `;
      container.appendChild(card);
    });
  });

// 3. World wonders progress, shown in the "Life" card
fetch(`data/wonders.json?t=${Date.now()}`)
  .then((response) => response.json())
  .then((data) => {
    const allWonders = data.lists.flatMap((list) => list.wonders);
    const visitedCount = allWonders.filter((wonder) => wonder.visited).length;
    document.getElementById("wondersCount").textContent =
      `${visitedCount} / ${allWonders.length} seen`;
  });

// 4. Featured project: the first project in data/projects.json
fetch(`data/projects.json?t=${Date.now()}`)
  .then((response) => response.json())
  .then((data) => {
    const container = document.getElementById("featuredProject");
    const project = data.projects[0];

    if (!project) {
      container.innerHTML = `<p class="empty-note">No projects yet.</p>`;
      return;
    }

    const tags = project.tags.map((tag) => `<li>${tag}</li>`).join("");

    container.innerHTML = `
      <div class="featured-project">
        <img src="${project.image}" alt="${project.title}">
        <div class="featured-body">
          <h3>${project.title}</h3>
          <p>${project.description}</p>
          <ul class="tag-list">${tags}</ul>
          <a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer">View the code &rarr;</a>
        </div>
      </div>
    `;
  });
