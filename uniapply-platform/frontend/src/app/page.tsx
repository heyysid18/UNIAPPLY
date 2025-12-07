"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, Shield, Zap, GraduationCap, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const stagger = {
    visible: { transition: { staggerChildren: 0.2 } }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground overflow-x-hidden">
      {/* Abstract Backgrounds */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/20 rounded-full blur-[150px] animate-float decoration-clone" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-violet-500/20 rounded-full blur-[150px] animate-float" style={{ animationDelay: '2s' }} />
      </div>

      {/* Navbar */}
      <nav className="fixed w-full z-50 transition-all duration-300 bg-white/50 dark:bg-black/50 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <GraduationCap className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-bold font-heading tracking-tight">UniApply</span>
          </div>
          <div className="space-x-4">
            <Link href="/login">
              <Button variant="ghost" className="font-medium hover:bg-white/10">Login</Button>
            </Link>
            <Link href="/register">
              <Button className="btn-gradient rounded-full px-8">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-grow relative z-10 pt-20">
        <section className="relative py-24 lg:py-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.div variants={fadeIn} className="inline-block mb-6 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-sm font-semibold tracking-wide uppercase">
                🚀 The Future of Admissions
              </motion.div>
              <motion.h1 variants={fadeIn} className="text-6xl md:text-8xl font-extrabold font-heading tracking-tight mb-8 leading-tight">
                Your Future, <br />
                <span className="text-gradient">Simplified.</span>
              </motion.h1>
              <motion.p variants={fadeIn} className="text-xl md:text-2xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed">
                The unified platform for university applications. Apply to multiple programs, track status, and verify documents with AI-powered speed.
              </motion.p>
              <motion.div variants={fadeIn} className="flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/register">
                  <Button size="lg" className="h-14 px-10 rounded-full text-lg btn-gradient shadow-xl shadow-indigo-500/20 group">
                    Start Application <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="h-14 px-10 rounded-full text-lg border-2 hover:bg-slate-50 dark:hover:bg-white/5">
                    Existing User
                  </Button>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section className="py-24 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="grid md:grid-cols-3 gap-8"
            >
              {[
                { title: "AI-Powered", desc: "Auto-extract details from documents instantly.", icon: Zap, color: "text-amber-500", bg: "bg-amber-500/10" },
                { title: "Secure & Verified", desc: "Bank-grade encryption for your documents.", icon: Shield, color: "text-emerald-500", bg: "bg-emerald-500/10" },
                { title: "Real-time Tracking", desc: "Live updates at every step of the process.", icon: CheckCircle, color: "text-indigo-500", bg: "bg-indigo-500/10" }
              ].map((feature, i) => (
                <div key={i} className="glass-card p-8 rounded-3xl group cursor-pointer hover:-translate-y-2 transition-transform duration-300">
                  <div className={`w-14 h-14 rounded-2xl ${feature.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                    <feature.icon className={`w-7 h-7 ${feature.color}`} />
                  </div>
                  <h3 className="text-2xl font-bold font-heading mb-3">{feature.title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-white/10 py-12 bg-white/50 dark:bg-black/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
            <GraduationCap className="w-6 h-6" />
            <span className="font-bold text-lg">UniApply</span>
          </div>
          <div className="text-slate-500 dark:text-slate-400 text-sm">
            &copy; 2024 UniApply Platform. Crafted for Excellence.
          </div>
        </div>
      </footer>
    </div>
  );
}
