"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

export default function AdminReviewPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const { id } = params;

    const [document, setDocument] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState<any>({});
    const [config, setConfig] = useState<any>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchDoc = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await axios.get(`http://localhost:5000/api/documents/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setDocument(res.data);

                // Initialize form data from AI Data
                if (res.data.aiData) {
                    setFormData(res.data.aiData);
                }

                // Fetch config to know labels
                const configRes = await axios.get(`http://localhost:5000/api/documents/config`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const docConfig = configRes.data.find((c: any) => c.type === res.data.type);
                setConfig(docConfig);

            } catch (error) {
                console.error("Failed to fetch document", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDoc();
    }, [id]);

    const handleVerify = async (status: 'VERIFIED' | 'REJECTED' | 'ISSUE_RAISED') => {
        setSaving(true);
        try {
            const token = localStorage.getItem("token");

            // 1. Update Data first (if admin edited fields)
            await axios.put(`http://localhost:5000/api/documents/${id}`, {
                aiData: formData
            }, { headers: { Authorization: `Bearer ${token}` } });

            // 2. Update Status
            await axios.put(`http://localhost:5000/api/documents/${id}/verify`, {
                status,
                adminComments: status === 'VERIFIED' ? "Verified by Admin" : "Issues found during review"
            }, { headers: { Authorization: `Bearer ${token}` } });

            router.push('/admin/reviews');
        } catch (error) {
            console.error("Update failed", error);
            alert("Failed to update document");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-10 text-center">Loading...</div>;
    if (!document) return <div className="p-10 text-center">Document not found</div>;

    return (
        <div className="p-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left: Document Preview */}
            <div className="space-y-6">
                <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
                    Reviewing: {document.type}
                    <Badge variant="outline">{document.verificationStatus}</Badge>
                </h1>

                <Card className="glass-card border-slate-200/10 h-[600px] overflow-hidden flex items-center justify-center bg-black/20">
                    {/* Placeholder for PDF/Image Preview */}
                    <div className="text-center text-slate-400">
                        <p className="mb-2">Document Preview</p>
                        <p className="text-xs">{document.url}</p>
                        <Button variant="outline" className="mt-4" onClick={() => window.open(`http://localhost:5000/uploads/${document.url}`, '_blank')}>
                            Download / Open File
                        </Button>
                    </div>
                </Card>
            </div>

            {/* Right: Extracted Data Form */}
            <div className="space-y-6">
                <Card className="glass-card border-slate-200/10">
                    <CardHeader>
                        <CardTitle className="flex justify-between items-center">
                            AI Extracted Data
                            {document.aiData?.confidence && (
                                <Badge variant="secondary" className="bg-blue-500/10 text-blue-400">
                                    {Math.round(document.aiData.confidence * 100)}% Confidence
                                </Badge>
                            )}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {config?.fields.map((field: any) => (
                            <div key={field.key} className="space-y-2">
                                <Label>{field.label}</Label>
                                <Input
                                    value={formData[field.key] || ''}
                                    onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                                    className="bg-white/5 border-slate-700 text-slate-100"
                                />
                            </div>
                        ))}

                        {!config && (
                            <div className="text-sm text-yellow-500">
                                Warning: No configuration found for this document type. Showing raw JSON.
                                <pre className="mt-2 p-2 bg-black/30 rounded text-xs overflow-auto">
                                    {JSON.stringify(formData, null, 2)}
                                </pre>
                            </div>
                        )}

                        <div className="pt-6 flex gap-3">
                            <Button
                                className="flex-1 bg-green-600 hover:bg-green-700"
                                onClick={() => handleVerify('VERIFIED')}
                                disabled={saving}
                            >
                                {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                <CheckCircle className="w-4 h-4 mr-2" /> Approve & Verify
                            </Button>
                            <Button
                                variant="destructive"
                                className="flex-1"
                                onClick={() => handleVerify('REJECTED')}
                                disabled={saving}
                            >
                                <XCircle className="w-4 h-4 mr-2" /> Reject
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
