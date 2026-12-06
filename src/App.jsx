import { useMemo, useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import { FileText, Mail, X, Accessibility, ChevronDown } from 'lucide-react';
import { cvData } from './data/cv';
import heroImage from './assets/hero.png';
import MeshBackground from './components/MeshBackground';

const accentClasses = ['sage', 'ink', 'copper', 'blue', 'violet'];

function enrichProjects(projects) {
  const baseYear = new Date().getFullYear();

  return projects.map((project, index) => ({
    ...project,
    year: project.year || String(baseYear - Math.min(index, 4)),
    organization: project.organization || project.tags?.[0] || 'Selected work',
    collaborators: project.collaborators || '',
    impact: project.impact || 'Foundation case study. Add the final video, process notes, and outcomes here.',
    accent: accentClasses[index % accentClasses.length],
    mediaLabel: project.mediaLabel || 'Project media slot',
  }));
}

const getWeatherEmoji = (code) => {
  if (code <= 3) return '☀️'; // clear, partly cloudy
  if (code <= 48) return '☁️'; // fog
  if (code <= 67) return '🌧️'; // rain
  if (code <= 77) return '❄️'; // snow
  if (code <= 82) return '🌧️'; // rain showers
  if (code <= 86) return '❄️'; // snow showers
  return '⛈️'; // thunderstorm
};

function MobileProjectModal({ project, isPcbMode }) {
  const hasImages = project.images && project.images.length > 0;
  const totalSlides = hasImages ? project.images.length + 1 : 1;
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  const handleNextSlide = (e) => {
    if (e) e.stopPropagation();
    if (totalSlides <= 1) return;
    setCurrentSlideIndex((prev) => (prev + 1) % totalSlides);
  };

  const handlePrevSlide = (e) => {
    if (e) e.stopPropagation();
    if (totalSlides <= 1) return;
    setCurrentSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  return (
    <motion.div 
      onClick={handleNextSlide}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.15}
      onDragEnd={(e, info) => {
        if (info.offset.x < -50) {
          handleNextSlide();
        } else if (info.offset.x > 50) {
          handlePrevSlide();
        }
      }}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: isPcbMode ? '#0a100a' : '#ffffff',
        border: isPcbMode ? '1px solid #00ffaa' : 'none',
        borderRadius: '24px',
        overflow: 'hidden',
        position: 'relative',
        cursor: totalSlides > 1 ? 'pointer' : 'default'
    }}>
      {/* iOS Style Pull Indicator */}
      <div style={{
        position: 'absolute',
        top: '8px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '36px',
        height: '4px',
        borderRadius: '4px',
        background: isPcbMode ? 'rgba(0,255,170,0.3)' : 'rgba(0,0,0,0.1)',
        zIndex: 20,
        pointerEvents: 'none'
      }} />

      {/* Slide 0: Text */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: currentSlideIndex === 0 ? 1 : 0 }}
        style={{
          position: 'absolute',
          inset: 0,
          padding: '40px 24px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          pointerEvents: currentSlideIndex === 0 ? 'auto' : 'none',
          overflowY: 'auto',
          zIndex: 5
        }}
      >
        <h3 style={{ 
          fontSize: '1.75rem', 
          fontWeight: 700, 
          marginBottom: '16px', 
          color: isPcbMode ? '#ffffff' : 'var(--text-strong)' 
        }}>
          {project.title}
        </h3>
        {project.tags && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
            {project.tags.map(tag => (
              <span key={tag} style={{
                background: isPcbMode ? 'rgba(0,255,170,0.1)' : 'rgba(0,0,0,0.05)',
                color: isPcbMode ? '#00ffaa' : 'var(--text-main)',
                padding: '6px 12px',
                borderRadius: '100px',
                fontSize: '12px',
                fontWeight: 600,
              }}>
                {tag}
              </span>
            ))}
          </div>
        )}
        <p style={{ 
          fontSize: '15px', 
          lineHeight: 1.6, 
          color: isPcbMode ? '#a0c0a0' : 'var(--text-main)', 
          marginBottom: '0' 
        }}>
          {project.description}
        </p>
      </motion.div>

      {/* Slide 1..N: Images */}
      {hasImages && project.images.map((imgSrc, idx) => {
        const slideIdx = idx + 1;
        return (
          <motion.img
            key={idx}
            src={imgSrc}
            alt={`${project.title} screenshot ${idx + 1}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: currentSlideIndex === slideIdx ? 1 : 0 }}
            transition={{ duration: 0.3 }}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              pointerEvents: 'none',
              zIndex: 4
            }}
          />
        );
      })}
      
      {/* Indicator */}
      {totalSlides > 1 && (
        <div style={{
          position: 'absolute',
          bottom: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: '6px',
          background: 'rgba(0,0,0,0.4)',
          padding: '8px 14px',
          borderRadius: '100px',
          backdropFilter: 'blur(8px)',
          zIndex: 10
        }}>
          {Array.from({ length: totalSlides }).map((_, idx) => (
            <div key={idx} style={{
              width: '6px', height: '6px', borderRadius: '50%',
              background: currentSlideIndex === idx ? '#fff' : 'rgba(255,255,255,0.3)',
              transition: 'background 0.2s ease',
              boxShadow: currentSlideIndex === idx ? '0 0 4px rgba(255,255,255,0.8)' : 'none'
            }} />
          ))}
        </div>
      )}
    </motion.div>
  );
}

function ProjectPreview({ project }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Auto-play effect
  useEffect(() => {
    if (!isAutoPlaying || !project.images || project.images.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % project.images.length);
    }, 2000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, project.images]);

  // Keyboard arrow key navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!project.images || project.images.length <= 1) return;
      if (e.key === 'ArrowRight' || e.key === 'Right') {
        e.preventDefault(); // Stop page from scrolling
        setIsAutoPlaying(false);
        setCurrentImageIndex((prev) => (prev + 1) % project.images.length);
      } else if (e.key === 'ArrowLeft' || e.key === 'Left') {
        e.preventDefault(); // Stop page from scrolling
        setIsAutoPlaying(false);
        setCurrentImageIndex((prev) => (prev - 1 + project.images.length) % project.images.length);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [project.images]);

  // Handle scroll scrubbing
  const handleWheel = (e) => {
    e.stopPropagation();
    if (!project.images || project.images.length <= 1) return;
    setIsAutoPlaying(false);
    if (Math.abs(e.deltaY) > 10) {
      if (e.deltaY > 0) {
        setCurrentImageIndex((prev) => Math.min(prev + 1, project.images.length - 1));
      } else {
        setCurrentImageIndex((prev) => Math.max(prev - 1, 0));
      }
    }
  };

  const hasImages = project.images && project.images.length > 0;

  return (
    <div 
      className={`media-frame ${project.accent}`} 
      onWheel={handleWheel}
      onMouseLeave={() => setIsAutoPlaying(true)}
      onClick={() => {
        if (!project.images || project.images.length <= 1) return;
        setIsAutoPlaying(false);
        setCurrentImageIndex((prev) => (prev + 1) % project.images.length);
      }}
      style={{
        width: '100%',
        height: '100%',
        borderRadius: '32px',
        overflow: 'hidden',
        position: 'relative',
        boxShadow: '0 40px 100px rgba(0,0,0,0.25)',
        border: '1px solid rgba(255, 255, 255, 0.4)'
      }}
    >
      {hasImages && project.images.map((imgSrc, idx) => (
        <motion.img
          key={idx}
          src={imgSrc}
          alt={`${project.title} screenshot ${idx + 1}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: currentImageIndex === idx ? 1 : 0 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: currentImageIndex === idx ? 1 : 0,
            pointerEvents: 'none'
          }}
        />
      ))}

      {/* Dark gradient for text readability */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.4) 40%, transparent 100%)',
        zIndex: 2,
        pointerEvents: 'none'
      }} />
      <div className="glass-overlay" />
      
      {/* Image Indicator (Top Right) */}
      {hasImages && project.images.length > 1 && (
        <div style={{
          position: 'absolute',
          top: '24px',
          right: '24px',
          zIndex: 4,
          display: 'flex',
          gap: '6px',
          background: 'rgba(0, 0, 0, 0.4)',
          padding: '6px 10px',
          borderRadius: '12px',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          {project.images.map((_, idx) => (
            <div 
              key={idx}
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: currentImageIndex === idx ? '#ffffff' : 'rgba(255, 255, 255, 0.3)',
                transition: 'background 0.2s ease',
                boxShadow: currentImageIndex === idx ? '0 0 4px rgba(255,255,255,0.8)' : 'none'
              }}
            />
          ))}
        </div>
      )}
      
      {/* Preload the rest of the images for this specific project upon hover */}
      {hasImages && project.images.length > 1 && (
        <div style={{ display: 'none', visibility: 'hidden', opacity: 0, position: 'absolute', pointerEvents: 'none' }}>
          {project.images.slice(1).map(img => (
            <img key={`preload-${img}`} src={img} alt="" aria-hidden="true" />
          ))}
        </div>
      )}

      {/* Text Overlay */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: '40px',
        zIndex: 3,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        <h3 style={{
          fontSize: '2rem',
          fontWeight: 700,
          letterSpacing: '-0.02em',
          lineHeight: 1.1,
          color: '#ffffff',
          margin: 0
        }}>
          <span style={{ 
            display: 'block', 
            fontSize: '0.9rem', 
            fontWeight: 500, 
            color: 'rgba(255, 255, 255, 0.55)', 
            marginBottom: '6px',
            textTransform: 'uppercase',
            letterSpacing: '0.06em'
          }}>
            {project.organization}
          </span>
          {project.title}
        </h3>
        <p style={{
          fontSize: '0.98rem',
          lineHeight: 1.45,
          color: 'rgba(255, 255, 255, 0.85)',
          margin: 0
        }}>
          {project.description}
        </p>

        {/* Frosted Glass Pills (Tech Stack) */}
        {project.technologies && project.technologies.length > 0 && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
            {project.technologies.map(tech => (
              <span key={tech} style={{ 
                background: 'rgba(255, 255, 255, 0.1)', 
                border: '1px solid rgba(255, 255, 255, 0.15)', 
                backdropFilter: 'blur(12px)', 
                padding: '4px 12px', 
                borderRadius: '20px', 
                fontSize: '0.8rem', 
                fontWeight: 500,
                color: 'rgba(255, 255, 255, 0.9)' 
              }}>
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AboutDialog({ onClose }) {
  const educationList = [
    {
      title: "M.Sc. in Biomedical Engineering",
      subtitle: "Specialization in IoT"
    },
    {
      title: "B.Sc. in Biomedical Engineering",
      subtitle: "Specialization in Electronics"
    }
  ];

  const experienceList = [
    "Technical Product Analyst",
    "University Instructor",
    "Content Creator"
  ];

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <article
        className="project-dialog"
        style={{ 
          maxWidth: '460px', 
          padding: '36px 40px', 
          gridTemplateColumns: '1fr',
          borderRadius: '18px',
          background: 'rgba(255, 255, 255, 0.88)',
          backdropFilter: 'blur(24px)',
          boxShadow: '0 24px 80px rgba(0, 0, 0, 0.12)',
          border: '1px solid rgba(255, 255, 255, 0.9)',
          position: 'relative',
          overflow: 'hidden'
        }}
        aria-modal="true"
        role="dialog"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="icon-button close-button" type="button" onClick={onClose} aria-label="Close about modal">
          <X size={18} strokeWidth={2} />
        </button>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* Education Section */}
          <div>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-strong)' }}>
              Education
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {educationList.map((item, i) => (
                <div key={i}>
                  <h4 style={{ margin: '0 0 2px', fontSize: '0.95rem', fontWeight: 500, letterSpacing: '-0.01em', color: 'var(--text-strong)' }}>
                    {item.title}
                  </h4>
                  <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.85rem', fontWeight: 400 }}>
                    {item.subtitle}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ height: '1px', background: 'var(--line)', width: '100%' }} />

          {/* Experiences Section */}
          <div>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-strong)' }}>
              Experiences
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {experienceList.map((title, i) => (
                <h4 key={i} style={{ margin: 0, fontSize: '0.95rem', fontWeight: 500, letterSpacing: '-0.01em', color: 'var(--text-strong)' }}>
                  {title}
                </h4>
              ))}
            </div>
          </div>

        </div>
      </article>
    </div>
  );
}

function AccessibilityDialog({ onClose, isFixedPreview, setIsFixedPreview, reducedMotion, setReducedMotion }) {
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <article
        className="project-dialog"
        style={{ 
          maxWidth: '440px', 
          padding: '32px', 
          gridTemplateColumns: '1fr',
          borderRadius: '20px',
          background: 'rgba(255, 255, 255, 0.92)',
          backdropFilter: 'blur(24px)',
          boxShadow: '0 24px 80px rgba(0, 0, 0, 0.15)',
          border: '1px solid rgba(255, 255, 255, 0.9)',
          position: 'relative'
        }}
        aria-modal="true"
        role="dialog"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button className="icon-button close-button" type="button" onClick={onClose} aria-label="Close accessibility options">
          <X size={18} />
        </button>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Accessibility size={22} style={{ color: 'var(--text-strong)' }} />
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-strong)' }}>
              Accessibility Options
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Fixed Media Preview Option */}
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', gap: '16px' }}>
              <div>
                <span style={{ display: 'block', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-strong)' }}>
                  Fixed Media Preview Position
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--muted)', display: 'block', marginTop: '2px' }}>
                  Keep project preview in a fixed static position instead of tracking cursor motion.
                </span>
              </div>
              <input
                type="checkbox"
                checked={isFixedPreview}
                onChange={(e) => setIsFixedPreview(e.target.checked)}
                style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#000', flexShrink: 0 }}
              />
            </label>

            <div style={{ height: '1px', background: 'var(--line)' }} />

            {/* Reduce Motion Option */}
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', gap: '16px' }}>
              <div>
                <span style={{ display: 'block', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-strong)' }}>
                  Reduce Ambient Motion
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--muted)', display: 'block', marginTop: '2px' }}>
                  Pause background floating mesh animations for reduced GPU load and visual clarity.
                </span>
              </div>
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={(e) => setReducedMotion(e.target.checked)}
                style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#000', flexShrink: 0 }}
              />
            </label>
          </div>

          <div style={{ height: '1px', background: 'var(--line)' }} />

          {/* Keyboard Guide */}
          <div>
            <h4 style={{ margin: '0 0 12px', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--muted)' }}>
              Keyboard Shortcuts Guide
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-strong)', fontWeight: 500 }}>Navigate Projects</span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <kbd style={{ background: 'rgba(0,0,0,0.06)', padding: '3px 8px', borderRadius: '6px', fontFamily: 'monospace', fontWeight: 600 }}>↑</kbd>
                  <kbd style={{ background: 'rgba(0,0,0,0.06)', padding: '3px 8px', borderRadius: '6px', fontFamily: 'monospace', fontWeight: 600 }}>↓</kbd>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-strong)', fontWeight: 500 }}>Cycle Project Screenshots</span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <kbd style={{ background: 'rgba(0,0,0,0.06)', padding: '3px 8px', borderRadius: '6px', fontFamily: 'monospace', fontWeight: 600 }}>←</kbd>
                  <kbd style={{ background: 'rgba(0,0,0,0.06)', padding: '3px 8px', borderRadius: '6px', fontFamily: 'monospace', fontWeight: 600 }}>→</kbd>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}


