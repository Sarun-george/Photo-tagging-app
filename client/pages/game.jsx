import gamePhotoImage from "../src/assests/City Park Festival Find-and-Seek.png";
import GameCharacters, { characters } from "../components/game_characters";
import { useState, useEffect, useRef, useCallback } from "react";

function Game() {
  const [message, setMessage] = useState("");
  const [clickPosition, setClickPosition] = useState(null);
  const closeDropdown = useCallback(() => {
  setClickPosition(null);
}, []);

  function handleMouseClick(mouseClick) {
    const bounds = mouseClick.currentTarget.getBoundingClientRect();
    const x = (mouseClick.clientX - bounds.left) / bounds.width;
    const y = (mouseClick.clientY - bounds.top) / bounds.height;

    setClickPosition({ x, y });
  }

 async function handleCharacterChoice(event) {
  const characterId = Number(event.target.value);

  if (clickPosition === null) return;

  try {
    const response = await fetch("http://localhost:5000/api/guesses", {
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
  } catch (error) {
    console.error(error);
    setMessage("Could not validate the guess");
  } finally {
    closeDropdown();
  }
}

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
              {/* {activeTargetId !== null && (
                <select
                  ref={menuRef}
                  className="character-menu"
                  defaultValue=""
                  onChange={(event) =>
                    characterChoice(Number(event.target.value))
                  }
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
              )} */}
            </div>
          </div>
          <div className="game-tagging-info">
            <div className="game-timer">
              <p>
                Timer: <span id="timer">60</span> seconds
              </p>
            </div>
            <div className="game-leaderboard">
              <h3>Leaderboard</h3>
              <hr className="leaderboard-hr" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Game;
