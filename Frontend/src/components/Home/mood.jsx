import './index.css'

const moods = {
  happy: "/happy.png",
  amazed: "/amazed.png",
  celebratory: "/celebrate.png",
  encouraging: "/encouraging.png",
  foodie: "/food.png",
  rabbit: "/rabbit.png",
  searching: "/searching.png",
  story: "/story.png",
};

const Mood = ({ mood }) => {
  const image = moods[mood];

  if (!image) return <img src={moods.rabbit} alt={mood} className='lumi'/>;

  return <img src={image} alt={mood} className="lumi"/>;
};

export default Mood;