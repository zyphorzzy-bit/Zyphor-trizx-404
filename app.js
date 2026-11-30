const editorApp = document.getElementById("editorApp");
const publicApp = document.getElementById("publicApp");
const publicContent = document.getElementById("publicContent");

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function renderPublicPage(page, container = publicContent) {
  const background = /^#[0-9a-f]{6}$/i.test(page.background)
    ? page.background
    : "#101010";

  const textColor = /^#[0-9a-f]{6}$/i.test(page.textColor)
    ? page.textColor
    : "#ffffff";

  const avatar = page.avatar
    ? `<img class="public-avatar" src="${escapeHTML(page.avatar)}" alt="Foto de perfil">`
    : "";

  const banner = page.banner
    ? `<img class="public-banner" src="${escapeHTML(page.banner)}" alt="Capa">`
    : "";

  const music = page.music
    ? `
      <div class="public-music">
        <audio controls preload="none">
          <source src="${escapeHTML(page.music)}">
          Seu navegador não suporta áudio.
        </audio>
      </div>
    `
    : "";

  const links = Array.isArray(page.links)
    ? page.links.map(link => `
      <a
        class="public-link"
        href="${escapeHTML(link.url)}"
        target="_blank"
        rel="noopener noreferrer"
      >
        ${escapeHTML(link.name)}
      </a>
    `).join("")
    : "";

  container.innerHTML = `
    <div
      class="public-page"
      style="
        --page-bg:${background};
        background:${background};
        color:${textColor};
      "
    >
      <article class="public-card">

        ${banner}

        ${avatar}

        <h1 class="public-name">
          ${escapeHTML(page.name)}
        </h1>

        <p class="public-bio">
          ${escapeHTML(page.bio)}
        </p>

        ${music}

        <div class="public-links">
          ${links}
        </div>

        <div class="public-footer">
          CREATED WITH ZYPHOR BIO
        </div>

      </article>
    </div>
  `;
}

async function openPublicPage(slug) {
  editorApp.classList.add("hidden");
  publicApp.classList.remove("hidden");

  try {
    const response = await fetch(
      "/api/pages/" + encodeURIComponent(slug)
    );

    if (!response.ok) {
      throw new Error("Página não encontrada.");
    }

    const page = await response.json();

    document.title = page.name + " | Zyphor Bio";

    renderPublicPage(page);

  } catch (error) {
    publicContent.innerHTML = `
      <div style="text-align:center;padding:80px 20px;color:white">
        <h1>Página não encontrada</h1>
        <p style="color:#999;margin-top:12px">
          Essa página não existe ou não está disponível.
        </p>
        <a href="/" style="color:white;display:block;margin-top:25px">
          Voltar ao Zyphor Bio
        </a>
      </div>
    `;
  }
}

const currentPath = decodeURIComponent(
  window.location.pathname
);

if (currentPath !== "/") {
  const slug = currentPath.replace(/^\/+|\/+$/g, "");

  if (slug && !slug.includes("/")) {
    openPublicPage(slug);
  }
}

window.ZyphorBio = {
  escapeHTML,
  renderPublicPage,
  isPublic: currentPath !== "/"
};

// Registrar o aplicativo instalável

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js")
      .catch(error => {
        console.error("Erro no Service Worker:", error);
      });
  });
}
