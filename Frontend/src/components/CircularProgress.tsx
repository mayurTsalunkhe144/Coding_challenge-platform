interface CircularProgressProps {
  solved: number;
  total: number;
  submissions: number;
}

export const CircularProgress = ({ solved, total }: CircularProgressProps) => {
  const percentage = total > 0 ? (solved / total) * 100 : 0;
  const circumference = 2 * Math.PI * 56;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative w-32 h-32 mb-2">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="4" className="text-border" />
        <circle 
          cx="60" 
          cy="60" 
          r="56" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="4" 
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="text-green-400 transition-all duration-500" 
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="text-3xl font-bold text-foreground">{solved}</div>
          <div className="text-xs text-muted-foreground">/{total}</div>
          <div className="text-sm text-green-400 font-medium">Solved</div>
        </div>
      </div>
    </div>
  );
};
