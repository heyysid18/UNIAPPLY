"use client";

import { useEffect, useState } from "react";
import { appAPI, ticketAPI } from "@/lib/api";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, CheckCircle, AlertTriangle, Users, DollarSign, MessageSquare, FileText, ArrowUpRight, LogOut } from "lucide-react";
import axios from "axios";

export default function AdminDashboard() {
    const [applications, setApplications] = useState<any[]>([]);
    const [tickets, setTickets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem("token");
                const [appsRes, ticketsRes] = await Promise.all([
                    axios.get("http://localhost:5000/api/applications", {
                        headers: { Authorization: `Bearer ${token}` }
                    }),
                    ticketAPI.getAll()
                ]);
                setApplications(appsRes.data);
                setTickets(ticketsRes.data);
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'VERIFIED': return <Badge className="bg-green-100 text-green-700 hover:bg-green-200">Verified</Badge>;
            case 'ISSUE_RAISED': return <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-200">Action Required</Badge>;
            case 'REJECTED': return <Badge className="bg-red-100 text-red-700 hover:bg-red-200">Rejected</Badge>;
            case 'SUBMITTED': return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200">New</Badge>;
            case 'UNDER_REVIEW': return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-200">Reviewing</Badge>;
            default: return <Badge variant="secondary">{status}</Badge>;
        }
    };

    // Derived Stats
    const totalRevenue = applications.filter(a => a.status === 'VERIFIED').length * 2000; // Mock fee calculation
    const pendingReviews = applications.filter(a => a.status === 'SUBMITTED' || a.status === 'UNDER_REVIEW').length;
    const openTickets = tickets.filter(t => t.status === 'Open').length;

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8 min-h-screen">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-100">Admin Dashboard</h1>
                    <p className="text-slate-400 mt-1">Overview of system performance and tasks</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="bg-white/5 border-white/10 hover:bg-white/10 text-slate-200">
                        <FileText className="w-4 h-4 mr-2" /> Generate Report
                    </Button>
                    <Button
                        variant="destructive"
                        size="icon"
                        className="bg-red-500/20 hover:bg-red-500/30 text-red-500 hover:text-red-400 border border-red-500/20"
                        onClick={() => {
                            localStorage.removeItem('token');
                            window.location.href = '/login';
                        }}
                    >
                        <LogOut className="w-4 h-4" />
                    </Button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="glass-card border-slate-200/10">
                    <CardHeader className="pb-2 flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium text-slate-500">Total Applications</CardTitle>
                        <Users className="w-4 h-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-100">{applications.length}</div>
                        <p className="text-xs text-green-500 mt-1 flex items-center">
                            <ArrowUpRight className="w-3 h-3 mr-1" /> +12% from last week
                        </p>
                    </CardContent>
                </Card>
                <Card
                    className="glass-card border-slate-200/10 cursor-pointer hover:bg-white/5 transition-colors"
                    onClick={() => router.push('/admin/reviews')}
                >
                    <CardHeader className="pb-2 flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium text-slate-500">Pending Reviews</CardTitle>
                        <FileText className="w-4 h-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-100">{pendingReviews}</div>
                        <p className="text-xs text-slate-400 mt-1">Requires immediate attention</p>
                    </CardContent>
                </Card>
                <Card className="glass-card border-slate-200/10">
                    <CardHeader className="pb-2 flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium text-slate-500">Total Revenue (Mock)</CardTitle>
                        <DollarSign className="w-4 h-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-100">₹{totalRevenue.toLocaleString()}</div>
                        <p className="text-xs text-green-600 mt-1 flex items-center">
                            <ArrowUpRight className="w-3 h-3 mr-1" /> Based on verifications
                        </p>
                    </CardContent>
                </Card>
                <Card className="glass-card border-slate-200/10">
                    <CardHeader className="pb-2 flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium text-slate-500">Open Tickets</CardTitle>
                        <MessageSquare className="w-4 h-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-100">{openTickets}</div>
                        <p className="text-xs text-orange-500 mt-1">High priority tickets: {tickets.filter(t => t.priority === 'High' && t.status === 'Open').length}</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Recent Applications */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="glass-card border-slate-200/10">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-lg">Recent Applications</CardTitle>
                            <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">View All</Button>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-white/5 hover:bg-white/10">
                                        <TableHead>Applicant</TableHead>
                                        <TableHead>Program</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead className="text-right">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {loading ? (
                                        <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
                                    ) : applications.slice(0, 5).map((app) => (
                                        <TableRow key={app.id} className="hover:bg-white/5 border-b border-white/5">
                                            <TableCell>
                                                <div className="font-medium text-slate-100">{app.User?.name || 'Unknown User'}</div>
                                                <div className="text-xs text-slate-400">{app.User?.email}</div>
                                            </TableCell>
                                            <TableCell>{app.program}</TableCell>
                                            <TableCell>{getStatusBadge(app.status)}</TableCell>
                                            <TableCell className="text-slate-500">{new Date(app.createdAt).toLocaleDateString()}</TableCell>
                                            <TableCell className="text-right">
                                                <Button size="sm" variant="outline" className="h-8 border-blue-200 text-blue-700 hover:bg-blue-50" onClick={() => router.push(`/admin/application/${app.id}`)}>
                                                    Review
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Tasks & Issues */}
                <div className="space-y-6">
                    {/* Today's Tasks */}
                    <Card className="glass-card border-slate-200/10 bg-indigo-500/10">
                        <CardHeader>
                            <CardTitle className="text-lg text-indigo-300">Today's Tasks</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {pendingReviews > 0 ? (
                                <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-indigo-500/30 shadow-sm">
                                    <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center">
                                        <FileText className="w-4 h-4 text-indigo-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-100">Review New Applications</p>
                                        <p className="text-xs text-slate-400">{pendingReviews} applications pending</p>
                                    </div>
                                    <Button size="sm" variant="ghost" className="ml-auto text-indigo-400 hover:text-indigo-300" onClick={() => router.push('/admin/applications?status=submitted')}>Start</Button>
                                </div>
                            ) : (
                                <p className="text-sm text-slate-400 italic">No pending reviews.</p>
                            )}

                            {openTickets > 0 && (
                                <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-orange-500/30 shadow-sm">
                                    <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center">
                                        <MessageSquare className="w-4 h-4 text-orange-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-100">Respond to Tickets</p>
                                        <p className="text-xs text-slate-400">{openTickets} open tickets</p>
                                    </div>
                                    <Button size="sm" variant="ghost" className="ml-auto text-orange-400 hover:text-orange-300" onClick={() => router.push('/admin/tickets')}>View</Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Quick Stats or Graphs could go here */}
                    <Card className="glass-card border-slate-200/10">
                        <CardHeader>
                            <CardTitle className="text-lg text-slate-100">System Status</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-400">Server Status</span>
                                <span className="flex items-center text-emerald-500 font-medium"><div className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></div> Operational</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-400">Database</span>
                                <span className="flex items-center text-emerald-500 font-medium"><div className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></div> Connected</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-400">AI Service</span>
                                <span className="flex items-center text-emerald-500 font-medium"><div className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></div> Online</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
