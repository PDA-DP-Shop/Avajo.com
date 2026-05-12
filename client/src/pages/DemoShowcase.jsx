import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import FreeDemo from './demos/FreeDemo';
import SilverDemo from './demos/SilverDemo';
import GoldDemo from './demos/GoldDemo';
import RealEstateDemo from './demos/RealEstateDemo';

const DemoShowcase = () => {
  const { tier } = useParams();
  const activeTier = tier?.toLowerCase() || 'free';

  const renderDemo = () => {
    switch (activeTier) {
      case 'real estate':
      case 'real-estate':
        return <RealEstateDemo />;
      case 'gold':
        return <GoldDemo />;
      case 'silver':
        return <SilverDemo />;
      case 'free':
        return <FreeDemo />;
      default:
        return <FreeDemo />;
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeTier}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      >
        {renderDemo()}
      </motion.div>
    </AnimatePresence>
  );
};

export default DemoShowcase;
