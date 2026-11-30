const $ = id => document.getElementById(id);

const STORAGE_KEY = "zyphor_bio_owned_pages";

let currentPage = null;
let currentToken = null;
let linkCount = 0;

function getOwnedPages() {
  try {
    return JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );
  } catch {
    return [];
  }
}

function saveOwnedPages(pages) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(pages)
  );
}

function setMessage(id, message, type = "") {
  const element = $(id);

  element.textContent = message;
  element.className = "message " + type;
}

function slugify(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 30);
}

// Atualizar o endereço automaticamente

$("newName").addEventListener("input", () => {
  $("newSlug").value = slugify($("newName").value);
});

$("newSlug").addEventListener("input", () => {
  $("newSlug").value = slugify($("newSlug").value);
});

// Listar páginas deste dispositivo

function renderOwnedPages() {
  const pages = getOwnedPages();
  const container = $("myPagesList");

  container.innerHTML = "";

  if (!pages.length) {
    $("myPagesSection").classList.add("hidden");
    return;
  }

  $("myPagesSection").classList.remove("hidden");

  pages.forEach(item => {
    const card = document.createElement("div");

    card.className = "page-card";

    const name = document.createElement("strong");
    name.textContent = item.slug;

    const address = document.createElement("p");
    address.textContent = window.location.origin + "/" + item.slug;
    address.style.color = "#888";
    address.style.fontSize = "12px";
    address.style.marginTop = "8px";
    address.style.overflowWrap = "anywhere";

    const button = document.createElement("button");
    button.className = "secondary-button";
    button.textContent = "Editar página";

    button.addEventListener("click", () => {
      openEditor(item.slug, item.token);
    });

    card.append(name, address, button);
    container.appendChild(card);
  });
}

// Criar página

