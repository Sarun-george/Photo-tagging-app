import gamePhotoImage from "../src/assests/City Park Festival Find-and-Seek.png";
import GameCharacters, { characters } from "../components/game_characters";
import { useState, useEffect, useRef, useCallback } from "react";

function Game() {
  const [message, setMessage] = useState("");
  const [clickPosition, setClickPosition] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [playerName, setPlayerName] = useState("");
  const [leaderboard, setLeaderboard] = useState([]);
  const [endGame, setEndGame] = useState(false);
  const closeDropdown = useCallback(() => {
    setClickPosition(null);
  }, []);
  const gameComplete = markers.length === characters.length;

  useEffect(() => {
    if (gameComplete) return;

    const timerId = setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [gameComplete]);

  function handleMouseClick(mouseClick) {
    const bounds = mouseClick.currentTarget.getBoundingClientRect();
    const x = (mouseClick.clientX - bounds.left) / bounds.width;
    const y = (mouseClick.clientY - bounds.top) / bounds.height;

    setClickPosition({ x, y });
  }

  function markerPosition(marker) {
    if (marker === null) return null;

    const left = marker.x * 100;
    const top = marker.y * 100;

    return (
      <span
        key={marker.characterId}
        className="found-marker"
        style={{
          left: `${left}%`,
          top: `${top}%`,
        }}
      >
        ✓
      </span>
    );
  }

  async function handleCharacterChoice(event) {
    const characterId = Number(event.target.value);
    console.log("Selected character ID:", characterId);

    if (clickPosition === null) return;

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/validate-guess`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          characterId,
          x: clickPosition.x,
          y: clickPosition.y,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not check the guess");
      }

      setMessage(result.correct ? "Correct!" : "Try again");
      if (result.correct) {
        setMarkers((currentMarkers) => {
          if (
            currentMarkers.some((marker) => marker.characterId === characterId)
          )
            return currentMarkers; // Character already found, do not add duplicate

          return [
            ...currentMarkers,
            {
              characterId,
              x: clickPosition.x,
              y: clickPosition.y,
            },
          ];
        });
      }
    } catch (error) {
      console.error(error);
      setMessage("Could not validate the guess");
    } finally {
      closeDropdown();
    }
  }

  //  useEffect(() => {
  //   console.log("Markers updated:", markers);
  // }, [markers]);
  const menuRef = useRef(null);

  useEffect(() => {
    if (clickPosition === null) return;

    function OutsideClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        closeDropdown();
      }
    }

    document.addEventListener("pointerdown", OutsideClick);
    return () => {
      document.removeEventListener("pointerdown", OutsideClick);
    };
  }, [clickPosition]);

  async function LeaderboardSubmit(event) {
    event.preventDefault();
     
    try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/leaderboard`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        player_name: playerName.trim(),
        duration_seconds: elapsedSeconds,
      }),
    });
  

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Could not save score");
    }

    setEndGame(true);
    
    loadLeaderboard().catch((error) => {
      console.error("Error loading leaderboard:", error);
    });
  }
  catch (error) {
    console.error("Error submitting leaderboard:", error);
   }
  }

  const loadLeaderboard = useCallback(async () => {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/leaderboard`);
    if (!response.ok) throw new Error("Could not load leaderboard");

    const entries = await response.json();
    setLeaderboard(entries);
  }, []);

  useEffect(() => {
    loadLeaderboard().catch(console.error);
  }, [loadLeaderboard]);

  return (
    <div>
      <div className="game-header">
        <h1>City Park Festival</h1>
      </div>
      <div className="game-content">
        <div className="game-instructions">
          <p>Find all the hidden characters in the Photo!</p>
          <p>
            Click the photo, or use the arrow keys and Enter, to tag a
            character.
          </p>
        </div>
        <div className="main-game-tag">
          <div className="game-tagging">
            <div className="game-characters">
              <GameCharacters />
            </div>
            <div className="game-photo-1">
              <button id="game-photo-btn" onClick={handleMouseClick}>
                <img src={gamePhotoImage} alt="City park festival scene" />
              </button>
              {clickPosition !== null && (
                <select
                  ref={menuRef}
                  onChange={handleCharacterChoice}
                  className="character-menu"
                  defaultValue=""
                  style={{
                    left: `${clickPosition.x * 100}%`,
                    top: `${clickPosition.y * 100}%`,
                  }}
                >
                  <option value="" disabled>
                    Choose a character
                  </option>
                  {characters.map((character) => (
                    <option key={character.id} value={character.id}>
                      {character.name}
                    </option>
                  ))}
                </select>
              )}
              {message && (
                <div
                  className={`game-feedback ${
                    message === "Correct!" ? "is-correct" : "is-incorrect"
                  }`}
                  role="status"
                >
                  {message}
                </div>
              )}
              {markers.map(markerPosition)}
              {gameComplete && !endGame &&(
                <div className="game-modal-backdrop">
                  <div className="game-modal">
                    <h2>Game complete!</h2>
                    <p>Enter your name for the leaderboard.</p>
                    <form onSubmit={LeaderboardSubmit}>
                      <input
                        value={playerName}
                        onChange={(event) => setPlayerName(event.target.value)}
                        placeholder="Your name"
                        required
                      />
                      <button type="submit">Submit</button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="game-tagging-info">
            <div className="game-timer">
              <p>
                Timer: <span id="timer">{elapsedSeconds}</span> seconds
              </p>
            </div>
            <div className="game-leaderboard">
              <h3>Leaderboard</h3>
              <hr className="leaderboard-hr" />
              <ul>
                {leaderboard.map((entry) => (
                  <li key={entry.id}>
                    {entry.player_name} - {entry.duration_seconds} second
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Game;
