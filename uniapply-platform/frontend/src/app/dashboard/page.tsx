"use client";

import { useEffect, useState } from "react";
import { appAPI } from "@/lib/api";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import Link from "next/link";
import { PlusCircle, FileText, CheckCircle, AlertCircle, Clock, Upload, CreditCard, Undo, MessageSquare, ArrowUpRight } from "lucide-react";

export default function StudentDashboard() {
    const [applications, setApplications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchApps = async () => {
            try {
                const { data } = await appAPI.getMyApps();
                setApplications(data);
            } catch (error) {
                console.error("Failed to fetch applications", error);
            } finally {
                setLoading(false);
            }
        };
        fetchApps();
    }, []);

    // Calculate Stats
    const stats = {
        total: applications.length,
        underReview: applications.filter(a => a.status === 'UNDER_REVIEW').length,
        actionRequired: applications.filter(a => a.status === 'DOCS_PENDING' || a.status === 'ISSUE_RAISED').length,
        approved: applications.filter(a => a.status === 'VERIFIED').length
    };

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { y: 20, opacity: 0 },
        show: { y: 0, opacity: 1 }
    };

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-8"
        >
            {/* Welcome Section */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold font-heading text-slate-100 tracking-tight">
                        Welcome back! 👋
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Here's what's happening with your applications today.
                    </p>
                </div>
                <Link href="/dashboard/apply">
                    <Button className="btn-gradient rounded-xl px-6 h-11 font-semibold">
                        <PlusCircle className="mr-2 h-5 w-5" /> Start New Application
                    </Button>
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: "Total Applications", value: stats.total, icon: FileText, color: "text-blue-600", bg: "bg-blue-600/10" },
                    { label: "Under Review", value: stats.underReview, icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
                    { label: "Action Required", value: stats.actionRequired, icon: AlertCircle, color: "text-rose-500", bg: "bg-rose-500/10" },
                    { label: "Approved", value: stats.approved, icon: CheckCircle, color: "text-emerald-500", bg: "bg-emerald-500/10" }
                ].map((stat, i) => (
                    <motion.div variants={item} key={i}>
                        <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
                            <div className="flex justify-between items-start mb-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg}`}>
                                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                                </div>
                                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${stat.bg} ${stat.color}`}>
                                    +2 this week
                                </span>
                            </div>
                            <h3 className="text-3xl font-bold text-slate-100 mb-1 group-hover:scale-105 transition-transform origin-left">
                                {stat.value}
                            </h3>
                            <p className="text-sm text-slate-400 font-medium">
                                {stat.label}
                            </p>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Applications List */}
                <motion.div variants={item} className="lg:col-span-2 space-y-6">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-bold text-slate-100">Recent Applications</h2>
                        <Link href="/dashboard/applications" className="text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors">
                            View All <ArrowUpRight className="inline w-4 h-4" />
                        </Link>
                    </div>

                    <div className="space-y-4">
                        {loading ? (
                            <div className="p-12 text-center text-slate-500">Loading applications...</div>
                        ) : applications.length === 0 ? (
                            <div className="glass-card rounded-2xl p-12 text-center">
                                <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-slate-200">No applications yet</h3>
                                <p className="text-slate-500 mt-1 mb-6">Start your journey by finding a program.</p>
                                <Button variant="outline" onClick={() => router.push('/dashboard/apply')}>Find Programs</Button>
                            </div>
                        ) : (
                            applications.slice(0, 5).map((app, index) => (
                                <motion.div
                                    key={app.id}
                                    variants={item}
                                    className="glass-card rounded-xl p-4 flex items-center justify-between cursor-pointer group hover:border-indigo-500/30 transition-all"
                                    onClick={() => router.push(`/dashboard/application/${app.id}`)}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-lg font-bold text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                                            {app.universityName?.[0] || "U"}
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-slate-100 group-hover:text-indigo-400 transition-colors">
                                                {app.universityName || app.program}
                                            </h4>
                                            <p className="text-sm text-slate-400">{app.program}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className={`px-3 py-1 rounded-full text-xs font-medium border
                                            ${app.status === 'VERIFIED' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                                app.status === 'ISSUE_RAISED' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                                    'bg-amber-50 text-amber-600 border-amber-100'
                                            }`}>
                                            {app.status}
                                        </div>
                                        <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </motion.div>

                {/* Quick Actions & Widgets */}
                <motion.div variants={item} className="space-y-6">
                    <div className="glass-card rounded-2xl p-6">
                        <h2 className="text-lg font-bold text-slate-100 mb-6">Quick Actions</h2>
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { label: "Upload Doc", icon: Upload, href: "/dashboard/documents", color: "text-blue-600", bg: "hover:bg-blue-50" },
                                { label: "Payments", icon: CreditCard, href: "/dashboard/payments", color: "text-violet-600", bg: "hover:bg-violet-50" },
                                { label: "Refunds", icon: Undo, href: "/dashboard/support", color: "text-rose-600", bg: "hover:bg-rose-50" },
                                { label: "Support", icon: MessageSquare, href: "/dashboard/support", color: "text-indigo-600", bg: "hover:bg-indigo-50" },
                            ].map((action, i) => (
                                <Link key={i} href={action.href}>
                                    <div className={`p-4 rounded-xl border border-slate-100 dark:border-white/5 flex flex-col items-center justify-center gap-3 transition-all cursor-pointer ${action.bg} hover:border-transparent hover:shadow-md group`}>
                                        <action.icon className={`w-6 h-6 ${action.color} group-hover:scale-110 transition-transform`} />
                                        <span className="text-xs font-semibold text-slate-300">{action.label}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Action Required Widget */}
                    {stats.actionRequired > 0 && (
                        <div className="p-6 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 text-white shadow-lg shadow-rose-500/20">
                            <div className="flex items-center gap-2 mb-4">
                                <AlertCircle className="w-5 h-5 text-white" />
                                <h3 className="font-bold">Action Required</h3>
                            </div>
                            <div className="space-y-3">
                                {applications.filter(a => a.status === 'DOCS_PENDING' || a.status === 'ISSUE_RAISED').slice(0, 2).map(app => (
                                    <div key={app.id} className="bg-white/10 backdrop-blur-sm p-3 rounded-lg border border-white/20">
                                        <p className="text-sm font-semibold truncate">{app.program}</p>
                                        <p className="text-xs text-white/80 mt-1">Please check your documents.</p>
                                        <Link href={`/dashboard/application/${app.id}`} className="inline-block mt-2 text-xs font-bold hover:underline">
                                            Resolve Now →
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>
        </motion.div>
    );
}
