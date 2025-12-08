"use client";

import { useEffect, useState } from "react";
import { appAPI } from "@/lib/api";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea"; // Need to add
import { CheckCircle, XCircle, AlertTriangle, FileText, Download } from "lucide-react";
import axios from "axios";

import { use } from "react";

import { useParams } from "next/navigation";

export default function AdminApplicationReview() {
    const params = useParams();
    // In Next js 15, useParams returns params object directly (or proxies).
    // It is safe to access properties.
    const id = params?.id as string;
    const [application, setApplication] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [comments, setComments] = useState<{ [key: string]: string }>({});

    const fetchApp = async () => {
        if (!id) return;
        try {
            const token = localStorage.getItem("token");
            const { data } = await axios.get(`http://localhost:5000/api/applications/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setApplication(data);
        } catch (error) {
            console.error("Failed to fetch application", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApp();
    }, [id]);

    const handleDocAction = async (docId: string, status: string) => {
        setActionLoading(docId);
        try {
            const token = localStorage.getItem("token");
            await axios.put(`http://localhost:5000/api/documents/${docId}/verify`, {
                status,
                adminComments: comments[docId] || ""
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            await fetchApp();
        } catch (error) {
            console.error("Action failed", error);
        } finally {
            setActionLoading(null);
        }
    };

    const updateAppStatus = async (status: string) => {
        try {
            const token = localStorage.getItem("token");
            await axios.put(`http://localhost:5000/api/applications/${id}/status`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            await fetchApp();
        } catch (error) {
            console.error("Update failed", error);
        }
    };

    const [newNote, setNewNote] = useState("");

    const handleAddNote = async () => {
        try {
            await appAPI.addNote(id, newNote);
            setNewNote("");
            fetchApp(); // Refresh notes
        } catch (error) {
            console.error("Failed to add note", error);
        }
    };

    if (loading) return <div className="p-10 text-center">Loading...</div>;
    if (!application) return <div className="p-10 text-center">Application not found</div>;

    const allVerified = application.Documents?.every((d: any) => d.verificationStatus === 'VERIFIED');

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <Card className="glass-card border-white/10 shadow-xl">
                <CardHeader>
                    <CardTitle className="flex justify-between items-center text-slate-100">
                        <span>{application.program}</span>
                        <Badge variant={application.status === 'VERIFIED' ? 'default' : 'outline'} className={application.status === 'VERIFIED' ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border-0' : 'border-white/20 text-slate-300'}>
                            {application.status}
                        </Badge>
                    </CardTitle>
                    <CardDescription className="text-slate-400">Applicant ID: {application.studentId}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Basic details view would go here */}
                    <div className="flex justify-end space-x-2 border-t border-white/10 pt-4">
                        <Button variant="destructive" className="bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20" onClick={() => updateAppStatus('REJECTED')}>Reject Application</Button>
                        <Button
                            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20"
                            onClick={() => updateAppStatus('VERIFIED')}
                            disabled={!allVerified}
                        >
                            Verify Application
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <h2 className="text-xl font-bold text-slate-100">Document Verification</h2>
            <div className="space-y-4">
                {application.Documents?.map((doc: any) => (
                    <Card key={doc.id} className="glass-card border-white/10">
                        <CardHeader className="pb-2">
                            <div className="flex justify-between items-center">
                                <CardTitle className="text-lg font-medium text-slate-200">{doc.type}</CardTitle>
                                <Badge variant={doc.verificationStatus === 'VERIFIED' ? 'default' : 'secondary'}
                                    className={
                                        doc.verificationStatus === 'VERIFIED' ? "bg-emerald-500/20 text-emerald-400" :
                                            doc.verificationStatus === 'REJECTED' ? "bg-red-500/20 text-red-400" :
                                                doc.verificationStatus === 'ISSUE_RAISED' ? "bg-amber-500/20 text-amber-400" :
                                                    "bg-slate-700 text-slate-300"
                                    }>
                                    {doc.verificationStatus}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="border border-white/10 p-4 rounded-xl bg-black/20 flex flex-col items-center justify-center h-64">
                                    {/* Mock preview */}
                                    <FileText className="w-16 h-16 text-slate-600 mb-2" />
                                    <p className="text-sm text-slate-400 mb-4">{doc.url}</p>
                                    <Button variant="outline" size="sm" className="border-white/10 text-slate-300 hover:bg-white/5">
                                        <Download className="w-4 h-4 mr-2" /> Download
                                    </Button>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="font-semibold mb-2 text-slate-200">AI Extracted Data</h4>
                                        <div className="bg-indigo-500/10 p-4 rounded-lg text-sm text-indigo-300 border border-indigo-500/20 space-y-2">
                                            {doc.aiData ? (
                                                <>
                                                    <div className="flex justify-between items-center mb-2 border-b border-indigo-500/20 pb-2">
                                                        <span className="text-xs text-slate-400">Confidence:</span>
                                                        <span className="text-emerald-400 font-bold">{Math.round(doc.aiData.confidence * 100) || 90}%</span>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2">
                                                        {Object.entries(doc.aiData).map(([key, value]: [string, any]) => (
                                                            !['confidence', 'extractionDate', 'mock'].includes(key) && (
                                                                <div key={key} className="col-span-2 sm:col-span-1">
                                                                    <p className="text-xs text-slate-400 uppercase tracking-wider">{key.replace(/_/g, ' ')}</p>
                                                                    <p className="text-sm text-slate-200 font-medium truncate">{String(value)}</p>
                                                                </div>
                                                            )
                                                        ))}
                                                    </div>
                                                </>
                                            ) : (
                                                <p className="text-slate-400">No AI data extracted.</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-300">Admin Comments</label>
                                        <textarea
                                            className="w-full border border-white/10 bg-white/5 rounded-lg p-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                            rows={3}
                                            placeholder="Reason for rejection or issues..."
                                            value={comments[doc.id] || doc.adminComments || ""}
                                            onChange={(e) => setComments({ ...comments, [doc.id]: e.target.value })}
                                        />
                                    </div>

                                    <div className="flex flex-col xl:flex-row gap-2 pt-2">
                                        <Button
                                            size="sm"
                                            className="bg-emerald-600 hover:bg-emerald-700 text-white w-full xl:w-auto xl:flex-1 shadow-lg shadow-emerald-500/10"
                                            onClick={() => handleDocAction(doc.id, 'VERIFIED')}
                                            disabled={actionLoading === doc.id || doc.verificationStatus === 'VERIFIED'}
                                        >
                                            <CheckCircle className="w-4 h-4 mr-2" /> Accept
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            className="w-full xl:w-auto xl:flex-1 text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20"
                                            onClick={() => handleDocAction(doc.id, 'ISSUE_RAISED')}
                                            disabled={actionLoading === doc.id}
                                        >
                                            <AlertTriangle className="w-4 h-4 mr-2" /> Issue
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="destructive"
                                            className="w-full xl:w-auto xl:flex-1 bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20"
                                            onClick={() => handleDocAction(doc.id, 'REJECTED')}
                                            disabled={actionLoading === doc.id}
                                        >
                                            <XCircle className="w-4 h-4 mr-2" /> Reject
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Internal Notes Section */}
            {/* Internal Notes Section */}
            <Card className="glass-card border-white/10">
                <CardHeader>
                    <CardTitle className="text-lg text-slate-100">Internal Notes</CardTitle>
                    <CardDescription className="text-slate-400">Private notes for admin team (not visible to students)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-4 mb-6">
                        {application.InternalNotes?.length === 0 ? (
                            <p className="text-sm text-slate-500 italic">No notes added yet.</p>
                        ) : (
                            application.InternalNotes?.map((note: any) => (
                                <div key={note.id} className="bg-white/5 p-3 rounded-lg border border-white/5">
                                    <div className="flex justify-between items-center mb-1">
                                        <p className="text-xs font-semibold text-slate-300">{note.User?.name || 'Admin'}</p>
                                        <p className="text-xs text-slate-500">{new Date(note.createdAt).toLocaleString()}</p>
                                    </div>
                                    <p className="text-sm text-slate-300 whitespace-pre-wrap">{note.content}</p>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="space-y-2">
                        <Textarea
                            placeholder="Add an internal note..."
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                            className="bg-white/5 border-white/10 text-white placeholder:text-slate-500"
                        />
                        <div className="flex justify-end">
                            <Button size="sm" onClick={handleAddNote} disabled={!newNote.trim()} className="bg-indigo-600 hover:bg-indigo-700 text-white">Add Note</Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
