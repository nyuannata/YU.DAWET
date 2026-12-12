import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ArrowRight } from 'lucide-react';

export interface PromoItem {
    id: number;
    title: string;
    subtitle: string;
    tag: string;
    image: string;
    bg_gradient: string;
}

interface PromoCarouselProps {
    promos: PromoItem[];
}

export const PromoCarousel: React.FC<PromoCarouselProps> = ({ promos }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        if (promos.length <= 1) return;
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % promos.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [promos.length]);

    if (!promos || promos.length === 0) return null;

    const current = promos[currentIndex];

    return (
        <div className="mx-4 mt-3">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-dawet-forest via-emerald-800 to-dawet-forest-dark p-4 text-white shadow-md">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={current.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.35, ease: 'easeInOut' }}
                        className="flex items-center justify-between"
                    >
                        {/* Left text */}
                        <div className="space-y-1 pr-3 flex-1 min-w-0">
                            <div className="inline-flex items-center space-x-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold text-dawet-mint backdrop-blur-sm">
                                <Sparkles className="h-2.5 w-2.5" />
                                <span>{current.tag}</span>
                            </div>
                            <h3 className="text-sm font-extrabold leading-snug line-clamp-2">
                                {current.title}
                            </h3>
                            <p className="text-[11px] text-white/80 line-clamp-1">
                                {current.subtitle}
                            </p>
                        </div>

                        {/* Right cup image */}
                        <div className="relative h-20 w-20 flex-shrink-0">
                            <motion.img
                                animate={{ y: [0, -4, 0] }}
                                transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                                src={current.image}
                                alt={current.title}
                                className="h-full w-full object-contain drop-shadow-lg"
                            />
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* Dot Indicators */}
                <div className="mt-2.5 flex items-center justify-center space-x-1.5">
                    {promos.map((_, idx) => (
                        <button
                            key={idx}
                            onClick={() => setCurrentIndex(idx)}
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                                currentIndex === idx ? 'w-5 bg-white' : 'w-1.5 bg-white/40'
                            }`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};