function App() {
  const projects = useMemo(() => enrichProjects(cvData.projects), []);
  const [activeIndex, setActiveIndex] = useState(null);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const hoverTimeoutRef = useRef(null);

  // Accessibility & Preview Customization States
  const [isFixedPreview, setIsFixedPreview] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isAccessibilityOpen, setIsAccessibilityOpen] = useState(false);
  const projectRefs = useRef([]);

  // Easter Egg States
  const [isPcbMode, setIsPcbMode] = useState(false);
  const [nameClicks, setNameClicks] = useState(0);
  const [showEasterEggHint, setShowEasterEggHint] = useState(false);
  
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [showCurseButton, setShowCurseButton] = useState(false);

  const [weatherData, setWeatherData] = useState(null);
  const [isWeatherActive, setIsWeatherActive] = useState(false);
  const [showWeatherHint, setShowWeatherHint] = useState(false);

  const [mobileActiveIndex, setMobileActiveIndex] = useState(null);
  const [showOtherProjects, setShowOtherProjects] = useState(false);

  const otherProjectCount = 4;
  const primaryProjectCount = Math.max(0, projects.length - otherProjectCount);
  const primaryProjects = projects.slice(0, primaryProjectCount);
  const otherProjects = projects.slice(primaryProjectCount);
  const visibleProjectCount = showOtherProjects ? projects.length : primaryProjectCount;

  const corners = useMemo(() => [
    { bottom: '28px', left: '28px' }, // Left Bottom
    { top: '32px', left: '28px' }      // Left Top
  ], []);

  const [hintCorner, setHintCorner] = useState(corners[0]);

  // Idle/Dwell Timer for PCB Mode Easter Egg Hint (1 minute for optimal visitor engagement)
  useEffect(() => {
    const hintTimer = setTimeout(() => {
      if (!isPcbMode) {
        const randomPos = corners[Math.floor(Math.random() * corners.length)];
        setHintCorner(randomPos);
        setShowEasterEggHint(true);
      }
    }, 60000); // 1 minute (60 seconds)
    return () => clearTimeout(hintTimer);
  }, [isPcbMode, corners]);

  // Keyboard Up/Down Navigation for Projects
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target?.tagName) || isAboutOpen || mobileActiveIndex !== null || isAccessibilityOpen) {
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = prev === null ? 0 : Math.min(prev + 1, visibleProjectCount - 1);
          if (projectRefs.current[next]) {
            projectRefs.current[next].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
          return next;
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = prev === null ? 0 : Math.max(prev - 1, 0);
          if (projectRefs.current[next]) {
            projectRefs.current[next].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visibleProjectCount, isAboutOpen, mobileActiveIndex, isAccessibilityOpen]);

  useEffect(() => {
    if (mobileActiveIndex !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileActiveIndex]);

  useEffect(() => {
    let interval;
    if (isPcbMode && loadingProgress < 99) {
      interval = setInterval(() => {
        setLoadingProgress((prev) => {
          const next = prev + Math.floor(Math.random() * 4) + 1;
          return next > 99 ? 99 : next;
        });
      }, 150);
    } else if (isPcbMode && loadingProgress >= 99 && !showCurseButton) {
      const timeout = setTimeout(() => {
        setShowCurseButton(true);
      }, 5000);
      return () => clearTimeout(timeout);
    } else if (!isPcbMode) {
      setLoadingProgress(0);
      setShowCurseButton(false);
    }
    return () => clearInterval(interval);
  }, [isPcbMode, loadingProgress, showCurseButton]);

  const handleNameClick = () => {
    const next = nameClicks + 1;
    setNameClicks(next);
    if (next >= 3) {
      setIsPcbMode(!isPcbMode);
      setNameClicks(0);
      setShowEasterEggHint(false);
    }
  };

  const handleDateStampClick = async () => {
    if (!isWeatherActive) {
      setIsWeatherActive(true);
      setShowWeatherHint(true);
      
      setTimeout(() => {
        setShowWeatherHint(false);
      }, 5000);

      try {
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=65.0121&longitude=25.4651&current_weather=true');
        const data = await res.json();
        if (data && data.current_weather) {
          setWeatherData({
            temp: Math.round(data.current_weather.temperature),
            code: data.current_weather.weathercode
          });
        }
      } catch (e) {
        console.error('Weather fetch error', e);
      }
    } else {
      setIsWeatherActive(false);
      setShowWeatherHint(false);
    }
  };

  const activeProject = activeIndex === null ? null : projects[activeIndex];

  // Global Mouse Tracking for Media Preview
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 1500, damping: 40, mass: 0.05 });
  const springY = useSpring(mouseY, { stiffness: 1500, damping: 40, mass: 0.05 });

  useEffect(() => {
    if (isFixedPreview) return;
    const handleMouseMove = (e) => {
      const offsetX = (e.clientX - window.innerWidth / 2) * 0.5;
      const offsetY = (e.clientY - window.innerHeight / 2) * 0.5;
      mouseX.set(offsetX);
      mouseY.set(offsetY);
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY, isFixedPreview]);

  return (
    <main className="portfolio-shell">
      <MeshBackground isPcbMode={isPcbMode} reducedMotion={reducedMotion} />

      {/* Top Right Icon-Only Accessibility Button */}
      <button
        type="button"
        onClick={() => setIsAccessibilityOpen(true)}
        aria-label="Accessibility settings"
        title="Accessibility settings"
        style={{
          position: 'fixed',
          top: '24px',
          right: '24px',
          zIndex: 120,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '42px',
          height: '42px',
          borderRadius: '50%',
          background: isPcbMode ? 'rgba(7, 15, 12, 0.85)' : 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(16px)',
          border: isPcbMode ? '1px solid rgba(0, 255, 170, 0.4)' : '1px solid rgba(12, 16, 21, 0.12)',
          boxShadow: isPcbMode ? '0 4px 16px rgba(0, 255, 170, 0.15)' : '0 4px 16px rgba(0, 0, 0, 0.06)',
          color: isPcbMode ? '#00ffaa' : 'var(--text-strong)',
          cursor: 'pointer',
          transition: 'transform 0.2s ease, background 0.2s ease'
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.08)')}
        onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      >
        <Accessibility size={20} />
      </button>

      <section
        className="project-column"
        aria-label="Selected projects"
      >
        <div className="project-list">
          {primaryProjects.map((project, index) => (
            <motion.button
              ref={(el) => (projectRefs.current[index] = el)}
              key={project.title}
              className={`project-row ${activeIndex === index ? 'active-row' : ''}`}
              onClick={() => {
                if (window.innerWidth <= 980) {
                  setMobileActiveIndex(index);
                }
              }}
              onMouseEnter={() => {
                if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
                setActiveIndex(index);
              }}
              onFocus={() => {
                if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
                setActiveIndex(index);
              }}
              onMouseLeave={() => {
                hoverTimeoutRef.current = setTimeout(() => {
                  setActiveIndex(null);
                }, 150);
              }}
              onBlur={() => {
                hoverTimeoutRef.current = setTimeout(() => {
                  setActiveIndex(null);
                }, 150);
              }}
              animate={{
                backgroundColor: activeIndex === index ? (isPcbMode ? 'rgba(0, 255, 170, 0.15)' : 'rgba(255, 255, 255, 1)') : 'rgba(255, 255, 255, 0)',
                boxShadow: activeIndex === index ? '0 8px 20px -4px rgba(0, 0, 0, 0.08)' : '0 0px 0px 0px rgba(0, 0, 0, 0)',
                scale: activeIndex === index ? 1.02 : 1,
                zIndex: activeIndex === index ? 10 : 1
              }}
              transition={{ type: "tween", duration: 0.1, ease: "easeOut" }}
              style={{
                borderRadius: '12px',
                padding: '8px 16px',
                marginLeft: '-16px',
                border: 'none',
                position: 'relative',
                cursor: 'default',
                width: '100%',
                maxWidth: '400px'
              }}
            >
              <div className="project-grid">
                <div className="project-name-col">
                  <span className="project-name" style={{ color: isPcbMode ? '#e0ffe0' : undefined }}>{project.title}</span>
                </div>
                <span className="project-year" style={{ color: isPcbMode ? '#00ffaa' : undefined }}>{project.year}</span>
              </div>
            </motion.button>
          ))}

          {otherProjects.length > 0 && (
            <>
              <motion.button
                type="button"
                className="project-row"
                aria-expanded={showOtherProjects}
                onClick={() => {
                  setShowOtherProjects((prev) => {
                    const next = !prev;
                    if (!next && activeIndex !== null && activeIndex >= primaryProjectCount) {
                      setActiveIndex(null);
                    }
                    return next;
                  });
                }}
                onMouseEnter={() => {
                  if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
                  setActiveIndex(null);
                }}
                whileHover={reducedMotion ? undefined : {
                  backgroundColor: isPcbMode ? 'rgba(0, 255, 170, 0.12)' : 'rgba(255, 255, 255, 0.72)',
                  scale: 1.01
                }}
                transition={{ type: "tween", duration: 0.12, ease: "easeOut" }}
                style={{
                  borderRadius: '12px',
                  padding: '8px 16px',
                  marginLeft: '-16px',
                  border: 'none',
                  position: 'relative',
                  cursor: 'pointer',
                  width: '100%',
                  maxWidth: '400px',
                  backgroundColor: showOtherProjects
                    ? (isPcbMode ? 'rgba(0, 255, 170, 0.08)' : 'rgba(255, 255, 255, 0.5)')
                    : 'rgba(255, 255, 255, 0)'
                }}
              >
                <div className="project-grid">
                  <div className="project-name-col">
                    <span
                      className="project-name"
                      style={{
                        color: isPcbMode ? '#00ffaa' : 'var(--muted)',
                        fontWeight: 500
                      }}
                    >
                      Archive
                    </span>
                  </div>
                  <span
                    className="project-year"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      opacity: 0.75,
                      color: isPcbMode ? '#00ffaa' : undefined
                    }}
                  >
                    <span>{otherProjects.length}</span>
                    <ChevronDown
                      size={15}
                      style={{
                        transform: showOtherProjects ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 200ms ease'
                      }}
                    />
                  </span>
                </div>
              </motion.button>

              <AnimatePresence initial={false}>
                {showOtherProjects && (
                  <motion.div
                    key="other-projects"
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                    animate={reducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                    style={{
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '24px',
                      marginLeft: '-24px',
                      paddingLeft: '24px',
                      paddingRight: '16px',
                      paddingTop: '4px',
                      paddingBottom: '16px'
                    }}
                  >
                    {otherProjects.map((project, offset) => {
                      const index = primaryProjectCount + offset;
                      return (
                        <motion.button
                          ref={(el) => (projectRefs.current[index] = el)}
                          key={project.title}
                          className={`project-row ${activeIndex === index ? 'active-row' : ''}`}
                          onClick={() => {
                            if (window.innerWidth <= 980) {
                              setMobileActiveIndex(index);
                            }
                          }}
                          onMouseEnter={() => {
                            if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
                            setActiveIndex(index);
                          }}
                          onFocus={() => {
                            if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
                            setActiveIndex(index);
                          }}
                          onMouseLeave={() => {
                            hoverTimeoutRef.current = setTimeout(() => {
                              setActiveIndex(null);
                            }, 150);
                          }}
                          onBlur={() => {
                            hoverTimeoutRef.current = setTimeout(() => {
                              setActiveIndex(null);
                            }, 150);
                          }}
                          animate={{
                            backgroundColor: activeIndex === index ? (isPcbMode ? 'rgba(0, 255, 170, 0.15)' : 'rgba(255, 255, 255, 1)') : 'rgba(255, 255, 255, 0)',
                            boxShadow: activeIndex === index ? '0 8px 20px -4px rgba(0, 0, 0, 0.08)' : '0 0px 0px 0px rgba(0, 0, 0, 0)',
                            scale: activeIndex === index ? 1.02 : 1,
                            zIndex: activeIndex === index ? 10 : 1
                          }}
                          transition={{ type: "tween", duration: 0.1, ease: "easeOut" }}
                          style={{
                            borderRadius: '12px',
                            padding: '8px 16px',
                            marginLeft: '-16px',
                            border: 'none',
                            position: 'relative',
                            cursor: 'default',
                            width: '100%',
                            maxWidth: '400px'
                          }}
                        >
                          <div className="project-grid">
                            <div className="project-name-col">
                              <span className="project-name" style={{ color: isPcbMode ? '#e0ffe0' : undefined }}>{project.title}</span>
                            </div>
                            <span className="project-year" style={{ color: isPcbMode ? '#00ffaa' : undefined }}>{project.year}</span>
                          </div>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </section>

      <section className="identity-column" aria-label="Introduction">
        <motion.div 
          className="floating-preview"
          style={{ 
            x: isFixedPreview ? 0 : springX, 
            y: isFixedPreview ? 0 : springY,
            position: 'fixed',
            left: isFixedPreview ? '38vw' : '52vw',
            top: '50%',
            marginTop: '-35vh',
            zIndex: 100,
            height: '70vh',
            width: '55vh',
            pointerEvents: activeProject ? 'auto' : 'none'
          }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: activeProject ? 1 : 0, scale: activeProject ? 1 : 0.95 }}
          transition={{ duration: 0.1, ease: "easeOut" }}
          onMouseLeave={() => setActiveIndex(null)}
        >
          <AnimatePresence mode="wait">
            {activeProject && (
              <motion.div
                key={activeProject.title}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.08, ease: "easeOut" }}
                style={{ width: '100%', height: '100%' }}
              >
                <ProjectPreview project={activeProject} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <div 
          className={`identity-copy ${activeProject ? 'fade-out' : ''}`}
        >
          <p className="eyebrow" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: isPcbMode ? '#00ffaa' : 'var(--muted)', marginBottom: '12px', fontWeight: 600 }}>
            University of Oulu • Finland
          </p>

          <h1 style={{ fontSize: '2.4rem', lineHeight: 1.25, letterSpacing: '-0.03em', color: isPcbMode ? '#ffffff' : 'var(--text-strong)', marginBottom: '24px' }}>
            <strong 
              onClick={handleNameClick}
              style={{ fontWeight: 700, userSelect: 'none', cursor: 'default' }}
            >
              {cvData.personal.name},
            </strong>
            <br />
            <span style={{ fontWeight: 400, color: isPcbMode ? '#d0ebd0' : undefined }}>biomedical eng. specializing in </span>
            <span className="apple-gradient-text" style={{ fontWeight: 700 }}>IoT & Edge AI.</span>
          </h1>

          <nav className="link-row" aria-label="Profile links">
            <button type="button" onClick={() => setIsAboutOpen(true)} style={{ color: isPcbMode ? '#00ffaa' : undefined }}>
              <FileText size={14} />
              About
            </button>
            <a href={`mailto:${cvData.personal.email}`} style={{ color: isPcbMode ? '#00ffaa' : undefined }}>
              <Mail size={14} />
              Email
            </a>
            <a href={`https://${cvData.personal.linkedin}`} target="_blank" rel="noreferrer" style={{ color: isPcbMode ? '#00ffaa' : undefined }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
              LinkedIn
            </a>
            <a href={`https://${cvData.personal.github}`} target="_blank" rel="noreferrer" style={{ color: isPcbMode ? '#00ffaa' : undefined }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
              </svg>
              GitHub
            </a>
          </nav>

          {/* PCB Mode Secret Loading Bar - Inline */}
          <AnimatePresence>
            {isPcbMode && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: 'auto', marginTop: 32 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  color: '#00ffaa'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', width: '100%' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      Loading Secret Portfolio
                    </span>
                    <span style={{ fontSize: '1.2rem', fontWeight: 300, fontVariantNumeric: 'tabular-nums' }}>
                      {loadingProgress}%
                    </span>
                  </div>
                  
                  <div style={{ width: '100%', height: '6px', background: 'rgba(0,255,170,0.15)', borderRadius: '3px', overflow: 'hidden' }}>
                    <motion.div 
                      initial={{ width: '0%' }}
                      animate={{ width: `${loadingProgress}%` }}
                      transition={{ duration: 0.2 }}
                      style={{ height: '100%', background: '#00ffaa', boxShadow: '0 0 8px rgba(0,255,170,0.8)' }}
                    />
                  </div>

                  <AnimatePresence>
                    {showCurseButton && (
                      <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => {
                          setIsPcbMode(false);
                        }}
                        style={{
                          marginTop: '8px',
                          background: 'rgba(0, 255, 170, 0.05)',
                          border: '1px solid rgba(0, 255, 170, 0.4)',
                          color: '#00ffaa',
                          padding: '10px 20px',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          fontWeight: 500,
                          cursor: 'pointer',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          textAlign: 'center',
                          width: '100%',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        Perfectionism is a curse
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div style={{ position: 'relative' }}>
          <p 
            className="date-stamp" 
            onClick={handleDateStampClick}
            style={{ 
              opacity: activeProject ? 0 : 1, 
              transition: `opacity 0.3s ease ${activeProject ? '0s' : '0.15s'}`,
              userSelect: 'none',
              cursor: 'pointer',
              color: isPcbMode ? '#00ffaa' : undefined
            }}
          >
            {isWeatherActive ? (
              `📍 Oulu, FI • ${weatherData ? `${weatherData.temp}°C ${getWeatherEmoji(weatherData.code)}` : 'Loading...'} • ${new Date().toLocaleTimeString('en-US', { timeZone: 'Europe/Helsinki', hour: '2-digit', minute: '2-digit', hour12: false })}`
            ) : (
              "Dec '26"
            )}
          </p>

          <AnimatePresence>
            {showWeatherHint && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                style={{
                  position: 'absolute',
                  bottom: '100%',
                  right: '24px',
                  marginBottom: '12px',
                  background: 'rgba(255, 255, 255, 0.9)',
                  backdropFilter: 'blur(10px)',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
                  border: '1px solid var(--line)',
                  fontSize: '0.8rem',
                  fontWeight: 500,
                  color: 'var(--text-strong)',
                  whiteSpace: 'nowrap',
                  pointerEvents: 'none',
                  zIndex: 20
                }}
              >
                Find the other Easter egg to load the secret portfolio.
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Modals & Overlays */}
      {isAboutOpen && <AboutDialog onClose={() => setIsAboutOpen(false)} />}
      
      {isAccessibilityOpen && (
        <AccessibilityDialog
          onClose={() => setIsAccessibilityOpen(false)}
          isFixedPreview={isFixedPreview}
          setIsFixedPreview={setIsFixedPreview}
          reducedMotion={reducedMotion}
          setReducedMotion={setReducedMotion}
        />
      )}

      {/* Clean Easter Egg Toast Hint (Left Top or Left Bottom) */}
      <AnimatePresence>
        {showEasterEggHint && !isPcbMode && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            style={{
              position: 'fixed',
              ...hintCorner,
              zIndex: 145,
              maxWidth: '320px',
              padding: '14px 18px',
              borderRadius: '16px',
              background: isPcbMode ? 'rgba(7, 15, 12, 0.92)' : 'rgba(255, 255, 255, 0.92)',
              backdropFilter: 'blur(20px)',
              border: isPcbMode ? '1px solid rgba(0, 255, 170, 0.4)' : '1px solid rgba(12, 16, 21, 0.12)',
              boxShadow: '0 12px 36px rgba(0, 0, 0, 0.12)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              color: 'var(--text-strong)',
              fontSize: '13px'
            }}
          >
            <p style={{
              margin: 0,
              color: 'var(--text-strong)',
              lineHeight: 1.45,
              fontWeight: 500,
              flex: 1
            }}>
              Repeatedly poking a certain word three times triggers a secret portfolio showcase.
            </p>

            <button
              onClick={() => setShowEasterEggHint(false)}
              style={{
                background: 'rgba(0, 0, 0, 0.05)',
                border: 'none',
                borderRadius: '50%',
                width: '22px',
                height: '22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0,
                color: 'var(--muted)',
                flexShrink: 0
              }}
              aria-label="Dismiss hint"
            >
              <X size={13} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Project Modal */}
      <AnimatePresence>
        {mobileActiveIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mobile-modal-overlay"
            onClick={() => setMobileActiveIndex(null)}
          >
            <motion.div 
              className="mobile-modal-content"
              onClick={(e) => e.stopPropagation()} 
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={0.2}
              onDragEnd={(e, info) => {
                if (info.offset.y > 100) {
                  setMobileActiveIndex(null);
                }
              }}
            >
              <button 
                className="mobile-close-btn"
                onClick={() => setMobileActiveIndex(null)}
              >
                <X size={18} />
              </button>
              <MobileProjectModal project={projects[mobileActiveIndex]} isPcbMode={isPcbMode} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Image Preloader for instant crossfades */}
      <div style={{ display: 'none', visibility: 'hidden', opacity: 0, position: 'absolute', pointerEvents: 'none' }}>
        {cvData.projects.map(p => p.images && p.images.length > 0 && (
          <img key={p.images[0]} src={p.images[0]} alt="preload-cover" />
        ))}
      </div>
    </main>
  );
}

export default App;