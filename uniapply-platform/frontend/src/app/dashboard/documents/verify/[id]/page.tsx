'use client';

import { useState, useEffect, use } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { Check, Loader2 } from 'lucide-react';
import Image from 'next/image';

interface DocumentData {
    id: string;
    type: string;
    url: string;
    aiData: Record<string, string>;
    verificationStatus: string;
}

interface DocumentConfig {
    type: string;
    fields: { key: string; label: string; type: string }[];
}

export default function VerifyDocumentPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    // In Next.js 15/16, params is a Promise. We need to unwrap it.
    // However, since we are in a client component, we can use `use(params)` if it was passed as a promise, or handle it in useEffect if it's async access.
    // But `params` prop in Client Components is not a Promise in all versions, but the Type definition suggests it might be in recent Canary/13+ for Layouts/Pages.
    // Let's assume standard Next.js 14/15 behavior where params is available.
    // Note: The prompt environment says Next.js 16.0.7.
    // In Next.js 15+, params is async.

    const [resolvedParams, setResolvedParams] = useState<{ id: string } | null>(null);
    const [document, setDocument] = useState<DocumentData | null>(null);
    const [config, setConfig] = useState<DocumentConfig | null>(null);
    const [formData, setFormData] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);
    const [verifying, setVerifying] = useState(false);

    useEffect(() => {
        // Unwrap params
        params.then(p => setResolvedParams(p));
    }, [params]);

    useEffect(() => {
        if (resolvedParams) {
            fetchDocument(resolvedParams.id);
        }
    }, [resolvedParams]);

    const fetchDocument = async (id: string) => {
        try {
            const token = localStorage.getItem('token');
            // We need a route to get a single document.
            // I need to double check if I have a GET /:id route in documentRoutes.
            // Checking backend... I might have missed it. I implemented upload and verify(put).
            // I need to add GET /:id to backend.
            // For now, allow me to assume I will add it or mock it.
            // Actually I MUST add it. I'll do it in the next step.
            const res = await axios.get(`http://localhost:5000/api/documents/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setDocument(res.data);
            setFormData(res.data.aiData || {});

            // Also fetch config to know labels
            const configRes = await axios.get('http://localhost:5000/api/documents/config', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const typeConfig = configRes.data.find((c: any) => c.type === res.data.type);
            setConfig(typeConfig);
        } catch (error) {
            console.error("Failed to fetch document", error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (key: string, value: string) => {
        setFormData(prev => ({ ...prev, [key]: value }));
    };

    const handleConfirm = async () => {
        if (!document) return;
        setVerifying(true);
        try {
            const token = localStorage.getItem('token');
            // We are "Verifying" as student. 
            // The previous verify endpoint `router.put('/:id/verify', [isAdmin]...)` is for ADMIN verification.
            // Students might need a separate endpoint to "Update AI Data" or "Confirm Submission".
            // I should add `PUT /:id` for owner to update data.
            await axios.put(`http://localhost:5000/api/documents/${document.id}`, {
                aiData: formData,
                verificationStatus: 'PENDING' // Still pending admin approval, but student confirmed the data
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            router.push('/dashboard'); // Go back to dashboard
        } catch (error) {
            console.error("Failed to verify", error);
        } finally {
            setVerifying(false);
        }
    };

    if (loading) return <div className="p-10 flex justify-center"><Loader2 className="animate-spin" /></div>;
    if (!document) return <div className="p-10 text-center">Document not found.</div>;

    return (
        <div className="p-6 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 h-[calc(100vh-100px)]">
            {/* Left: Document Preview */}
            <div className="bg-gray-100 rounded-lg p-4 flex items-center justify-center border overflow-hidden relative">
                {document.url.endsWith('.pdf') ? (
                    <div className="text-center text-gray-500">PDF Preview (Click to open)</div>
                ) : (
                    // Using a placeholder or the real image if served statically
                    // For dev, assuming localhost:5000/uploads/filename
                    <img
                        src={`http://localhost:5000/uploads/${document.url}`}
                        alt="Document"
                        className="max-w-full max-h-full object-contain"
                    />
                )}
            </div>

            {/* Right: Extraction Form */}
            <div className="flex flex-col">
                <Card className="h-full flex flex-col">
                    <CardHeader>
                        <CardTitle>Verify Extracted Data</CardTitle>
                        <p className="text-sm text-gray-500">
                            Our AI extracted the following details. Please review and correct any errors before confirming.
                        </p>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-auto space-y-4">
                        {config?.fields.map((field) => (
                            <div key={field.key} className="space-y-2">
                                <Label htmlFor={field.key}>{field.label}</Label>
                                <Input
                                    id={field.key}
                                    value={formData[field.key] || ''}
                                    onChange={(e) => handleInputChange(field.key, e.target.value)}
                                />
                            </div>
                        ))}
                        {(!config || config.fields.length === 0) && (
                            <div className="text-yellow-600 text-sm">
                                No specific fields configured for this type. Showing raw data if any.
                                <pre className="bg-gray-50 p-2 mt-2 text-xs">{JSON.stringify(formData, null, 2)}</pre>
                            </div>
                        )}
                    </CardContent>
                    <div className="p-6 border-t bg-gray-50">
                        <Button className="w-full" onClick={handleConfirm} disabled={verifying}>
                            {verifying ? <Loader2 className="animate-spin mr-2" /> : <Check className="mr-2 h-4 w-4" />}
                            Confirm & Submit
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
}
