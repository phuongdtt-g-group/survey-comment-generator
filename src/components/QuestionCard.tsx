"use client";

import { useState, useEffect, useRef } from "react";
import { Copy, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { claimAnswer } from "@/lib/actions/claimAnswer";

interface QuestionCardProps {
  questionType: "q3" | "q4";
  title: string;
  questionNumber: string;
  initialRemaining: number;
}

export function QuestionCard({
  questionType,
  title,
  questionNumber,
  initialRemaining,
}: QuestionCardProps) {
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [remaining, setRemaining] = useState(initialRemaining);
  const [cooldown, setCooldown] = useState(0);

  const fetchedRef = useRef(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const result = await claimAnswer(questionType);
      if (result.error) {
        toast.error(result.error);
      } else if (result.empty) {
        toast.info("No more answers available in the pool.");
      } else if (result.data) {
        setAnswer(result.data.content);
        setRemaining((prev) => Math.max(0, prev - 1));
        setCooldown(50);
      }
    } catch {
      toast.error("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  // Auto-generate on mount
  useEffect(() => {
    if (!fetchedRef.current && remaining > 0 && !answer) {
      fetchedRef.current = true;
      handleGenerate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cooldown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [cooldown]);

  const handleCopy = () => {
    if (!answer) {
      toast.error("Nothing to copy yet!");
      return;
    }
    navigator.clipboard.writeText(answer);
    toast.success("Copied!");
  };

  const formatCooldown = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="bg-card border-2 border-foreground/70 md:border-2 border-foreground/60 rounded-3xl p-6 md:p-10 transition-all duration-200">
      {/* Top row */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground/80">
          {questionNumber}
        </p>
        <Badge
          variant="outline"
          className="px-3 py-1.5 text-xs font-semibold rounded-full border-foreground/30 text-foreground bg-background"
        >
          <Sparkles className="w-3.5 h-3.5 mr-1.5 text-primary" />
          Remaining: {remaining.toLocaleString()}
        </Badge>
      </div>

      <h2 className="text-xl md:text-2xl font-bold text-foreground mb-6">
        {title}
      </h2>

      {/* Comment container */}
      <div
        className={`bg-background border-2 border-foreground/40 rounded-2xl p-6 md:p-8 text-foreground text-base leading-relaxed mb-6 transition-all duration-300 min-h-[120px] flex items-center shadow-sm ${
          loading && !answer ? "opacity-50" : "opacity-100"
        }`}
      >
        {answer || "Generating unique answer..."}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-4">
        <Button
          onClick={handleCopy}
          disabled={!answer}
          className="h-12 rounded-xl px-8 text-base font-bold border-2 border-foreground/80 shadow-none hover:shadow-none bg-primary text-primary-foreground hover:bg-primary/90 hover:-translate-y-0.5 transition-transform"
        >
          <Copy className="w-5 h-5 mr-2" />
          Copy
        </Button>
        <Button
          onClick={handleGenerate}
          disabled={loading || cooldown > 0}
          variant="outline"
          className="h-12 rounded-xl px-6 text-base font-bold border-2 border-foreground/40 shadow-none hover:shadow-none bg-transparent hover:bg-foreground/5 text-muted-foreground transition-transform active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
        >
          <RefreshCw
            className={`w-5 h-5 mr-2 ${loading ? "animate-spin" : ""}`}
          />
          {loading
            ? "Generating..."
            : cooldown > 0
              ? `Generate new answer in ${formatCooldown(cooldown)}`
              : "Generate new answer"}
        </Button>
      </div>
    </div>
  );
}
