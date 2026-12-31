import { useState, useEffect, useMemo } from 'react';

type HeatmapDay = {
  date: string;
  count: number;
  label?: string;
};

type HeatmapSkylineProps = {
  days: HeatmapDay[];
  width?: number;
  height?: number;
  className?: string;
};

export default function HeatmapSkyline({ days, width = 800, height = 400, className = '' }: HeatmapSkylineProps) {
  const [isAnimating, setIsAnimating] = useState(true);
  
  const sortedDays = useMemo(() => 
    [...days].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    [days]
  );
  
  const maxCount = useMemo(() => 
    Math.max(...sortedDays.map(day => day.count), 1),
    [sortedDays]
  );
  
  const stats = useMemo(() => {
    const total = sortedDays.reduce((sum, day) => sum + day.count, 0);
    const first = sortedDays[0]?.date ?? null;
    const last = sortedDays[sortedDays.length - 1]?.date ?? null;
    
    const busiest = sortedDays
      .filter(day => day.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    
    let maxStreak = 0;
    let currentStreak = 1;
    
    for (let i = 1; i < sortedDays.length; i++) {
      const prevDate = new Date(sortedDays[i-1].date);
      const currDate = new Date(sortedDays[i].date);
      const timeDiff = currDate.getTime() - prevDate.getTime();
      const oneDay = 24 * 60 * 60 * 1000;
      
      if (timeDiff <= oneDay * 1.5) {
        currentStreak++;
      } else {
        maxStreak = Math.max(maxStreak, currentStreak);
        currentStreak = 1;
      }
    }
    maxStreak = Math.max(maxStreak, currentStreak);
    
    return { total, first, last, busiest, longestStreak: maxStreak };
  }, [sortedDays]);

  useEffect(() => {
    const timer = setTimeout(() => setIsAnimating(false), 100);
    return () => clearTimeout(timer);
  }, []);

  const getHeatmapColor = (count: number): string => {
    if (count === 0) return 'transparent';
    const ratio = count / maxCount;
    const r = Math.round(255 * (1 - ratio));
    const g = Math.round(255 * ratio);
    const b = Math.round(100 * ratio);
    return `rgb(${r}, ${g}, ${b})`;
  };

  const barWidth = width / Math.max(sortedDays.length, 1);
  const maxHeight = height * 0.8;

  return (
    <div 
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
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        {sortedDays.map((day, index) => {
          const dayHeight = (day.count / maxCount) * maxHeight;
          const barColor = getHeatmapColor(day.count);
          const animatedHeight = isAnimating ? 0 : dayHeight;
          
          return (
            <div
              key={day.date}
              data-index={index}
              style={{
                position: 'absolute',
                left: `${index * barWidth}px`,
                width: `${barWidth}px`,
                bottom: 0,
                backgroundColor: barColor,
                height: `${animatedHeight}px`,
                transition: isAnimating ? 'height 0.8s ease-out 0.1s' : 'none',
                transformStyle: 'preserve-3d',
                willChange: 'transform, height',
                zIndex: index,
                opacity: 0.85,
                borderRadius: '2px 2px 0 0',
                boxShadow: day.count > 0 ? `0 0 ${dayHeight * 0.1}px ${barColor}` : 'none',
              } as React.CSSProperties}
              title={`${day.label || day.date}: ${day.count} activities`}
            >
              {day.count > 0 && (
                <div style={{ 
                  position: 'absolute', 
                  bottom: '2px', 
                  left: 0, 
                  width: '100%', 
                  textAlign: 'center',
                  color: '#fff',
                  fontSize: '0.7rem',
                  textShadow: '0 1px 2px rgba(0,0,0,0.5)',
                  pointerEvents: 'none',
                  fontWeight: 600,
                }}>
                  {day.count}
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      <div style={{ 
        position: 'absolute', 
        bottom: '-30px', 
        left: 0, 
        right: 0, 
        display: 'flex', 
        justifyContent: 'space-between',
        fontSize: '0.7rem',
        color: '#888',
        pointerEvents: 'none',
        padding: '0 4px',
      }}>
        {sortedDays.length > 0 && (
          <>
            <span>{sortedDays[0].date}</span>
            <span>{sortedDays[sortedDays.length - 1].date}</span>
          </>
        )}
      </div>
    </div>
  );
}