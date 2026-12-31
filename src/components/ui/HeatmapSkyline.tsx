import { useState, useEffect, useRef } from 'react';

type HeatmapDay = {
  date: string;
  count: number;
  label?: string;
};

type HeatmapStats = {
  total: number;
  first: string | null;
  last: string | null;
  busiest: { count: number; date: string }[];
  longestStreak: number;
};

type HeatmapSkylineProps = {
  days: HeatmapDay[];
  width?: number;
  height?: number;
  className?: string;
};

export default function HeatmapSkyline({ days, width = 800, height = 400, className = '' }: HeatmapSkylineProps) {
  const [stats, setStats] = useState<HeatmapStats>({ total: 0, first: null, last: null, busiest: [], longestStreak: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (containerRef.current) {
      const updateStats = () => {
        const total = days.reduce((sum, day) => sum + day.count, 0);
        const first = days[0]?.date ?? null;
        const last = days[days.length - 1]?.date ?? null;
        
        const busiest = days
          .filter(day => day.count > 0)
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);
        
        const longestStreak = calculateLongestStreak(days);
        
        setStats({
          total,
          first,
          last,
          busiest,
          longestStreak
        });
      };
      
      updateStats();
    }
  }, [days]);

  const calculateLongestStreak = (days: HeatmapDay[]): number => {
    if (days.length === 0) return 0;
    
    let maxStreak = 0;
    let currentStreak = 1;
    
    for (let i = 1; i < days.length; i++) {
      const prevDate = new Date(days[i-1].date);
      const currDate = new Date(days[i].date);
      
      // Check if consecutive days (assuming daily data)
      const timeDiff = currDate.getTime() - prevDate.getTime();
      const oneDay = 24 * 60 * 60 * 1000;
      
      if (timeDiff <= oneDay * 1.5) { // Allow some flexibility for time zones
        currentStreak++;
      } else {
        maxStreak = Math.max(maxStreak, currentStreak);
        currentStreak = 1;
      }
    }
    
    maxStreak = Math.max(maxStreak, currentStreak);
    return maxStreak;
  };

  useEffect(() => {
    if (containerRef.current && !isAnimating) {
      setIsAnimating(true);
      animationRef.current = window.requestAnimationFrame(() => {
        animateSkyline();
        setIsAnimating(false);
      });
    }
  }, [isAnimating]);

  const animateSkyline = () => {
    const container = containerRef.current;
    if (!container) return;
    
    const days = days.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const maxCount = Math.max(...days.map(day => day.count));
    
    // Create 3D skyline effect
    const barWidth = width / days.length;
    const maxHeight = height * 0.8;
    
    // Animate bars to their final heights
    const animateBar = (index: number, targetHeight: number) => {
      const barElement = container.querySelector(`[data-index="${index}"]`) as HTMLElement;
      if (!barElement) return;
      
      // Smooth animation
      let currentHeight = 0;
      const target = Math.min(targetHeight, maxHeight);
      const duration = 1000;
      const startTime = Date.now();
      
      const step = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = 0.5 + 0.5 * Math.sin(progress * Math.PI); // Ease-in-out
        
        barElement.style.height = `${Math.floor(barWidth * easedProgress)}px`;
        barElement.style.transform = `translateY(${maxHeight - easedProgress * targetHeight}px) rotateX(${easedProgress * 15}deg)`;
        
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };
      
      setTimeout(step, 16); // ~60fps
    };
    
    // Render bars
    const bars = days.map((day, index) => {
      const dayHeight = (day.count / maxCount) * maxHeight;
      const barColor = getHeatmapColor(day.count, maxCount);
      
      return (
        <div
          key={day.date}
          data-index={index}
          style={{
            position: 'absolute',
            left: `${index * barWidth}px`,
            width: `${barWidth}px`,
            backgroundColor: barColor,
            height: 0,
            transition: 'height 0.5s ease-out, transform 0.5s ease-out',
            transformStyle: 'preserve-3d',
            willChange: 'transform',
            zIndex: index,
            opacity: 0.8,
          } as React.CSSProperties}
        >
          <div style={{ height: `${day.count * barWidth}px` }} />
          <div style={{ 
            position: 'absolute', 
            bottom: 0, 
            left: 0, 
            width: '100%', 
            textAlign: 'center',
            color: '#fff',
            fontSize: '0.75rem',
            textShadow: '0 1px 2px rgba(0,0,0,0.3)',
            padding: '2px 0',
            pointerEvents: 'none'
          }}>
            {day.count}
          </div>
        </div>
      );
    });

    // Render container
    return (
      <div 
        ref={containerRef}
        className={className}
        style={{ 
          position: 'relative', 
          width: width, 
          height: height,
          perspective: '1000px',
          transformStyle: 'preserve-3d',
          margin: '0 auto'
        }}
      >
        <div className="relative z-10">
          {bars}
        </div>
      </div>
    );
  };

  const getHeatmapColor = (count: number, maxCount: number): string => {
    if (count === 0) return 'transparent';
    
    const ratio = count / maxCount;
    const r = Math.round(255 * (1 - ratio));
    const g = Math.round(255 * ratio);
    const b = Math.round(100 * ratio);
    
    return `rgb(${r}, ${g}, ${b})`;
  };

  return (
    <div 
      ref={containerRef}
      className={className}
      style={{ 
        position: 'relative', 
        width: width, 
        height: height,
        perspective: '1000px',
        margin: '2rem auto',
        transition: 'all 0.3s ease'
      }}
    >
      {isAnimating ? (
        <div className="absolute inset-0 bg-white opacity-70" />
      ) : (
        <div className="relative" style={{ position: 'relative', width: '100%', height: '100%' }}>
          <div className="relative" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            {animateSkyline()}
          </div>
        </div>
      )}
    </div>
  );
}