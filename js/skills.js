const LEVEL_MAX = 5;

function renderLanguageList(elementId, languages) {
  const list = document.getElementById(elementId);
  languages.forEach((language) => {
    const item = document.createElement("div");
    item.className = "lang-skill";
    item.innerHTML = `
      <div class="lang-skill-head">
        <span class="lang-skill-name">${language.name}</span>
        <span class="level-badge">${language.level}</span>
      </div>
    `;
    list.appendChild(item);
  });
}

function renderTagList(elementId, items) {
  const list = document.getElementById(elementId);
  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    list.appendChild(li);
  });
}

function renderCertList(elementId, certificates, category) {
  const list = document.getElementById(elementId);
  certificates
    .filter((cert) => cert.category === category)
    .forEach((cert) => {
      const item = document.createElement("li");
      item.className = "cert-card";
      const credentialLink = cert.credentialUrl
        ? `<a href="${cert.credentialUrl}" target="_blank" rel="noopener noreferrer">View credential</a>`
        : "";
      item.innerHTML = `
        <h4>${cert.name}</h4>
        <p class="cert-issuer">${cert.issuer}</p>
        <p class="cert-date">${cert.date}</p>
        ${credentialLink}
      `;
      list.appendChild(item);
    });
}

function renderDots(level) {
  let dots = "";
  for (let i = 1; i <= LEVEL_MAX; i++) {
    dots += `<span class="status-dot${i <= level ? " visited" : ""}"></span>`;
  }
  return dots;
}

Promise.all([
  fetch(`data/skills.json?t=${Date.now()}`).then((response) => response.json()),
  fetch(`data/certificates.json?t=${Date.now()}`).then((response) => response.json()),
])
  .then(([skills, certificatesData]) => {
    const certificates = certificatesData.certificates;

    renderTagList("generalSkillsList", skills.generalSkills);
    renderLanguageList("languagesList", skills.languages);
    renderTagList("practicalSkillsList", skills.practicalSkills);
    renderCertList("computerCertList", certificates, "computer");
    renderCertList("practicalCertList", certificates, "practical");

    const skillLevelList = document.getElementById("skillLevelsList");
    skills.skillLevels.forEach((skill) => {
      const item = document.createElement("div");
      item.className = "lang-skill";
      item.innerHTML = `
        <div class="lang-skill-head">
          <span class="lang-skill-name">${skill.name}</span>
          <span class="level-dots">${renderDots(skill.level)}</span>
        </div>
        <p class="lang-skill-note">${skill.note}</p>
      `;
      skillLevelList.appendChild(item);
    });

    // Sections above an anchor can still be empty when the browser first jumps to
    // it, since that content loads async. Re-jump now that everything's in place.
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) target.scrollIntoView();
    }
  })
  .catch((error) => {
    const message = `
      <p style="color: #b00020; font-weight: 600;">
        Couldn't load skills data: ${error.message}.
        If the address bar doesn't say http://localhost:..., open this page through the
        local server instead of double-clicking the file.
      </p>
    `;
    document.getElementById("languagesList").outerHTML = message;
  });
