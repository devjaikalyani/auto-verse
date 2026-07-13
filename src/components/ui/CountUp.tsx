import { useEffect, useRef, useState } from 'react';

interface CountUpProps {
  to: number;
  duration?: number;
  decimals?: number;
  suffix?: string;
  className?: string;
  trigger?: unknown;
}

export default function CountUp({
  to,
  duration = 1.4,
  decimals = 0,
  suffix = '',
  className = '',
  trigger,
}: CountUpProps) {
  const [value, setValue] = useState(0);
  const startTs = useRef<number | null>(null);
  const raf = useRef(0);

  useEffect(() => {
    setValue(0);
    startTs.current = null;
    cancelAnimationFrame(raf.current);

    const tick = (ts: number) => {
      if (!startTs.current) startTs.current = ts;
      const t = Math.min((ts - startTs.current) / (duration * 1000), 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(eased * to);
      if (t < 1) raf.current = requestAnimationFrame(tick);
      else setValue(to);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to, duration, trigger]);

  return (
    <span className={className}>
      {value.toFixed(decimals)}{suffix}
    </span>
  );
}
