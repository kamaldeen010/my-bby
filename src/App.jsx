import React, { useState, useEffect, useRef } from 'react';

export default function App() {
  const [loading, setLoading] = useState(true);
  const canvasRef = useRef(null);

  // 1. Loading Animation: Bubbling hearts forming a giant heart
  useEffect(() => {
    if (!loading) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Handle resize
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Mathematical formula to define the target "Big Heart" shape
    // Returns a coordinate relative to the center of the screen
    const getHeartPoint = (t, scale) => {
      // Standard parametric heart equations
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      return { x: x * scale, y: y * scale };
    };

    // Particle class for the hundreds of small hearts
    class HeartParticle {
      constructor() {
        this.reset();
        // Stagger their initial positions so they don't all burst from the bottom at once
        this.y = height + Math.random() * height; 
      }

      reset() {
        this.x = Math.random() * width;
        this.y = height + 50;
        this.size = Math.random() * 6 + 4; // Small cute sizes
        this.speedY = Math.random() * 1.5 + 1; // Rise upward
        this.speedX = Math.sin(Math.random() * Math.PI) * 0.5; // Slight sway
        this.alpha = Math.random() * 0.4 + 0.6;
        this.phase = Math.random() * 100; // For swaying wave
        this.isTargeted = false; // True when they start locking into the big heart shape
        this.targetX = 0;
        this.targetY = 0;
      }

      update(time, shouldAssemble) {
        if (shouldAssemble) {
          // If it's time to form the big heart, calculate target position
          if (!this.isTargeted) {
            const scale = Math.min(width, height) * 0.018; // Responsive sizing for the big heart
            const t = Math.random() * Math.PI * 2;
            const targetOffset = getHeartPoint(t, scale);
            this.targetX = width / 2 + targetOffset.x;
            this.targetY = height / 2 + targetOffset.y;
            this.isTargeted = true;
          }

          // Smoothly glide towards the target coordinates
          this.x += (this.targetX - this.x) * 0.05;
          this.y += (this.targetY - this.y) * 0.05;
          
          // Add a tiny pulsing vibrate effect once assembled
          this.x += Math.sin(time * 0.05 + this.phase) * 0.1;
          this.y += Math.cos(time * 0.05 + this.phase) * 0.1;

        } else {
          // Default behavior: Bubble upwards continuously
          this.y -= this.speedY;
          this.x += Math.sin(time * 0.02 + this.phase) * 0.5 + this.speedX;

          // Loop back to bottom if it goes off screen before assembly time
          if (this.y < -20) {
            this.reset();
          }
        }
      }

      draw(context) {
        context.save();
        context.globalAlpha = this.alpha;
        context.fillStyle = `rgba(255, 75, 110, ${this.alpha})`;
        
        // Draw a vector heart shape for each particle
        context.beginPath();
        const topY = this.y - this.size / 2;
        context.moveTo(this.x, topY + this.size / 4);
        context.bezierCurveTo(this.x, topY, this.x - this.size / 2, topY, this.x - this.size / 2, topY + this.size / 2);
        context.bezierCurveTo(this.x - this.size / 2, topY + (this.size * 5) / 6, this.x, topY + this.size, this.x, this.y + this.size);
        context.bezierCurveTo(this.x, topY + this.size, this.x + this.size / 2, topY + (this.size * 5) / 6, this.x + this.size / 2, topY + this.size / 2);
        context.bezierCurveTo(this.x + this.size / 2, topY, this.x, topY, this.x, topY + this.size / 4);
        context.closePath();
        context.fill();
        context.restore();
      }
    }

    // Generate hundreds of particles (e.g., 350 for a dense, beautiful look)
    const particleCount = 350;
    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(new HeartParticle());
    }

    let startTime = Date.now();

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const elapsed = (Date.now() - startTime) / 1000;
      
      // Let them bubble freely for the first 12 seconds, 
      // then spend the rest of the 30 seconds beautifully locked into the giant heart
      const shouldAssemble = elapsed > 12;

      particles.forEach((p) => {
        p.update(Date.now(), shouldAssemble);
        p.draw(ctx);
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    // 30 Seconds Total Timer before switching to the letter
    const timer = setTimeout(() => {
      setLoading(false);
    }, 20000);

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [loading]);

  return (
    <div style={styles.container}>
      {loading ? (
        <div style={styles.loadingScreen}>
          <canvas ref={canvasRef} style={styles.canvas} />
          <div style={styles.loadingText}>All my love fr you and counting...</div>
        </div>
      ) : (
        <div style={styles.letterScreen}>
          {/* Subtle floating background elements for the letter screen */}
          <div style={styles.backgroundHearts}>
            {[...Array(15)].map((_, i) => (
              <span key={i} style={{
                ...styles.bgHeart, 
                left: `${Math.random() * 100}%`, 
                animationDelay: `${Math.random() * 5}s`,
                fontSize: `${Math.random() * 20 + 15}px`
              }}>❤️</span>
            ))}
          </div>
          
          {/* The sweet letter container easing from the downward direction */}
          <div style={styles.letterCard}>
            <div style={styles.heartIcon}>💝</div>
            <h1 style={styles.heading}>My Arike,</h1>
            
            <p style={styles.paragraph}>
              Seeing you not feeling your best completely breaks my heart. I am so, so sorry about 
              that stubborn stomach ache you are going through right now. If I could take the pain away 
              and carry it all myself, I would do it in a heartbeat just to see you smile.
            </p>
            
            <p style={styles.paragraph}>
              Please try to lighten your mood, my love. Close your eyes, take a deep breath, and remember 
              that this pain is only temporary, but what we share is forever. You are so strong, and I am right 
              here holding your hand through it all (maybe i am not holding😂)
            </p>
            
            <p style={styles.paragraph}>
              I need you to know something with absolute certainty: <strong>I love you, and I will always 
              love you until the very end of time.</strong> You are my absolute world, my peace,my atinuke💖, and my greatest 
              blessing. 
            </p>
            
            <p style={styles.paragraph}>
              Rest up well for me, drink some water, and let my love wrap around you like a warm blanket🥹. 
              Get well soon, my queen. 💖
            </p>
            
            <div style={styles.signature}>
              Forever and always Yours, <br />
              <span style={styles.signatureName}>Your Bby Oluwashinaayo mhii</span>
            </div>
          </div>
        </div>
      )}

      {/* Global CSS Injector for Keyframe Animations */}
      <style>{`
        @keyframes fadeInUp {
          0% {
            opacity: 0;
            transform: translateY(100px) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes floatUp {
          0% {
            transform: translateY(105vh) rotate(0deg);
            opacity: 0;
          }
          10% { opacity: 0.3; }
          90% { opacity: 0.3; }
          100% {
            transform: translateY(-20vh) rotate(360deg);
            opacity: 0;
          }
        }
        @keyframes pulseText {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

// Inline Styling Object
const styles = {
  container: {
    margin: 0,
    padding: 0,
    boxSizing: 'border-box',
    fontFamily: "'Poppins', 'Segoe UI', 'Helvetica Neue', sans-serif",
    backgroundColor: '#0a0104',
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    overflowX: 'hidden',
  },
  loadingScreen: {
    position: 'relative',
    width: '100vw',
    height: '100vh',
    backgroundColor: '#0c0205',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
  },
  canvas: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 1,
  },
  loadingText: {
    position: 'absolute',
    bottom: '8%',
    color: '#ff7597',
    fontSize: '1.2rem',
    fontWeight: '300',
    letterSpacing: '2px',
    zIndex: 2,
    textAlign: 'center',
    animation: 'pulseText 2.5s infinite ease-in-out',
    padding: '0 20px',
  },
  letterScreen: {
    position: 'relative',
    width: '100%',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1a0007 0%, #4a0014 50%, #1a0007 100%)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '40px 20px',
    zIndex: 2,
  },
  backgroundHearts: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    zIndex: 1,
    pointerEvents: 'none',
  },
  bgHeart: {
    position: 'absolute',
    bottom: '-10%',
    animation: 'floatUp 12s infinite linear',
  },
  letterCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    maxWidth: '550px',
    width: '100%',
    padding: '40px 35px',
    borderRadius: '24px',
    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5), inset 0 0 15px rgba(255, 75, 110, 0.1)',
    textAlign: 'center',
    zIndex: 2,
    animation: 'fadeInUp 2.5s cubic-bezier(0.21, 1.02, 0.43, 1.01) forwards',
    border: '1px solid rgba(255, 255, 255, 0.2)',
  },
  heartIcon: {
    fontSize: '3.5rem',
    marginBottom: '15px',
  },
  heading: {
    color: '#b0003a',
    fontSize: '2rem',
    marginBottom: '25px',
    fontWeight: '700',
  },
  paragraph: {
    color: '#423035',
    fontSize: '1.1rem',
    lineHeight: '1.7',
    marginBottom: '20px',
    textAlign: 'justify',
  },
  signature: {
    marginTop: '35px',
    color: '#700024',
    fontSize: '1.1rem',
    fontStyle: 'italic',
    lineHeight: '1.5',
  },
  signatureName: {
    fontSize: '1.3rem',
    fontWeight: '700',
    fontStyle: 'normal',
    color: '#b0003a',
  },
};