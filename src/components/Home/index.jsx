import React, { useEffect, useRef, useState } from "react";
import "./index.css"; // keep using the shared stylesheet you already have

const images = [
  "/assets/pet.jpg",
  "/assets/Pet Grooming.png",
  "/assets/medical.png",
  "/assets/petwalk.png",
];

const Home = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // gallery refs & state
  const galleryRef = useRef(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(true);

  // carousel controls
  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };
  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    const interval = setInterval(() => nextSlide(), 5000);
    return () => clearInterval(interval);
  }, []);

  // gallery scroll visibility handler
  const handleScroll = () => {
    const el = galleryRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setShowLeft(scrollLeft > 0);
    setShowRight(scrollLeft + clientWidth < scrollWidth - 1); // -1 tolerance
  };

  useEffect(() => {
    const el = galleryRef.current;
    if (!el) return;

    // ensure initial measurement after images settle
    const init = () => handleScroll();
    // small timeout allows browser to compute sizes after images load
    const t = setTimeout(init, 80);

    el.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleScroll);

    return () => {
      clearTimeout(t);
      el.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [galleryRef.current]);

  return (
    <>
      {/* Carousel (keeps your original sizing) */}
      <div className="home-container">
        <div className="carousel">
          <button className="carousel-btn left" onClick={prevSlide} aria-label="Previous slide">
            ❮
          </button>

          <img
            src={images[currentIndex]}
            alt={`carousel ${currentIndex + 1}`}
            className="carousel-img"
          />

          <button className="carousel-btn right" onClick={nextSlide} aria-label="Next slide">
            ❯
          </button>
        </div>

        <div className="dots">
          {images.map((_, idx) => (
            <span
              key={idx}
              className={`dot ${idx === currentIndex ? "active" : ""}`}
              onClick={() => setCurrentIndex(idx)}
              role="button"
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Testimonials - scoped classes to avoid conflict */}
      <section className="testimonials">
        <h1>
          What Our Happy
          <br /> Clients Say
        </h1>

        <div className="cards">
          <div className="testimonial-card" style={{ height: "300px" }}>
            <img src="/images/pet1.jpg" alt="testimonial pet" />
            <p>
              “I'm a testimonial. Click to edit me and add text that says something nice about you
              and your services.”
            </p>
            <h4>Dani, Pacific Heights</h4>
          </div>

          <div className="testimonial-card" style={{ marginTop: "100px", height: "300px" }}>
            <img src="/images/pet2.jpg" alt="testimonial pet" />
            <p>
              “I'm a testimonial. Click to edit me and add text that says something nice about you
              and your services.”
            </p>
            <h4>Tommy, Stonestown</h4>
          </div>

          <div className="testimonial-card" style={{ marginTop: "50px", height: "300px" }}>
            <img src="/images/pet3.jpg" alt="testimonial pet" />
            <p>
              “I'm a testimonial. Click to edit me and add text that says something nice about you
              and your services.”
            </p>
            <h4>Jill & Emma, Hayes Valley</h4>
          </div>
        </div>
      </section>

      {/* Customers gallery (horizontal scroll with buttons) */}
      <section className="customers">
        <h2>See All Our Glamorous Customers</h2>
        <button className="btn">Follow Us</button>

        <div className="customer-gallery-wrapper">
          {showLeft && (
            <button
              className="scroll-btn left"
              onClick={() =>
                galleryRef.current.scrollBy({ left: -300, behavior: "smooth" })
              }
              aria-label="Scroll left"
            >
              &#8592;
            </button>
          )}

          <div className="customer-gallery" ref={galleryRef}>
            <div className="customer-item">
              <img src="/images/c1.jpg" alt="cust 1" />
              <div className="overlay">
                <p>Lovely Groom ❤️</p>
              </div>
            </div>

            <div className="customer-item">
              <img src="/images/c2.jpg" alt="cust 2" />
              <div className="overlay">
                <p>Fresh & Happy 🐾</p>
              </div>
            </div>

            <div className="customer-item">
              <img src="/images/c3.jpg" alt="cust 3" />
              <div className="overlay">
                <p>Looking Glam ✨</p>
              </div>
            </div>

            <div className="customer-item">
              <img src="/images/c4.jpg" alt="cust 4" />
              <div className="overlay">
                <p>Perfect Style 😍</p>
              </div>
            </div>

            <div className="customer-item">
              <img src="/images/c5.jpg" alt="cust 5" />
              <div className="overlay">
                <p>Best Day Ever 🎉</p>
              </div>
            </div>

            <div className="customer-item">
              <img src="/images/c6.jpg" alt="cust 6" />
              <div className="overlay">
                <p>Pawfect Beauty 🐶</p>
              </div>
            </div>

            <div className="customer-item">
              <img src="/images/pet3.jpg" alt="cust 7" />
              <div className="overlay">
                <p>Adorable Look 💕</p>
              </div>
            </div>

            <div className="customer-item">
              <img src="/images/pet2.jpg" alt="cust 8" />
              <div className="overlay">
                <p>Stylish Pup 🐕</p>
              </div>
            </div>
          </div>

          {showRight && (
            <button
              className="scroll-btn right"
              onClick={() =>
                galleryRef.current.scrollBy({ left: 300, behavior: "smooth" })
              }
              aria-label="Scroll right"
            >
              &#8594;
            </button>
          )}
        </div>
      </section>
    </>
  );
};

export default Home;