$("createForm").addEventListener("submit", async event => {
  event.preventDefault();

  const name = $("newName").value.trim();
  const slug = slugify($("newSlug").value);

  if (!name || slug.length < 3) {
    return setMessage(
      "createMessage",
      "Confira o nome e o endereço.",
      "error"
    );
  }

  const button = event.submitter;
  button.disabled = true;
  button.textContent = "Criando...";

  setMessage("createMessage", "Publicando sua página...");

  try {
    const response = await fetch("/api/pages", {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        name,
        slug
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Erro ao criar página.");
    }

    const pages = getOwnedPages();

    pages.push({
      slug: result.slug,
      token: result.token
    });

    saveOwnedPages(pages);

    await openEditor(result.slug, result.token);

    setMessage(
      "editMessage",
      "Página criada! Agora personalize sua página.",
      "success"
    );

    renderOwnedPages();

  } catch (error) {
    setMessage(
      "createMessage",
      error.message,
      "error"
    );
  } finally {
    button.disabled = false;
    button.textContent = "Criar minha página";
  }
});

// Abrir editor

async function openEditor(slug, token) {
  try {
    const response = await fetch(
      "/api/pages/" + encodeURIComponent(slug)
    );

    if (!response.ok) {
      throw new Error("Não foi possível carregar a página.");
    }

    const page = await response.json();

    currentPage = page;
    currentToken = token;

    $("editName").value = page.name || "";
    $("editBio").value = page.bio || "";

    $("backgroundColor").value = page.background || "#101010";
    $("textColor").value = page.textColor || "#ffffff";

    $("currentAddress").textContent =
      window.location.origin + "/" + slug;

    $("createSection").classList.add("hidden");
    $("editorSection").classList.remove("hidden");

    $("previewSection").classList.remove("hidden");

    loadLinks(page.links || []);

    updatePreview();

    $("editorSection").scrollIntoView({
      behavior: "smooth"
    });

  } catch (error) {
    alert(error.message);
  }
}

// Adicionar links

function addLink(name = "", url = "") {
  if (linkCount >= 8) {
    return alert("Você pode adicionar até 8 links.");
  }

  linkCount++;

  const item = document.createElement("div");

  item.className = "link-item";

  const title = document.createElement("input");
  title.placeholder = "Nome do link";
  title.maxLength = 30;
  title.value = name;

  const address = document.createElement("input");
  address.placeholder = "https://instagram.com/usuario";
  address.type = "url";
  address.value = url;

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove-link";
  remove.textContent = "Remover link";

  remove.addEventListener("click", () => {
    item.remove();
    linkCount--;
    updatePreview();
  });

  title.addEventListener("input", updatePreview);
  address.addEventListener("input", updatePreview);

  item.append(title, address, remove);

  $("linksContainer").appendChild(item);
}

function loadLinks(links) {
  $("linksContainer").innerHTML = "";
  linkCount = 0;

  links.forEach(link => {
    addLink(link.name, link.url);
  });
}

$("addLink").addEventListener("click", () => {
  addLink();
});

// Obter links

function collectLinks() {
  return [...$("linksContainer").children]
    .map(item => {
      const inputs = item.querySelectorAll("input");

      return {
        name: inputs[0].value.trim(),
        url: inputs[1].value.trim()
      };
    })
    .filter(link => link.name && link.url);
}

// Pré-visualização

function collectPage() {
  return {
    ...currentPage,

    name: $("editName").value,
    bio: $("editBio").value,

    background: $("backgroundColor").value,
    textColor: $("textColor").value,

    links: collectLinks()
  };
}

function updatePreview() {
  if (!currentPage || !window.ZyphorBio) return;

  const preview = $("previewContent");

  window.ZyphorBio.renderPublicPage(
    collectPage(),
    preview
  );
}

[
  "editName",
  "editBio",
  "backgroundColor",
  "textColor"
].forEach(id => {
  $(id).addEventListener("input", updatePreview);
});

// Enviar arquivos

async function uploadFile(kind, file) {
  if (!file) return;

  const formData = new FormData();

  formData.append("kind", kind);
  formData.append("file", file);

  const response = await fetch(
    "/api/pages/" + encodeURIComponent(currentPage.slug) + "/upload",
    {
      method: "POST",

      headers: {
        "Authorization": "Bearer " + currentToken
      },

      body: formData
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Erro no envio do arquivo.");
  }

  currentPage[kind] = result.url;
}

// Salvar alterações

$("editForm").addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentPage || !currentToken) return;

  const button = event.submitter;

  button.disabled = true;
  button.textContent = "Salvando...";

  setMessage("editMessage", "Salvando sua página...");

  try {
    const response = await fetch(
      "/api/pages/" + encodeURIComponent(currentPage.slug),
      {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + currentToken
        },

        body: JSON.stringify(collectPage())
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Erro ao salvar.");
    }

    currentPage = result.page;

    const files = [
      ["avatar", $("avatarFile")],
      ["banner", $("bannerFile")],
      ["music", $("musicFile")]
    ];

    for (const [kind, input] of files) {
      if (input.files[0]) {
        await uploadFile(kind, input.files[0]);
        input.value = "";
      }
    }

    // Atualizar os dados públicos após uploads

    const updated = await fetch(
      "/api/pages/" + encodeURIComponent(currentPage.slug)
    );

    currentPage = await updated.json();

    updatePreview();

    setMessage(
      "editMessage",
      "Alterações publicadas com sucesso!",
      "success"
    );

  } catch (error) {
    setMessage(
      "editMessage",
      error.message,
      "error"
    );
  } finally {
    button.disabled = false;
    button.textContent = "Salvar alterações";
  }
});

// Abrir página pública

$("openPage").addEventListener("click", () => {
  if (!currentPage) return;

  window.open(
    "/" + encodeURIComponent(currentPage.slug),
    "_blank",
    "noopener"
  );
});

// Inicialização

if (!window.ZyphorBio?.isPublic) {
  renderOwnedPages();
}
