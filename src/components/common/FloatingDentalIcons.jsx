import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Shield, Heart, Award, Smile } from 'lucide-react';

export const FloatingDentalIcons = () => {
  const icons = [
    { Icon: Sparkles, color: '#0d9488', size: 28, top: '15%', left: '8%', delay: 0, duration: 6 },
    { Icon: Shield, color: '#7c3aed', size: 32, top: '25%', right: '10%', delay: 1, duration: 7 },
    { Icon: Heart, color: '#f43f5e', size: 24, top: '65%', left: '5%', delay: 2, duration: 5.5 },
    { Icon: Smile, color: '#06b6d4', size: 30, top: '75%', right: '8%', delay: 0.5, duration: 8 },
    { Icon: Award, color: '#f59e0b', size: 26, top: '45%', right: '4%', delay: 1.5, duration: 6.5 }
  ];

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
      {icons.map((item, index) => {
        const IconComponent = item.Icon;
        return (
          <motion.div
            key={index}
            style={{
              position: 'absolute',
              top: item.top,
              left: item.left,
              right: item.right,
              color: item.color,
              opacity: 0.18
            }}
            animate={{
              y: [0, -18, 0],
              rotate: [0, 15, -15, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{
              duration: item.duration,
              delay: item.delay,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          >
            <IconComponent size={item.size} />
          </motion.div>
        );
      })}
    </div>
  );
};
