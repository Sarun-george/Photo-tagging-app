import boatingcouples from "../src/assests/boating_couples.png";
import singer from "../src/assests/singer.png";
import slidingkid from "../src/assests/sliding_kid.png";
import icecream_man from "../src/assests/icecream_man.png";
import flowerlady from "../src/assests/flower_lady.png";

export const characters = [
    {
      id: 1,
      name: "Boating couples",
      image: boatingcouples,
      left: 307,
      top: 329,
      width: 153,
      height: 73
    },
    {
      id: 2,
      name: "singer",
      image: singer,
      left: 774,
      top: 366,
      width: 60,
      height: 132
    },
    {
      id: 3,
      name: "sliding kid",
      image: slidingkid,
      left: 1323,
      top: 332,
      width: 81,
      height: 96
    },
    {
      id: 4,
      name: "icecream man",
      image: icecream_man,
      left: 90,
      top: 440,
      width: 104,
      height: 77
    },
    {
      id: 5,
      name: "flower lady",
      image: flowerlady,
      left: 1397,
      top: 567,
      width: 129,
      height: 143
    },
  ];

function GameCharacters() {
  
  return (
    <>
        {characters.map((character) => (
          <div className="game-character" key={character.id}>
            <p>{character.name}</p>
            <img src={character.image} alt={character.name} />
          </div>
        ))}
    </>
  );
}

export default GameCharacters;
