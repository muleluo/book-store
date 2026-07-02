import React, { useEffect, useState } from 'react';
import './TransitionScreen.css';

interface TransitionScreenProps {
  onComplete: () => void;
}

const TransitionScreen: React.FC<TransitionScreenProps> = ({ onComplete }) => {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // 停留1.5秒后开始淡出
    const timer = setTimeout(() => {
      setFadeOut(true);
      // 淡出动画0.6秒后触发完成回调
      setTimeout(onComplete, 600);
    }, 1500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className={`transition-screen ${fadeOut ? 'fade-out' : 'fade-in'}`}>
      <div className="transition-content">
        <div className="logo">📚</div>
        <div className="welcome-text">欢迎回来</div>
      </div>
    </div>
  );
};

export default TransitionScreen;
