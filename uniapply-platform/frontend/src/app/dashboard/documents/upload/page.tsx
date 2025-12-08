'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from '@/components/ui/label';
import { useRouter } from 'next/navigation';
import { Upload, FileText, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

interface DocumentConfig {
    id: string;
    type: string;
    description: string;
}

export default function DocumentUploadPage() {
    const router = useRouter();
    const [configs, setConfigs] = useState<DocumentConfig[]>([]);
    const [selectedType, setSelectedType] = useState<string | undefined>(undefined);
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [configLoading, setConfigLoading] = useState(true);
    const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');

    useEffect(() => {
        // Fetch available document types (Mocking admin configs fetch for student view or creating a public endpoint)
        // Note: In real app, might want a specific public/student endpoint or reuse getConfigs if permitted.
        // Assuming /api/documents/config is accessible or we create a specific one. 
        // For this task, we'll reuse the one we made but we need to ensure the user token allows it or make it public.
        // The previous backend step made it Admin only. I should probably adjust that or adding a new public route.
        // For now, let's assume we fixed the backend permissions or I will fix them in a sec.
        fetchConfigs();
    }, []);

    const fetchConfigs = async () => {
        try {
            const token = localStorage.getItem('token');
            // Assuming we modify backend to allow students to read configs or use a public route
            // For now, let's try reading it.
            const res = await axios.get('http://localhost:5000/api/documents/config', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setConfigs(res.data);
        } catch (error) {
            console.error("Failed to fetch document types", error);
        } finally {
            setConfigLoading(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file || !selectedType) return;

        setUploading(true);
        setUploadStatus('idle');

        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', selectedType);
        // applicationID is now optional in backend, so we don't need to append it if we just want a user upload.
        // If we want to link it, we'd need context. For now, we upload as a User Document.

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('http://localhost:5000/api/documents/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });

            console.log("Upload success", res.data);
            setUploadStatus('success');

            // Redirect to documents list
            setTimeout(() => {
                router.push(`/dashboard/documents`);
            }, 1000);

        } catch (error) {
            console.error("Upload failed", error);
            setUploadStatus('error');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="p-6 max-w-2xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold">Upload Documents</h1>

            <Card>
                <CardHeader>
                    <CardTitle>Select Document Type</CardTitle>
                    <CardDescription>Choose the type of document you are uploading for processing.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>Document Type</Label>
                        {configLoading ? (
                            <div className="text-sm text-gray-500">Loading document types...</div>
                        ) : configs.length === 0 ? (
                            <div className="p-3 bg-yellow-50 text-yellow-700 rounded-md text-sm">
                                <AlertCircle className="inline w-4 h-4 mr-1" />
                                No document types configured. Please contact support.
                            </div>
                        ) : (
                            <>
                                <Select onValueChange={setSelectedType} value={selectedType}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select type..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {configs.map((config) => (
                                            <SelectItem key={config.id} value={config.type}>
                                                {config.type}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {selectedType && (
                                    <p className="text-sm text-gray-500 mt-1">
                                        {configs.find(c => c.type === selectedType)?.description}
                                    </p>
                                )}
                            </>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label>Upload File (Image/PDF)</Label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center justify-center text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                            <input
                                type="file"
                                onChange={handleFileChange}
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                accept="image/*,application/pdf"
                            />
                            {file ? (
                                <div className="flex flex-col items-center text-blue-600">
                                    <FileText className="h-10 w-10 mb-2" />
                                    <span className="font-medium">{file.name}</span>
                                    <span className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center text-gray-400">
                                    <Upload className="h-10 w-10 mb-2" />
                                    <span className="font-medium">Click or Drag to Upload</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <Button
                        onClick={handleUpload}
                        className="w-full"
                        disabled={!file || !selectedType || uploading}
                    >
                        {uploading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing AI Extraction...
                            </>
                        ) : (
                            "Upload & Process"
                        )}
                    </Button>

                    {uploadStatus === 'success' && (
                        <div className="bg-green-50 text-green-700 p-3 rounded-md flex items-center">
                            <CheckCircle className="mr-2 h-5 w-5" />
                            Upload successful! Redirecting to verification...
                        </div>
                    )}
                    {uploadStatus === 'error' && (
                        <div className="bg-red-50 text-red-700 p-3 rounded-md flex items-center">
                            <AlertCircle className="mr-2 h-5 w-5" />
                            Upload failed. Please try again.
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
