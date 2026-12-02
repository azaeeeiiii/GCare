import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';

// Pages where the button should never show
const HIDE_ON = ['/'];

const style = {
  position: 'fixed',
  right: 20,
  bottom: 96,
  zIndex: 5000,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 46,
  height: 46,
  border: 0,
  borderRadius: '50%',
  background: '#1b2437',
  color: '#fff',
  boxShadow: '0 6px 18px rgba(15, 23, 42, 0.3)',
  cursor: 'pointer',
};

export default function BackToTop({ threshold = 200, hideOn = HIDE_ON }) {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);
  const scroller = useRef(window);

  useEffect(() => {
    scroller.current = window;
    setVisible(false);
  }, [pathname]);

  useEffect(() => {
    function onScroll(e) {
      const t = e.target;
      if (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT') return;
      const isDoc = t === document || t === document.documentElement || t === document.body;
      scroller.current = isDoc ? window : t;
      const top = isDoc ? window.scrollY : t.scrollTop;
      setVisible(top > threshold);
    }
    // capture = true also catches scrolling inside inner containers
    document.addEventListener('scroll', onScroll, true);
    return () => document.removeEventListener('scroll', onScroll, true);
  }, [threshold]);

  if (!visible || hideOn.includes(pathname)) return null;

  return createPortal(
    <button
      type="button"
      aria-label="Back to top"
      style={style}
      onClick={() => scroller.current.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>,
    document.body,
  );
}