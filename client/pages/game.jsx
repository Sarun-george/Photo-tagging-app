import gamePhotoImage from "../src/assests/City Park Festival Find-and-Seek.png";
import GameCharacters, { characters } from "../components/game_characters";
import { useState, useEffect, useRef } from "react";

function Game() {
  const [activeTargetId, setActiveTargetId] = useState(null);
  const [message, setMessage] = useState("");

  function targetClick(targetId) {
    setActiveTargetId(targetId);
    setMessage("");
  }

  function characterChoice(choiceId) {
    if (choiceId === activeTargetId) {
      setMessage("Correct!");
    } else {
      setMessage("Try again");
    }
    setActiveTargetId(null);
  }

  const menuRef = useRef(null);

  useEffect(() => {
    if (activeTargetId === null) return;

    function OutsideClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setActiveTargetId(null);
      }
    }

    document.addEventListener("pointerdown", OutsideClick);
    return () => {
      document.removeEventListener("pointerdown", OutsideClick);
    };
  }, [activeTargetId]);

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
              <img src={gamePhotoImage} alt="City park festival scene" />
              {characters.map((character) => (
                <button
                  key={character.id}
                  type="button"
                  className="character-target"
                  aria-label={`Select ${character.name}`}
                  onClick={() => targetClick(character.id)}
                  style={{
                    left: `${(character.left / 1536) * 100}%`,
                    top: `${(character.top / 1024) * 100}%`,
                    width: `${(character.width / 1536) * 100}%`,
                    height: `${(character.height / 1024) * 100}%`,
                  }}
                />
              ))}
              {activeTargetId !== null && (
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
              )}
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
