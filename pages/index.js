import { useState } from "react";
import { useRouter } from "next/router";
import { v4 as uuidv4 } from "uuid";

export default function Home() {
  const [name, setName] = useState("");
  const [roomId, setRoomId] = useState("");
  const router = useRouter();

  function createRoom() {
    const id = uuidv4().split("-")[0];
    router.push(`/room/${id}?name=${encodeURIComponent(name || "Anon")}`);
  }

  function joinRoom() {
    if (!roomId) return alert("enter room id");
    router.push(`/room/${roomId}?name=${encodeURIComponent(name || "Anon")}`);
  }

  return (
    <>
      {" "}
      <div className="container">
        <header>
          <h1>Coin Collect</h1>
        </header>

        <div>
          <input
            placeholder="your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button
            className="btn"
            onClick={createRoom}
            style={{ marginLeft: 8 }}
          >
            Create Room
          </button>
        </div>

        <div style={{ marginTop: 12 }}>
          <input
            placeholder="room id"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          />
          <button className="btn" onClick={joinRoom} style={{ marginLeft: 8 }}>
            Join Room
          </button>
        </div>

        <h3></h3>
      </div>
      <div className="guide">
        <h2>How to Play</h2>

        <ol>
          <li>Enter your name in the name box.</li>
          <li>
            Click <b>Create Room</b> to start a new game or enter a Room ID to
            join your friend's game.
          </li>
          <li>Share the Room ID with your friends so they can join.</li>
          <li>
            Once everyone is in the room, click <b>Start Game</b>.
          </li>
          <li>
            Use your mouse or finger (mobile) to move your player around the
            canvas.
          </li>
          <li>Collect as many gold coins as possible before the timer ends.</li>
          <li>The player with the highest score wins!</li>
        </ol>
      </div>
    </>
  );
}
