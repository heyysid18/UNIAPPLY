"use client";

import { useEffect, useState } from "react";
import { appAPI } from "@/lib/api";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Clock, CheckCircle, AlertCircle, Eye, ArrowRight } from "lucide-react";

export default function MyApplicationsPage() {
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

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'VERIFIED': return <div className="flex items-center text-green-600"><CheckCircle className="w-4 h-4 mr-1" /> Verified</div>;
            case 'ISSUE_RAISED': return <div className="flex items-center text-orange-600"><AlertCircle className="w-4 h-4 mr-1" /> Action Needed</div>;
            case 'DOCS_PENDING': return <div className="flex items-center text-orange-600"><AlertCircle className="w-4 h-4 mr-1" /> Docs Pending</div>;
            case 'REJECTED': return <div className="flex items-center text-red-600"><AlertCircle className="w-4 h-4 mr-1" /> Rejected</div>;
            default: return <div className="flex items-center text-yellow-600"><Clock className="w-4 h-4 mr-1" /> {status}</div>;
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-100">My Applications</h1>
                    <p className="text-slate-400 mt-1">Track and manage your university applications.</p>
                </div>
                <Button onClick={() => router.push('/dashboard/apply')} className="bg-blue-600 hover:bg-blue-700">
                    Apply New
                </Button>
            </div>

            <Card className="glass-card border-slate-200/10">
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-white/5 hover:bg-white/10">
                                <TableHead className="pl-6">Application ID</TableHead>
                                <TableHead>Program / University</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Date Applied</TableHead>
                                <TableHead className="text-right pr-6">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
                            ) : applications.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-12">
                                        <p className="text-slate-500 mb-4">You haven't submitted any applications yet.</p>
                                        <Button variant="outline" onClick={() => router.push('/dashboard/apply')}>Start Application</Button>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                applications.map((app) => (
                                    <TableRow key={app.id} className="hover:bg-white/5 cursor-pointer border-b border-white/5" onClick={() => router.push(`/dashboard/application/${app.id}`)}>
                                        <TableCell className="pl-6 font-mono text-xs text-slate-500">{app.id.substring(0, 8)}...</TableCell>
                                        <TableCell>
                                            <div className="font-medium text-slate-100">{app.universityName}</div>
                                            <div className="text-xs text-slate-500">{app.program}</div>
                                        </TableCell>
                                        <TableCell>{getStatusBadge(app.status)}</TableCell>
                                        <TableCell className="text-slate-500">{new Date(app.createdAt).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-right pr-6">
                                            <Button size="sm" variant="ghost" className="text-blue-600 hover:text-blue-700">
                                                View Details <ArrowRight className="w-4 h-4 ml-1" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
