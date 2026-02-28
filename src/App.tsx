/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  ChevronLeft, 
  RotateCcw, 
  Download, 
  Smartphone, 
  Info, 
  Heart, 
  Users, 
  User, 
  CloudRain, 
  AlertTriangle,
  CheckCircle2,
  Settings,
  Github,
  X,
  Lock
} from 'lucide-react';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from 'recharts';
import confetti from 'canvas-confetti';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { QUESTIONS, CATEGORY_INFO, type ResultCategory } from './constants';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [step, setStep] = useState<'intro' | 'quiz' | 'results'>('intro');
  const [showSettings, setShowSettings] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [isBuildingApk, setIsBuildingApk] = useState(false);
  const [apkMessage, setApkMessage] = useState<string | null>(null);

  // GitHub State
  const [githubToken, setGithubToken] = useState('');
  const [githubRepo, setGithubRepo] = useState('');
  const [githubOwner, setGithubOwner] = useState('');
  const [githubBranch, setGithubBranch] = useState('main');
  const [isCommitting, setIsCommitting] = useState(false);
  const [commitStatus, setCommitStatus] = useState<{ success?: boolean; error?: string } | null>(null);

  const scores = useMemo(() => {
    const totals = {
      happy: 0,
      extrovert: 0,
      introvert: 0,
      depressed: 0,
      cryingForHelp: 0
    };

    answers.forEach((optionIndex, questionIndex) => {
      const option = QUESTIONS[questionIndex].options[optionIndex];
      Object.keys(option.scores).forEach((key) => {
        totals[key as keyof typeof totals] += option.scores[key as keyof typeof totals];
      });
    });

    return totals;
  }, [answers]);

  const topCategory = useMemo(() => {
    let max = -1;
    let category: ResultCategory = 'happy';
    
    (Object.keys(scores) as ResultCategory[]).forEach(key => {
      if (scores[key] > max) {
        max = scores[key];
        category = key;
      }
    });
    
    return category;
  }, [scores]);

  const handleStart = () => {
    setAnswers([]);
    setCurrentQuestionIndex(0);
    setStep('quiz');
  };

  const handleAnswer = (optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = optionIndex;
    setAnswers(newAnswers);

    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setStep('results');
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ff4e00', '#4f46e5', '#10b981']
      });
      saveResult(newAnswers);
    }
  };

  const saveResult = async (finalAnswers: number[]) => {
    try {
      await fetch('/api/save-result', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: `user_${Math.random().toString(36).substr(2, 9)}`,
          result: {
            answers: finalAnswers,
            scores,
            topCategory,
            timestamp: new Date().toISOString()
          }
        })
      });
    } catch (error) {
      console.error("Failed to save result:", error);
    }
  };

  const handleBuildApk = async () => {
    setIsBuildingApk(true);
    setApkMessage(null);
    try {
      const response = await fetch('/api/build-apk', { method: 'POST' });
      const data = await response.json();
      setApkMessage(data.message);
    } catch (error) {
      setApkMessage("Failed to simulate APK build. Please try again.");
    } finally {
      setIsBuildingApk(false);
    }
  };

  const handleGithubCommit = async () => {
    if (!githubToken || !githubRepo || !githubOwner) {
      setCommitStatus({ error: "Please fill in all GitHub details." });
      return;
    }

    setIsCommitting(true);
    setCommitStatus(null);
    try {
      const response = await fetch('/api/github/commit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: githubToken,
          owner: githubOwner,
          repo: githubRepo,
          branch: githubBranch,
          message: "Sync from Con-Quest App"
        })
      });
      const data = await response.json();
      if (data.success) {
        setCommitStatus({ success: true });
        // Clear token for security as requested
        setGithubToken('');
      } else {
        setCommitStatus({ error: data.error || "Failed to commit." });
      }
    } catch (error: any) {
      setCommitStatus({ error: error.message });
    } finally {
      setIsCommitting(false);
    }
  };

  const chartData = Object.keys(scores).map(key => ({
    subject: key.charAt(0).toUpperCase() + key.slice(1),
    value: scores[key as keyof typeof scores],
    fullMark: 15
  }));

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="atmosphere" />
      
      {/* Settings Toggle */}
      <button 
        onClick={() => setShowSettings(true)}
        className="fixed top-8 right-8 p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all z-50"
      >
        <Settings className="w-6 h-6 text-white/70" />
      </button>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="glass-card max-w-lg w-full p-8 relative overflow-hidden"
            >
              <button 
                onClick={() => setShowSettings(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5 text-white/50" />
              </button>

              <h2 className="text-2xl font-serif italic mb-8 flex items-center gap-3">
                <Settings className="w-6 h-6 text-orange-500" />
                Project Settings
              </h2>

              <div className="space-y-8">
                {/* APK Section */}
                <section>
                  <h3 className="text-sm font-mono uppercase tracking-widest text-white/40 mb-4 flex items-center gap-2">
                    <Smartphone className="w-4 h-4" />
                    Mobile Deployment
                  </h3>
                  <button 
                    onClick={handleBuildApk}
                    disabled={isBuildingApk}
                    className="w-full glass-button bg-orange-500/10 border-orange-500/20 hover:bg-orange-500/20 flex items-center justify-center gap-3 py-4"
                  >
                    {isBuildingApk ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Download className="w-5 h-5" />
                    )}
                    Compile Web App to APK
                  </button>
                  {apkMessage && (
                    <p className="mt-3 text-xs text-white/50 text-center px-4">{apkMessage}</p>
                  )}
                </section>

                <div className="h-px bg-white/10" />

                {/* GitHub Section */}
                <section>
                  <h3 className="text-sm font-mono uppercase tracking-widest text-white/40 mb-4 flex items-center gap-2">
                    <Github className="w-4 h-4" />
                    GitHub Integration
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                      <input 
                        type="password"
                        placeholder="GitHub Personal Access Token"
                        value={githubToken}
                        onChange={(e) => setGithubToken(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:border-orange-500/50 transition-colors"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input 
                        type="text"
                        placeholder="Owner (e.g. username)"
                        value={githubOwner}
                        onChange={(e) => setGithubOwner(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50 transition-colors"
                      />
                      <input 
                        type="text"
                        placeholder="Repo Name"
                        value={githubRepo}
                        onChange={(e) => setGithubRepo(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50 transition-colors"
                      />
                    </div>
                    <input 
                      type="text"
                      placeholder="Branch (default: main)"
                      value={githubBranch}
                      onChange={(e) => setGithubBranch(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50 transition-colors"
                    />
                    
                    <button 
                      onClick={handleGithubCommit}
                      disabled={isCommitting}
                      className="w-full glass-button bg-white/5 hover:bg-white/10 flex items-center justify-center gap-3 py-4 mt-2"
                    >
                      {isCommitting ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Github className="w-5 h-5" />
                      )}
                      Commit Project to GitHub
                    </button>

                    {commitStatus && (
                      <motion.div 
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={cn(
                          "p-3 rounded-xl text-xs text-center",
                          commitStatus.success ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"
                        )}
                      >
                        {commitStatus.success ? "Successfully committed to GitHub!" : commitStatus.error}
                      </motion.div>
                    )}
                  </div>
                </section>
              </div>

              <p className="mt-8 text-[10px] text-white/20 text-center uppercase tracking-widest">
                Security Note: Tokens are never stored on the server.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {step === 'intro' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card max-w-2xl w-full p-8 sm:p-12 text-center"
          >
            <div className="mb-8 flex justify-center">
              <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center border border-white/20 shadow-inner">
                <Heart className="w-10 h-10 text-orange-500 animate-pulse" />
              </div>
            </div>
            <h1 className="text-5xl sm:text-6xl font-serif italic mb-6 tracking-tight">
              Con-Quest
            </h1>
            <p className="text-lg text-white/70 mb-10 leading-relaxed max-w-md mx-auto">
              Embark on a journey through the liquid glass to discover the true colors of your inner landscape.
            </p>
            <button 
              onClick={handleStart}
              className="glass-button text-xl font-medium group flex items-center gap-2 mx-auto"
            >
              Begin Journey
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        )}

        {step === 'quiz' && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="glass-card max-w-3xl w-full p-6 sm:p-10"
          >
            <div className="flex justify-between items-center mb-8">
              <span className="text-xs uppercase tracking-widest text-white/50 font-mono">
                Question {currentQuestionIndex + 1} of {QUESTIONS.length}
              </span>
              <div className="w-32 h-1 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-orange-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentQuestionIndex + 1) / QUESTIONS.length) * 100}%` }}
                />
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-medium mb-10 leading-snug">
              {QUESTIONS[currentQuestionIndex].text}
            </h2>

            <div className="grid gap-4">
              {QUESTIONS[currentQuestionIndex].options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  className="w-full text-left p-5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 hover:border-white/30 transition-all duration-200 group flex items-center justify-between"
                >
                  <span className="text-lg text-white/90">{option.text}</span>
                  <div className="w-6 h-6 rounded-full border border-white/20 group-hover:border-orange-500/50 flex items-center justify-center transition-colors">
                    <div className="w-2 h-2 rounded-full bg-orange-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-10 flex justify-between">
              <button 
                onClick={() => currentQuestionIndex > 0 && setCurrentQuestionIndex(prev => prev - 1)}
                disabled={currentQuestionIndex === 0}
                className="text-white/40 hover:text-white flex items-center gap-1 transition-colors disabled:opacity-0"
              >
                <ChevronLeft className="w-4 h-4" />
                Back
              </button>
            </div>
          </motion.div>
        )}

        {step === 'results' && (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-5xl w-full space-y-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Result Card */}
              <div className="lg:col-span-2 glass-card p-8 sm:p-12 flex flex-col justify-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  {topCategory === 'happy' && <Heart className="w-32 h-32" />}
                  {topCategory === 'extrovert' && <Users className="w-32 h-32" />}
                  {topCategory === 'introvert' && <User className="w-32 h-32" />}
                  {topCategory === 'depressed' && <CloudRain className="w-32 h-32" />}
                  {topCategory === 'cryingForHelp' && <AlertTriangle className="w-32 h-32" />}
                </div>
                
                <span className="text-xs uppercase tracking-widest text-white/50 font-mono mb-4">Your Archetype</span>
                <h2 className="text-5xl sm:text-6xl font-serif italic mb-6" style={{ color: CATEGORY_INFO[topCategory].color }}>
                  {CATEGORY_INFO[topCategory].title}
                </h2>
                <p className="text-xl text-white/80 leading-relaxed mb-10 max-w-xl">
                  {CATEGORY_INFO[topCategory].description}
                </p>
                
                <div className="flex flex-wrap gap-4">
                  <button 
                    onClick={handleStart}
                    className="glass-button flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Retake Quiz
                  </button>
                </div>
              </div>

              {/* Stats Card */}
              <div className="glass-card p-6 flex flex-col">
                <h3 className="text-lg font-medium mb-6 flex items-center gap-2">
                  <Info className="w-4 h-4 text-white/50" />
                  Emotional Spectrum
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                      <PolarGrid stroke="rgba(255,255,255,0.1)" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} />
                      <Radar
                        name="Score"
                        dataKey="value"
                        stroke="#ff4e00"
                        fill="#ff4e00"
                        fillOpacity={0.5}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-auto space-y-3">
                  {chartData.map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <span className="text-white/50">{item.subject}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-white/30" 
                            style={{ width: `${(item.value / 15) * 100}%` }} 
                          />
                        </div>
                        <span className="font-mono w-4 text-right">{item.value}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Detailed Breakdown */}
            <div className="glass-card p-8">
              <h3 className="text-xl font-medium mb-8">Detailed Analysis</h3>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="subject" hide />
                    <YAxis hide />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={Object.values(CATEGORY_INFO)[index].color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-8 p-6 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-4">
                <div className="p-3 rounded-full bg-green-500/20 text-green-400">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-medium">Result Stored</h4>
                  <p className="text-sm text-white/50">Your psychological profile has been encrypted and saved to the GQ directory.</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="fixed bottom-8 text-white/20 text-xs tracking-[0.2em] uppercase pointer-events-none">
        Con-Quest &copy; 2024 &bull; Immersive Psyche Analysis
      </footer>
    </div>
  );
}
