import { useRef, useState, useEffect } from "react";
import GamePhoto from "../components/game_photo.jsx";


function Home() {
  const dialogRef = useRef(null)
  const [message, setMessage] = useState("");
  return (
    <div>
      <div className="home-container">
        <div className="home-header">
          <h1>Welcome to Photo tagging game</h1>
        </div>
        <hr />
        <div className="home-content">
          <h2> Select your desired photo to start tagging!</h2>
        </div>
        <div className="game-photos">
          <GamePhoto />
          {/* {useEffect(() => {
            {fetch("http://localhost:5000/api/db-health")
            .then((response) => response.json())
            .then((data) => {
              setMessage(data.message);
            })}
          }, [])}
          <p>{message}</p> */}
        </div>
      </div>
    </div>
  );
}

export default Home;
