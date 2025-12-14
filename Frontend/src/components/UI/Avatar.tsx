import { User } from 'lucide-react';
import { cn } from '@/utils/helpers';

interface AvatarProps {
  src?: string | null;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
  xl: 'h-16 w-16'
};

export const Avatar: React.FC<AvatarProps> = ({ 
  src, 
  alt = 'User avatar', 
  size = 'md', 
  className 
}) => {
  return (
    <div className={cn(
      'relative rounded-full overflow-hidden bg-muted flex items-center justify-center',
      sizeClasses[size],
      className
    )}>
      {src ? (
        <img 
          src={src} 
          alt={alt} 
          className="h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            e.currentTarget.nextElementSibling?.classList.remove('hidden');
          }}
        />
      ) : null}
      <User 
        className={cn(
          'text-muted-foreground',
          src ? 'hidden' : 'block',
          size === 'sm' ? 'h-4 w-4' : 
          size === 'md' ? 'h-5 w-5' : 
          size === 'lg' ? 'h-6 w-6' : 'h-8 w-8'
        )} 
      />
    </div>
  );
};