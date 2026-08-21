import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface SpinnerProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'primary' | 'white' | 'gradient' | 'pulse';
  className?: string;
}

const sizeMap = {
  xs: 'w-4 h-4',
  sm: 'w-6 h-6',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
  xl: 'w-16 h-16',
};

export function Spinner({ size = 'md', variant = 'primary', className }: SpinnerProps) {
  const colorClass = {
    primary: 'text-primary-600',
    white: 'text-white',
    gradient: 'text-primary-600',
    pulse: 'text-primary-600',
  }[variant];

  // pulse variant uses animated dots
  if (variant === 'pulse') {
    return (
      <div className={cn('flex items-center justify-center gap-1', className)}>
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className={cn('rounded-full bg-primary-600', size === 'xs' ? 'w-1 h-1' : size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2')}
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: i * 0.2,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
    );
  }

  // Regular ring spinner using Tailwind's animate-spin for reliability
  const ringSize = sizeMap[size];
  const borderWidth = size === 'xl' ? 'border-4' : 'border-2';

  return (
    <div className={cn(ringSize, 'rounded-full', borderWidth, 'border-gray-200', 'relative', className)} style={{ display: 'inline-block' }}>
      <div className={cn('absolute inset-0 rounded-full', colorClass, 'border-t-current', 'animate-spin')} style={{ borderStyle: 'solid', borderWidth: '4px', borderColor: 'transparent' }} />
    </div>
  );
}

// Full-screen loading overlay
interface LoadingOverlayProps {
  message?: string;
  subMessage?: string;
}

export function LoadingOverlay({ message = 'Loading...', subMessage }: LoadingOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm"
    >
      <div className="relative">
        {/* Outer ring */}
        <motion.div
          className="w-20 h-20 rounded-full border-4 border-primary-100"
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        >
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary-600" />
        </motion.div>

        {/* Inner ring */}
        <motion.div
          className="absolute inset-2 rounded-full border-4 border-campus-100"
          animate={{ rotate: -360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-b-campus-500" />
        </motion.div>

        {/* Center logo */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-primary-600 font-bold text-lg">UP</span>
        </div>
      </div>

      <motion.p
        className="mt-6 text-lg font-semibold text-gray-800"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {message}
      </motion.p>

      {subMessage && (
        <motion.p
          className="mt-1 text-sm text-gray-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {subMessage}
        </motion.p>
      )}

      {/* Progress dots */}
      <div className="flex gap-1.5 mt-4">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full bg-primary-600"
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.3, 1, 0.3],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: i * 0.3,
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}

// Button loading state
interface ButtonSpinnerProps {
  text?: string;
  variant?: 'white' | 'primary' | 'gradient';
}

export function ButtonSpinner({ text = 'Loading...', variant = 'white' }: ButtonSpinnerProps) {
  return (
    <span className="flex items-center gap-2">
      <Spinner size="xs" variant={variant} />
      {text}
    </span>
  );
}

// Content skeleton loader
interface ContentLoaderProps {
  type?: 'feed' | 'card' | 'list' | 'profile';
  count?: number;
}

export function ContentLoader({ type = 'feed', count = 3 }: ContentLoaderProps) {
  if (type === 'feed') {
    return (
      <div className="space-y-4">
        {Array.from({ length: count }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-2xl p-4 space-y-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-200 animate-pulse" />
              <div className="space-y-2 flex-1">
                <div className="w-32 h-4 bg-gray-200 rounded animate-pulse" />
                <div className="w-20 h-3 bg-gray-200 rounded animate-pulse" />
              </div>
            </div>
            <div className="w-full h-20 bg-gray-200 rounded-xl animate-pulse" />
            <div className="flex gap-4">
              <div className="w-16 h-4 bg-gray-200 rounded animate-pulse" />
              <div className="w-16 h-4 bg-gray-200 rounded animate-pulse" />
              <div className="w-16 h-4 bg-gray-200 rounded animate-pulse" />
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  if (type === 'card') {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: count }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-2xl p-3 space-y-2"
          >
            <div className="w-full h-40 bg-gray-200 rounded-xl animate-pulse" />
            <div className="w-3/4 h-4 bg-gray-200 rounded animate-pulse" />
            <div className="w-1/2 h-4 bg-gray-200 rounded animate-pulse" />
          </motion.div>
        ))}
      </div>
    );
  }

  if (type === 'profile') {
    return (
      <div className="bg-white rounded-2xl p-6 space-y-4">
        <div className="flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-gray-200 animate-pulse mb-4" />
          <div className="w-48 h-6 bg-gray-200 rounded animate-pulse mb-2" />
          <div className="w-32 h-4 bg-gray-200 rounded animate-pulse" />
        </div>
        <div className="flex justify-center gap-6">
          <div className="w-20 h-12 bg-gray-200 rounded animate-pulse" />
          <div className="w-20 h-12 bg-gray-200 rounded animate-pulse" />
          <div className="w-20 h-12 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-xl">
          <div className="w-12 h-12 rounded-full bg-gray-200 animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="w-3/4 h-4 bg-gray-200 rounded animate-pulse" />
            <div className="w-1/2 h-3 bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function BouncingDots({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="w-2.5 h-2.5 rounded-full bg-primary-600 animate-bounce"
          style={{ animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </div>
  );
}
