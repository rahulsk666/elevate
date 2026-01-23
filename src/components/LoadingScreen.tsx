import { useEffect, useState } from "react";
import { Play, BookOpen, Award } from "lucide-react";

const LoadingScreen = () => {
  const [progress, setProgress] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);

  const tips = [
    "Learn from industry experts worldwide",
    "Over 200,000+ courses to choose from",
    "Learn at your own pace, anytime",
    "Get certified and boost your career",
    "Join millions of learners today",
  ];

  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + Math.random() * 12;
      });
    }, 200);

    const tipInterval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % tips.length);
    }, 3000);

    return () => {
      clearInterval(progressInterval);
      clearInterval(tipInterval);
    };
  }, []);

  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-[image:var(--gradient-hero)]">
      {/* Floating Background Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div 
          className="absolute rounded-full opacity-10 bg-[image:var(--gradient-primary)] animate-float w-64 h-64 -top-20 -left-20"
          style={{ animationDelay: "0s" }}
        />
        <div 
          className="absolute rounded-full opacity-10 bg-[image:var(--gradient-primary)] animate-float w-48 h-48 top-1/3 -right-10"
          style={{ animationDelay: "5s" }}
        />
        <div 
          className="absolute rounded-full opacity-10 bg-[image:var(--gradient-primary)] animate-float w-32 h-32 bottom-20 left-1/4"
          style={{ animationDelay: "10s" }}
        />
      </div>

      <div className="relative flex flex-col items-center gap-6">
        {/* Logo */}
        <div className="relative w-24 h-24 md:w-32 md:h-32 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-[3px] border-[hsl(var(--elevate-purple)/0.3)] animate-ring-pulse" />
          <div className="absolute inset-2 rounded-full border-[2px] border-[hsl(var(--elevate-violet)/0.4)] animate-ring-pulse delay-300" />
          <div className="relative z-10 w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center bg-[image:var(--gradient-primary)] shadow-[var(--shadow-primary)]">
            <Play className="fill-current w-8 h-8 md:w-10 md:h-10 text-white" />
          </div>
        </div>

        {/* Brand Text */}
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">Elevate</h1>
          <p className="mt-2 text-sm md:text-base tracking-widest uppercase text-[hsl(var(--elevate-purple-light))]">Learn Without Limits</p>
        </div>

        {/* Progress Bar */}
        <div className="w-64 md:w-80 h-1.5 rounded-full overflow-hidden bg-white/10">
          <div 
            className="h-full rounded-full transition-all duration-300 ease-out bg-[image:var(--gradient-primary)]"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>

        {/* Loading Tip */}
        <p className="text-sm md:text-base text-center max-w-xs px-4 text-white/70 animate-fade-tip">{tips[tipIndex]}</p>

        {/* Stats Preview */}
        <div className="flex gap-8 mt-4">
          <div className="flex flex-col items-center gap-1">
            <div className="text-2xl font-bold text-white flex items-center gap-1">
              <BookOpen className="w-5 h-5" />
              200K+
            </div>
            <span className="text-xs uppercase tracking-wider text-white/50">Courses</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <div className="text-2xl font-bold text-white flex items-center gap-1">
              <Award className="w-5 h-5" />
              50M+
            </div>
            <span className="text-xs uppercase tracking-wider text-white/50">Learners</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
