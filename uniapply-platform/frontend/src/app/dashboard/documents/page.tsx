"use client";

import { useEffect, useState } from "react";
import { appAPI } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, Download, Upload, CheckCircle, AlertCircle, Clock, Plus } from "lucide-react";
import Link from "next/link";

export default function MyDocumentsPage() {
    const [documents, setDocuments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDocs = async () => {
            try {
                const { data } = await appAPI.getMyApps();
                // Flatten documents from all applications
                const allDocs = data.flatMap((app: any) =>
                    (app.Documents || []).map((doc: any) => ({
                        ...doc,
                        programName: app.program,
                        applicationId: app.id
                    }))
                );
                setDocuments(allDocs);
            } catch (error) {
                console.error("Failed to fetch documents", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDocs();
    }, []);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'VERIFIED': return 'bg-green-100 text-green-700 hover:bg-green-200 border-green-200';
            case 'ISSUE_RAISED': return 'bg-orange-100 text-orange-700 hover:bg-orange-200 border-orange-200';
            case 'REJECTED': return 'bg-red-100 text-red-700 hover:bg-red-200 border-red-200';
            default: return 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border-yellow-200';
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-100">My Documents</h1>
                    <p className="text-slate-400 mt-1">Manage and track the status of your uploaded documents.</p>
                </div>
                <Link href="/dashboard/documents/upload">
                    <Button>
                        <Plus className="w-4 h-4 mr-2" /> Upload Document
                    </Button>
                </Link>
            </div>

            {loading ? (
                <div className="text-center py-12 text-slate-400">Loading documents...</div>
            ) : documents.length === 0 ? (
                <Card className="border-dashed border-2 border-slate-200/20 bg-white/5">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-4">
                            <Upload className="w-8 h-8 text-slate-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-100">No Documents Uploaded</h3>
                        <p className="text-slate-500 max-w-sm mt-2">Documents uploaded with your applications will appear here.</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {documents.map((doc) => (
                        <Card key={doc.id} className="glass-card border-slate-200/10">
                            <CardHeader className="pb-3 flex flex-row items-start justify-between gap-4">
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                                        <FileText className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-base font-semibold text-slate-100 capitalize">{doc.type}</CardTitle>
                                        <CardDescription className="text-xs mt-1">For: {doc.programName}</CardDescription>
                                    </div>
                                </div>
                                <Badge variant="secondary" className={getStatusColor(doc.verificationStatus)}>
                                    {doc.verificationStatus === 'VERIFIED' && <CheckCircle className="w-3 h-3 mr-1" />}
                                    {doc.verificationStatus === 'ISSUE_RAISED' && <AlertCircle className="w-3 h-3 mr-1" />}
                                    {doc.verificationStatus === 'PENDING' && <Clock className="w-3 h-3 mr-1" />}
                                    {doc.verificationStatus}
                                </Badge>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="bg-white/5 rounded p-3 text-xs text-slate-400 truncate font-mono">
                                        {doc.url}
                                    </div>

                                    {doc.adminComments && (
                                        <div className="bg-orange-50 border border-orange-100 p-3 rounded text-xs text-orange-800">
                                            <span className="font-semibold">Admin Feedback:</span> {doc.adminComments}
                                        </div>
                                    )}

                                    <div className="flex gap-2 pt-2">
                                        <Button variant="outline" size="sm" className="w-full">
                                            <Download className="w-4 h-4 mr-2" /> Download
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
