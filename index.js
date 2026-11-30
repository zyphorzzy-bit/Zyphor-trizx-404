<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <meta name="theme-color" content="#101010">
  <meta name="description" content="Crie sua própria página pessoal com Zyphor Bio.">

  <title>Zyphor Bio</title>

  <link rel="stylesheet" href="/style.css">
  <link rel="manifest" href="/manifest.json">

  <script src="/app.js" defer></script>
  <script src="/editor.js" defer></script>
</head>

<body>

<header class="topbar">
  <a href="/" class="logo">ZYPHOR<span>BIO</span></a>
  <span class="free-tag">FREE</span>
</header>

<main id="editorApp">

  <section class="hero">
    <div class="hero-label">YOUR PERSONAL SPACE</div>

    <h1>Crie sua identidade.</h1>

    <p>
      Personalize sua página, publique e compartilhe
      com o mundo.
    </p>
  </section>

  <section id="createSection" class="panel">

    <div class="section-heading">
      <span class="step">01</span>
      <div>
        <h2>Nova página</h2>
        <p>Comece criando seu endereço exclusivo.</p>
      </div>
    </div>

    <form id="createForm">

      <label for="newName">Seu nome</label>
      <input
        id="newName"
        type="text"
        maxlength="40"
        placeholder="Ex: Silva"
        required
      >

      <label for="newSlug">Seu endereço</label>

      <div class="slug-field">
        <span>zyphor.bio/</span>
        <input
          id="newSlug"
          type="text"
          maxlength="30"
          placeholder="silva"
          required
        >
      </div>

      <p class="field-hint">
        O endereço não poderá ser igual ao de outra pessoa.
      </p>

      <button class="primary-button" type="submit">
        Criar minha página
      </button>

      <div id="createMessage" class="message"></div>

    </form>

  </section>

  <section id="myPagesSection" class="panel hidden">

    <div class="section-heading">
      <span class="step">02</span>
      <div>
        <h2>Minhas páginas</h2>
        <p>Páginas criadas neste dispositivo.</p>
      </div>
    </div>

    <div id="myPagesList"></div>

  </section>

  <section id="editorSection" class="panel hidden">

    <div class="section-heading">
      <span class="step">03</span>
      <div>
        <h2>Editor da página</h2>
        <p>Personalize cada detalhe.</p>
      </div>
    </div>

    <div class="current-address" id="currentAddress"></div>

    <form id="editForm">

      <label for="editName">Nome</label>
      <input id="editName" maxlength="40" required>

      <label for="editBio">Biografia</label>
      <textarea
        id="editBio"
        maxlength="180"
        placeholder="Escreva algo sobre você..."
      ></textarea>

      <div class="editor-divider"></div>

      <h3>Imagens</h3>

      <label>Foto de perfil</label>
      <input id="avatarFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif">

      <label>Imagem de capa</label>
      <input id="bannerFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif">

      <div class="editor-divider"></div>

      <h3>Música</h3>

      <label>Escolha sua música</label>
      <input id="musicFile" type="file" accept="audio/mpeg,audio/mp4,audio/ogg,audio/wav,audio/webm">

      <p class="field-hint">
        Envie apenas músicas ou áudios que você tenha direito de utilizar.
      </p>

      <div class="editor-divider"></div>

      <h3>Aparência</h3>

      <div class="color-grid">

        <div>
          <label for="backgroundColor">Fundo</label>
          <input id="backgroundColor" type="color" value="#101010">
        </div>

        <div>
          <label for="textColor">Texto</label>
          <input id="textColor" type="color" value="#ffffff">
        </div>

      </div>

      <div class="editor-divider"></div>

      <h3>Redes sociais e links</h3>

      <div id="linksContainer"></div>

      <button type="button" id="addLink" class="secondary-button">
        + Adicionar link
      </button>

      <div class="editor-divider"></div>

      <button class="primary-button" type="submit">
        Salvar alterações
      </button>

      <div id="editMessage" class="message"></div>

    </form>

    <button id="openPage" class="secondary-button">
      Visualizar minha página
    </button>

  </section>

  <section id="previewSection" class="panel hidden">
    <h2>Pré-visualização</h2>
    <div id="previewContent"></div>
  </section>

</main>

<main id="publicApp" class="hidden">
  <div id="publicContent"></div>
</main>

<footer class="footer">
  <span>ZYPHOR BIO</span>
  <p>Your identity. Your space.</p>
</footer>

</body>
</html>
