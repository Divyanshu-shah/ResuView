import { Link } from 'react-router-dom';
import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { Home, ArrowLeft, Sparkles } from 'lucide-react';
import WarpBackground from '../components/common/WarpBackground';

export default function NotFoundPage() {
    return (
        <div className="min-h-screen bg-dark-950 flex">
            <WarpBackground />

            <div className="relative z-10 flex-1 flex items-center justify-center p-4">
                <div className="text-center max-w-lg">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                    >
                        <div className="relative inline-block mb-8">
                            <span className="text-[10rem] font-black leading-none bg-gradient-to-b from-dark-600 to-dark-800 bg-clip-text text-transparent select-none">
                                404
                            </span>
                            <motion.div
                                animate={{ y: [0, -8, 0], rotate: [0, 5, -5, 0] }}
                                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                                className="absolute top-8 right-0"
                            >
                                <Sparkles className="w-10 h-10 text-primary-400" />
                            </motion.div>
                        </div>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                        className="text-3xl font-bold text-dark-100 mb-3"
                    >
                        Page Not Found
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.5 }}
                        className="text-dark-400 mb-8 text-lg"
                    >
                        The page you're looking for doesn't exist or has been moved.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.5 }}
                        className="flex items-center justify-center gap-4"
                    >
                        <Link to="/">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="btn-primary px-6 py-3"
                            >
                                <Home className="w-5 h-5" /> Go Home
                            </motion.button>
                        </Link>
                        <button
                            onClick={() => window.history.back()}
                            className="btn-ghost px-6 py-3 text-dark-300"
                        >
                            <ArrowLeft className="w-5 h-5" /> Go Back
                        </button>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
