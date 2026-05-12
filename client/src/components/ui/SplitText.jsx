import React, { useRef, useEffect, useState } from 'react';
import { motion, useInView, useAnimation } from 'framer-motion';

export const SplitText = ({
  text = '',
  className = '',
  delay = 50, // delay between each word/char in ms
  duration = 0.5,
  ease = [0.16, 1, 0.3, 1],
  splitType = 'words', // 'words' or 'chars'
  from = { opacity: 0, y: 40 },
  to = { opacity: 1, y: 0 },
  textAlign = 'center',
  threshold = 0.1,
  tag = 'p'
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: threshold });
  const controls = useAnimation();

  useEffect(() => {
    if (isInView) {
      controls.start('visible');
    }
  }, [isInView, controls]);

  const Tag = motion[tag] || motion.p;

  const words = text.split(' ').map((word, i) => ({
    text: word,
    key: `word-${i}`
  }));

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: delay / 1000,
        delayChildren: 0.1,
      }
    }
  };

  const childVariants = {
    hidden: { ...from },
    visible: { 
      ...to,
      transition: { duration, ease }
    }
  };

  return (
    <Tag 
      ref={ref}
      variants={containerVariants}
      initial="hidden"
      animate={controls}
      className={className}
      style={{ textAlign, display: 'inline-block', wordWrap: 'break-word', whiteSpace: 'normal', overflow: 'hidden' }}
    >
      {words.map((word, index) => (
        <span key={word.key} style={{ display: 'inline-block', whiteSpace: 'pre' }}>
          {splitType === 'chars' ? (
            word.text.split('').map((char, charIdx) => (
              <motion.span 
                key={`${word.key}-${charIdx}`} 
                variants={childVariants}
                style={{ display: 'inline-block' }}
              >
                {char}
              </motion.span>
            ))
          ) : (
            <motion.span variants={childVariants} style={{ display: 'inline-block' }}>
              {word.text}
            </motion.span>
          )}
          {index < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
};

export default SplitText;
