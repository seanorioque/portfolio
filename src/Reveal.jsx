import { useEffect, useRef, useState } from 'react';

// Fades an element in the first time it scrolls into view. `i` staggers neighbours (style.css: --i).
export default function Reveal({ as: Tag = 'div', className = '', i = 0, style, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShown(true); io.disconnect(); }
    }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`${className} reveal${shown ? ' in' : ''}`} style={{ '--i': i % 6, ...style }} {...rest} />;
}
