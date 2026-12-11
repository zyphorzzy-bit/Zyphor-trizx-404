
/*
  ZYPhor Network
  Configuração do convite do bot.
  
  Quando tivermos o ID da aplicação Discord,
  ele será colocado em BOT_CLIENT_ID.
*/

const BOT_CLIENT_ID = "";

const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");
const inviteButton = document.getElementById("inviteButton");
const inviteMessage = document.getElementById("inviteMessage");

document.getElementById("year").textContent = new Date().getFullYear();

menuToggle.addEventListener("click", () => {
  navigation.classList.toggle("open");
});

navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
  });
});

inviteButton.addEventListener("click", () => {
  if (!BOT_CLIENT_ID) {
    inviteMessage.textContent =
      "O convite ainda não foi configurado. Precisamos do ID da aplicação Discord do ZYPhor.";
    return;
  }

  const permissions = "8";
  const inviteURL =
    `https://discord.com/oauth2/authorize?client_id=${encodeURIComponent(BOT_CLIENT_ID)}` +
    `&permissions=${permissions}&scope=bot%20applications.commands`;

  window.open(inviteURL, "_blank", "noopener,noreferrer");
});
