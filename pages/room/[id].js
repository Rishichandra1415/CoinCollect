import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import { useRouter } from "next/router";

let socket;

export default function Room() {
  const router = useRouter();
  const { id } = router.query;
  const [connected, setConnected] = useState(false);
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState({});
  const [coins, setCoins] = useState([]);
  const [playing, setPlaying] = useState(false);
  const canvasRef = useRef();
  const name =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("name")
      : "Anon";

  useEffect(() => {
    if (!id) return;
    socket = io();
    socket.on("connect", () => setConnected(true));
    socket.emit("join_room", { roomId: id, name });
    socket.on("room_state", (r) => setRoom(r));
    socket.on("game_started", ({ coins }) => {
      setCoins(coins);
      setPlaying(true);
    });
    socket.on("tick", ({ players, coins }) => {
      setPlayers(players);
      setCoins(coins);
    });
    socket.on("collected", ({ playerId, coinId }) => {
      // handled by tick
    });
    socket.on("game_over", ({ players }) => {
      setPlaying(false);
      setPlayers(players);

      const list = Object.values(players);

      const winner = list.sort((a, b) => b.score - a.score)[0];

      alert(`Game Over!  Winner: ${winner.name} with ${winner.score} points`);
    });

    return () => {
      if (socket) {
        socket.emit("leave_room", { roomId: id });
        socket.disconnect();
      }
    };
  }, [id]);

  // input movement
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let dragging = false;
    function onDown(e) {
      dragging = true;
      move(e);
    }
    function onUp() {
      dragging = false;
    }
    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
      const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
      return { x, y };
    }
    function move(e) {
      if (!dragging) return;
      const { x, y } = getPos(e);
      if (socket) socket.emit("player_move", { roomId: id, x, y });
    }
    canvas.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("mousemove", move);
    canvas.addEventListener("touchstart", onDown);
    canvas.addEventListener("touchmove", move);
    window.addEventListener("touchend", onUp);
    return () => {
      canvas.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      canvas.removeEventListener("mousemove", move);
      canvas.removeEventListener("touchstart", onDown);
      canvas.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", onUp);
    };
  }, [id]);

  function startGame() {
    if (!socket) return;
    socket.emit("start_game", { roomId: id });
  }

  return (
    <div className="container">
      <header>
        <h2>Room: {id}</h2>
        <div>
          <button className="btn" onClick={() => router.push("/")}>
            Leave
          </button>
        </div>
      </header>

      <div style={{ display: "flex", gap: 12 }}>
        <div>
          <div
            className="canvas"
            ref={canvasRef}
            style={{ position: "relative" }}
          >
            {coins.map((c) => (
              <div
                key={c.id}
                className="coin"
                style={{ left: c.x - 9, top: c.y - 9 }}
              >
                {c.value}
              </div>
            ))}
            {Object.values(players).map((p) => (
              <div
                key={p.id}
                className="player"
                style={{
                  left: p.x - 12,
                  top: p.y - 12,
                  background: p.id === socket?.id ? "#0070f3" : "#e53935",
                }}
              >
                {p.name?.slice(0, 2) || "P"}
              </div>
            ))}
          </div>

          <div className="info">
            <div>Players: {Object.keys(players).length}</div>
            <div>{playing ? "Playing" : "Waiting"}</div>
            <button className="btn" onClick={startGame}>
              Start Game
            </button>
          </div>
        </div>

        <div>
          <h3>Scores</h3>
          <div>
            {Object.values(players)
              .sort((a, b) => b.score - a.score)
              .map((p) => (
                <div
                  key={p.id}
                  style={{ padding: 6, borderBottom: "1px solid #eee" }}
                >
                  {p.name}: {p.score}
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
