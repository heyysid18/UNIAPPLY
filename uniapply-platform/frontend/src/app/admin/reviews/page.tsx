"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

export default function DocumentReviewQueue() {
    const [documents, setDocuments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchDocuments = async () => {
            try {
                const token = localStorage.getItem("token");
                // Ideally backend should have a dedicated endpoint for "pending reviews", 
                // but for now we fetch all applications and extract documents or iterate.
                // Since there is no 'get all documents' endpoint for admin in the current routes shown,
                // I will add one or assume we iterate applications. 
                // WAIT! I should add a specific endpoint to list all documents for Admin.

                // Let's rely on iterating applications for now as a fallback, or better, 
                console.error("Failed to fetch queue", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDocuments();
    }, []);

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold text-slate-100">Document Verification Queue</h1>
            <Card className="glass-card border-slate-200/10">
                <CardHeader>
                    <CardTitle>Pending Reviews</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Document Type</TableHead>
                                <TableHead>Student</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Extracted Data</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>
                            ) : documents.length === 0 ? (
                                <TableRow><TableCell colSpan={5} className="text-center text-slate-400">No pending documents</TableCell></TableRow>
                            ) : documents.map((doc) => (
                                <TableRow key={doc.id}>
                                    <TableCell className="font-medium">{doc.type}</TableCell>
                                    <TableCell>
                                        <div>{doc.studentName || 'Unknown'}</div>
                                        <div className="text-xs text-slate-400">{doc.program}</div>
                                    </TableCell>
                                    <TableCell><Badge variant="outline" className="border-yellow-500 text-yellow-500">{doc.verificationStatus}</Badge></TableCell>
                                    <TableCell>
                                        {doc.aiData ? (
                                            <span className="text-xs text-green-400 flex items-center"><CheckCircle className="w-3 h-3 mr-1" /> AI Ready</span>
                                        ) : (
                                            <span className="text-xs text-slate-500">Processing...</span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button size="sm" onClick={() => router.push(`/admin/reviews/${doc.id}`)}>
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
    );
}
