import { useState, useEffect } from "react";
import "./slide.css";

const slides = [
  {
    icon: "🐰",
    title: "Hi Explorer! I'm Lumi",
    text: "Your AI travel companion. I'll help you discover stories hidden all around you.",
  },
  {
    icon: "📸",
    title: "Scan Anything Interesting",
    text: "Point your camera at monuments, statues, landmarks, or buildings and I'll identify them instantly.",
  },
  {
    icon: "📖",
    title: "History Comes Alive",
    text: "Learn fascinating stories, historical events, cultural insights, and fun facts about every place.",
  },
  {
    icon: "🗺️",
    title: "Discover Nearby Gems",
    text: "Find attractions, restaurants, museums, and hidden spots around your location.",
  },
  {
    icon: "🎤",
    title: "Talk Naturally",
    text: "Ask questions using voice or text just like you're chatting with a personal tour guide.",
  },
];

const CityLensSlider = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent(prev => (prev + 1) % slides.length);
    }, 4000);

    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrent(prev => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrent(prev =>
      prev === 0 ? slides.length - 1 : prev - 1
    );
  };

  return (
    <div className="slider-container">
      <div className="slide-card">
        <div className="slide-icon">
          {slides[current].icon}
        </div>

        <h2 className="slide-title">
          {slides[current].title}
        </h2>

        <p className="slide-text">
          {slides[current].text}
        </p>

        <div className="slider-controls">
          <button onClick={prevSlide}>◀</button>
          <button onClick={nextSlide}>▶</button>
        </div>

        <div className="slider-dots">
          {slides.map((_, index) => (
            <span
              key={index}
              className={
                current === index
                  ? "dot active-dot"
                  : "dot"
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CityLensSlider;