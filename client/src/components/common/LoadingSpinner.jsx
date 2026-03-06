export default function LoadingSpinner({ size = 'lg', text = '' }) {
    const sizeClasses = {
        sm: 'w-5 h-5',
        md: 'w-8 h-8',
        lg: 'w-12 h-12',
        xl: 'w-16 h-16',
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
            <div className="relative">
                <div className={`${sizeClasses[size]} border-4 border-dark-700 border-t-primary-500 rounded-full animate-spin`} />
                <div className={`absolute inset-0 ${sizeClasses[size]} border-4 border-transparent border-b-accent-500 rounded-full animate-spin`} style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
            </div>
            {text && <p className="text-dark-400 text-sm animate-pulse">{text}</p>}
        </div>
    );
}
