let socket;
let userEmail = "";

function startChat() {
  userEmail = document.getElementById("userEmail").value;
  if (!userEmail) return alert("Email required!");

  document.getElementById("chat-start").classList.add("d-none");
  document.getElementById("chat-box").classList.remove("d-none");

  socket = io();

  socket.emit("join", userEmail);

  socket.on("loadMessages", (messages) => {
    const chatMessages = document.getElementById("chatMessages");
    chatMessages.innerHTML = "";
    messages.forEach((msg) => {
      const div = document.createElement("div");
      div.innerHTML = `<b>${msg.sender}:</b> ${msg.text}`;
      chatMessages.appendChild(div);
    });
  });

  socket.on("newMessage", (msg) => {
    const chatMessages = document.getElementById("chatMessages");
    const div = document.createElement("div");
    div.innerHTML = `<b>${msg.sender}:</b> ${msg.text}`;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  });
}

function sendMessage() {
  const message = document.getElementById("messageInput").value;
  if (!message) return;
  socket.emit("message", { email: userEmail, text: message });
  document.getElementById("messageInput").value = "";
}
