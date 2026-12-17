(() => {
  const $ = id => document.getElementById(id);

  const fmt = n => Number(n).toFixed(2) + "x";

  if (!window.io || !window.CRASH_LAB_SERVER_URL) {
    $("connection").textContent = "Configuration manquante";
    return;
  }

  const socket = io(window.CRASH_LAB_SERVER_URL, {
    transports: ["websocket", "polling"],
    auth: {
      role: "bot"
    }
  });

  socket.on("connect", () => {
    $("connection").textContent = "Connecté";
  });

  socket.on("disconnect", () => {
    $("connection").textContent = "Déconnecté";
  });

  socket.on("connect_error", () => {
    $("connection").textContent = "Erreur serveur";
  });

  socket.on("state", s => {
    $("target").textContent = fmt(s.target);
    $("round").textContent = "#" + s.round;

    $("state").textContent = ({
      waiting: "Préparation",
      flying: "En vol",
      crashed: "Crash"
    })[s.phase] || s.phase;

    $("phase").textContent = ({
      waiting: "PROCHAINE MANCHE",
      flying: "MANCHE EN COURS",
      crashed: "MANCHE TERMINÉE"
    })[s.phase];

    const items = s.history || [];

    $("historyCount").textContent = items.length;

    $("history").innerHTML = items.length
      ? items.map(x =>
          `<span class="chip">#${x.round}<b>${fmt(x.target)}</b></span>`
        ).join("")
      : '<span class="muted">Aucune manche terminée pour le moment.</span>';
  });

  socket.on("connect", () => {
    socket.emit("request-state");
  });
})();
