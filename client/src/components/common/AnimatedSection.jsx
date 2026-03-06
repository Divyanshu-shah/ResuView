import { motion } from 'framer-motion';

// GPU-friendly animations only — no filter/blur transitions (causes repaints & jank)
const variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.7,
            ease: [0.25, 0.46, 0.45, 0.94] // easeOutQuad — smooth deceleration
        }
    }
};

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.08,
            delayChildren: 0.1
        }
    }
};

export default function AnimatedSection({ children, className = "", delay = 0, stagger = false }) {
    if (stagger) {
        return (
            <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-80px" }}
                variants={staggerContainer}
                className={className}
            >
                {children}
            </motion.div>
        );
    }

    return (
        <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={variants}
            transition={{ delay }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export function AnimatedItem({ children, className = "" }) {
    return (
        <motion.div
            variants={variants}
            className={className}
        >
            {children}
        </motion.div>
    );
}
