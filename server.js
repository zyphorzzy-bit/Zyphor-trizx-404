const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const ROOT = __dirname;
const DATA_FILE = path.join(ROOT, "data.json");
const UPLOAD_DIR = path.join(ROOT, "uploads");

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(
    DATA_FILE,
    JSON.stringify({ pages: {} }, null, 2)
  );
}

app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));

let saveQueue = Promise.resolve();

function loadData() {
  try {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));

    if (!data.pages) data.pages = {};

    return data;
  } catch {
    return { pages: {} };
  }
}

let database = loadData();

function saveData() {
  saveQueue = saveQueue.then(async () => {
    const temp = DATA_FILE + ".tmp";

    await fs.promises.writeFile(
      temp,
      JSON.stringify(database, null, 2)
    );

    await fs.promises.rename(temp, DATA_FILE);
  });

  return saveQueue;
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

function hashToken(token) {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
}

function publicPage(page) {
  const {
    ownerHash,
    ...safePage
  } = page;

  return safePage;
}

function validColor(value, fallback) {
  return /^#[0-9a-fA-F]{6}$/.test(value || "")
    ? value
    : fallback;
}

function validUrl(value) {
  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(url.protocol)
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function authenticate(req, res, next) {
  const slug = slugify(req.params.slug);
  const page = database.pages[slug];

  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";

  if (!page || !token || !page.ownerHash) {
    return res.status(403).json({
      error: "Acesso de edição não autorizado."
    });
  }

  const received = Buffer.from(hashToken(token));
  const stored = Buffer.from(page.ownerHash);

  if (
    received.length !== stored.length ||
    !crypto.timingSafeEqual(received, stored)
  ) {
    return res.status(403).json({
      error: "Chave de edição inválida."
    });
  }

  req.page = page;
  req.slug = slug;

  next();
}

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, UPLOAD_DIR);
  },

  filename: (req, file, callback) => {
    const extension = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
      "image/gif": ".gif",
      "audio/mpeg": ".mp3",
      "audio/mp4": ".m4a",
      "audio/ogg": ".ogg",
      "audio/wav": ".wav",
      "audio/webm": ".webm"
    }[file.mimetype];

    callback(
      null,
      crypto.randomBytes(16).toString("hex") + extension
    );
  }
});

const upload = multer({
  storage,

  limits: {
    fileSize: 15 * 1024 * 1024
  },

  fileFilter: (req, file, callback) => {
    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "audio/mpeg",
      "audio/mp4",
      "audio/ogg",
      "audio/wav",
      "audio/webm"
    ];

    if (!allowed.includes(file.mimetype)) {
      return callback(
        new Error("Formato de arquivo não permitido.")
      );
    }

    callback(null, true);
  }
});

// Criar página

app.post("/api/pages", async (req, res) => {
  try {
    const slug = slugify(req.body.slug);

    if (!slug || slug.length < 3) {
      return res.status(400).json({
        error: "Escolha um nome com pelo menos 3 caracteres."
      });
    }

    if (database.pages[slug]) {
      return res.status(409).json({
        error: "Esse endereço já está sendo utilizado."
      });
    }

    const reserved = [
      "api",
      "uploads",
      "admin",
      "login",
      "register",
      "editor",
      "config",
      "settings",
      "assets",
      "favicon"
    ];

    if (reserved.includes(slug)) {
      return res.status(400).json({
        error: "Esse nome não pode ser utilizado."
      });
    }

    const token = crypto.randomBytes(32).toString("hex");

    const page = {
      slug,
      name: String(req.body.name || "Minha página").slice(0, 40),
      bio: String(req.body.bio || "").slice(0, 180),

      background: "#101010",
      textColor: "#ffffff",

      avatar: null,
      banner: null,
      music: null,

      links: [],

      ownerHash: hashToken(token),

      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    database.pages[slug] = page;

    await saveData();

    res.json({
      success: true,
      slug,
      token,
      url: `/${slug}`
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Não foi possível criar a página."
    });
  }
});

// Consultar página pública

app.get("/api/pages/:slug", (req, res) => {
  const slug = slugify(req.params.slug);
  const page = database.pages[slug];

  if (!page) {
    return res.status(404).json({
      error: "Página não encontrada."
    });
  }

  res.json(publicPage(page));
});

// Editar página

app.put("/api/pages/:slug", authenticate, async (req, res) => {
  try {
    const page = req.page;

    page.name = String(req.body.name || "Minha página").slice(0, 40);
    page.bio = String(req.body.bio || "").slice(0, 180);

    page.background = validColor(
      req.body.background,
      "#101010"
    );

    page.textColor = validColor(
      req.body.textColor,
      "#ffffff"
    );

    if (Array.isArray(req.body.links)) {
      page.links = req.body.links
        .slice(0, 8)
        .map(link => ({
          name: String(link.name || "").slice(0, 30),
          url: validUrl(link.url || "")
        }))
        .filter(link => link.name && link.url);
    }

    page.updatedAt = new Date().toISOString();

    await saveData();

    res.json({
      success: true,
      page: publicPage(page)
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Erro ao salvar alterações."
    });
  }
});

// Enviar fotos e músicas

app.post(
  "/api/pages/:slug/upload",
  authenticate,
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: "Nenhum arquivo enviado."
        });
      }

      const kind = req.body.kind;
      const fileUrl = "/uploads/" + req.file.filename;

      if (kind === "avatar" || kind === "banner") {
        if (!req.file.mimetype.startsWith("image/")) {
          fs.unlinkSync(req.file.path);

          return res.status(400).json({
            error: "Envie uma imagem."
          });
        }

        req.page[kind] = fileUrl;

      } else if (kind === "music") {
        if (!req.file.mimetype.startsWith("audio/")) {
          fs.unlinkSync(req.file.path);

          return res.status(400).json({
            error: "Envie um arquivo de áudio."
          });
        }

        req.page.music = fileUrl;

      } else {
        fs.unlinkSync(req.file.path);

        return res.status(400).json({
          error: "Tipo de arquivo inválido."
        });
      }

      req.page.updatedAt = new Date().toISOString();

      await saveData();

      res.json({
        success: true,
        url: fileUrl
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        error: "Erro ao enviar arquivo."
      });
    }
  }
);

// Arquivos públicos enviados pelos usuários

app.use(
  "/uploads",
  express.static(UPLOAD_DIR, {
    dotfiles: "deny",
    index: false
  })
);

// Arquivos da interface

for (const file of [
  "style.css",
  "app.js",
  "editor.js",
  "manifest.json",
  "sw.js"
]) {
  app.get("/" + file, (req, res) => {
    res.sendFile(path.join(ROOT, file));
  });
}

// Aplicativo

app.get("/", (req, res) => {
  res.sendFile(path.join(ROOT, "index.html"));
});

// Páginas personalizadas

app.get("/:slug", (req, res, next) => {
  const slug = slugify(req.params.slug);

  if (!database.pages[slug]) {
    return res.status(404).send("Página não encontrada.");
  }

  res.sendFile(path.join(ROOT, "index.html"));
});

// Erros

app.use((error, req, res, next) => {
  console.error(error);

  res.status(400).json({
    error: error.message || "Ocorreu um erro."
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("--------------------------------");
  console.log("ZYPHOR BIO");
  console.log("Servidor iniciado na porta " + PORT);
  console.log("--------------------------------");
});
