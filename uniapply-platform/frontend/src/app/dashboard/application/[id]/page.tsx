"use client";

import { useEffect, useState } from "react";
import { appAPI } from "@/lib/api";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle, Upload, AlertTriangle, ArrowLeft, Clock, Download, CreditCard, User, Mail, Phone, FileText, MessageSquare } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

import { use } from "react";
import { div } from "framer-motion/client";

export default function ApplicationDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [application, setApplication] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState<string | null>(null);

    const requiredDocs = [
        { type: "AADHAR", label: "Aadhar Card", desc: "Government ID Proof" },
        { type: "MARKSHEET_10", label: "10th Marksheet", desc: "Secondary School Certificate" },
        { type: "MARKSHEET_12", label: "12th Marksheet", desc: "Higher Secondary Certificate" },
    ];

    const timelineSteps = [
        { status: "SUBMITTED", label: "Submitted", date: "Nov 18" },
        { status: "UNDER_REVIEW", label: "Under Review", date: "Nov 19" },
        { status: "DOCS_PENDING", label: "Docs Verification", date: "Current" },
        { status: "VERIFIED", label: "Verified", date: "Pending" },
        { status: "PAYMENT_PENDING", label: "Payment", date: "Pending" },
        { status: "ADMITTED", label: "Decision", date: "Pending" },
    ];

    const fetchApp = async () => {
        try {
            const { data } = await appAPI.getById(id);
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

    const handleFileUpload = async (type: string, file: File) => {
        setUploading(type);
        const formData = new FormData();
        formData.append("file", file);
        formData.append("applicationId", id);
        formData.append("type", type);
        try {
            await appAPI.uploadDoc(formData);
            await fetchApp();
        } catch (error) {
            console.error("Upload failed", error);
            alert("Upload failed. Please try again.");
        } finally {
            setUploading(null);
        }
    };

    if (loading) return <div className="p-10 text-center">Loading...</div>;
    if (!application) return <div className="p-10 text-center text-red-500">Application not found</div>;

    const uploadedTypes = application.Documents?.map((d: any) => d.type) || [];
    const activeStepIndex = timelineSteps.findIndex(s => s.status === application.status) === -1 ? 1 : timelineSteps.findIndex(s => s.status === application.status); // Mock active step if status mismatch

    const handleWithdraw = async () => {
        if (!confirm("Are you sure you want to withdraw this application? This action cannot be undone.")) return;
        try {
            await appAPI.withdraw(id);
            alert("Application withdrawn successfully.");
            fetchApp();
        } catch (error) {
            console.error("Failed to withdraw", error);
            alert("Failed to withdraw application.");
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 p-8 pb-32">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <Link href="/dashboard">
                            <Button variant="ghost" className="mb-4 pl-0 text-slate-400 hover:text-white hover:bg-transparent">
                                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
                            </Button>
                        </Link>
                        <h1 className="text-3xl font-bold text-white">Application #{id.slice(0, 8).toUpperCase()}</h1>
                        <p className="text-slate-400 mt-1">Track your application progress</p>
                    </div>
                    <div className="flex gap-3">
                        {application.status !== 'WITHDRAWN' && (
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={handleWithdraw}
                                className="bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20"
                            >
                                <AlertTriangle className="w-4 h-4 mr-2" /> Withdraw Application
                            </Button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Status Timeline */}
                        <Card className="glass-card border-white/10">
                            <CardContent className="p-6">
                                <h2 className="text-lg font-semibold text-slate-100 mb-6">Application Status</h2>
                                <div className="flex items-center justify-between relative">
                                    {/* Connecting Line */}
                                    <div className="absolute top-5 left-0 right-0 h-0.5 bg-white/10 -z-10" />

                                    {timelineSteps.map((step, idx) => {
                                        const isActive = idx <= activeStepIndex;
                                        const isCurrent = idx === activeStepIndex;
                                        return (
                                            <div key={idx} className="flex flex-col items-center flex-1">
                                                <div className={cn(
                                                    "w-10 h-10 rounded-full flex items-center justify-center text-white transition-colors border-4 border-background",
                                                    isActive ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]" : "bg-slate-700 text-slate-500"
                                                )}>
                                                    <CheckCircle className="w-5 h-5" />
                                                </div>
                                                <p className={cn("text-xs mt-2 font-medium", isActive ? "text-slate-200" : "text-slate-600")}>{step.label}</p>
                                                <p className="text-xs text-slate-600">{step.date}</p>
                                            </div>
                                        )
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Personal Details Section (New) */}
                        {
                            application.personalDetails && (
                                <Card className="glass-card border-white/10">
                                    <CardContent className="p-6">
                                        <h2 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
                                            <User className="w-5 h-5 text-indigo-400" /> Applicant Details
                                        </h2>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                                            <div>
                                                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Full Name</p>
                                                <p className="text-slate-200 font-medium">{application.personalDetails.fullName || "N/A"}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Date of Birth</p>
                                                <p className="text-slate-200 font-medium">{application.personalDetails.dob || "N/A"}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Gender</p>
                                                <p className="text-slate-200 font-medium">{application.personalDetails.gender || "N/A"}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Phone</p>
                                                <p className="text-slate-200 font-medium">{application.personalDetails.phone || "N/A"}</p>
                                            </div>
                                            <div className="col-span-2">
                                                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Address</p>
                                                <p className="text-slate-200 font-medium">{application.personalDetails.address || "N/A"}</p>
                                            </div>
                                        </div>

                                        {application.personalDetails.academic && (
                                            <>
                                                <div className="h-px bg-white/10 my-6" />
                                                <h3 className="text-md font-semibold text-slate-100 mb-4 flex items-center gap-2">
                                                    <FileText className="w-4 h-4 text-indigo-400" /> Academic History
                                                </h3>
                                                <div className="grid grid-cols-2 gap-6">
                                                    <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                                                        <p className="text-xs text-indigo-300 font-semibold mb-1">Class 10th</p>
                                                        <p className="text-slate-300 text-sm">Board: <span className="text-white">{application.personalDetails.academic.tenth?.board}</span></p>
                                                        <p className="text-slate-300 text-sm">Percentage: <span className="text-white">{application.personalDetails.academic.tenth?.percentage}</span></p>
                                                    </div>
                                                    <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                                                        <p className="text-xs text-indigo-300 font-semibold mb-1">Class 12th</p>
                                                        <p className="text-slate-300 text-sm">Board: <span className="text-white">{application.personalDetails.academic.twelfth?.board}</span></p>
                                                        <p className="text-slate-300 text-sm">Percentage: <span className="text-white">{application.personalDetails.academic.twelfth?.percentage}</span></p>
                                                        <p className="text-slate-300 text-sm">Year: <span className="text-white">{application.personalDetails.academic.twelfth?.year}</span></p>
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </CardContent>
                                </Card>
                            )
                        }

                        {/* Documents Section */}
                        <Card className="glass-card border-white/10">
                            <CardContent className="p-6 space-y-4">
                                <div className="flex justify-between items-center mb-2">
                                    <h2 className="text-lg font-semibold text-slate-100">Required Documents</h2>
                                    <span className="text-sm text-slate-400">
                                        {uploadedTypes.length}/{requiredDocs.length} Uploaded
                                    </span>
                                </div>

                                {requiredDocs.map((doc) => {
                                    const uploadedDoc = application.Documents?.find((d: any) => d.type === doc.type);
                                    const isVerified = uploadedDoc?.verificationStatus === 'VERIFIED';
                                    const isRejected = uploadedDoc?.verificationStatus === 'REJECTED';

                                    return (
                                        <div key={doc.type} className={cn(
                                            "p-4 rounded-lg border flex items-center justify-between transition-colors",
                                            uploadedDoc ? (isVerified ? "border-emerald-500/20 bg-emerald-500/5" : "border-blue-500/20 bg-blue-500/5") : "border-white/5 bg-white/5 hover:bg-white/10"
                                        )}>
                                            <div className="flex items-center gap-4">
                                                <div className={cn(
                                                    "p-2 rounded-full",
                                                    uploadedDoc ? "bg-emerald-500/10 text-emerald-500" : "bg-white/10 text-slate-400"
                                                )}>
                                                    {uploadedDoc ? <FileText className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-slate-200">{doc.label}</p>
                                                    <p className="text-xs text-slate-500">{doc.desc}</p>
                                                    {uploadedDoc && isRejected && (
                                                        <p className="text-xs text-red-400 font-medium mt-1">Rejected: Please re-upload</p>
                                                    )}
                                                </div>
                                            </div>

                                            <div>
                                                {uploadedDoc ? (
                                                    <div className="flex items-center gap-2">
                                                        <span className={cn(
                                                            "text-xs font-medium px-2 py-1 rounded-full border",
                                                            isVerified ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                                                                isRejected ? "bg-red-500/10 text-red-400 border-red-500/20" : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                                        )}>
                                                            {uploadedDoc.verificationStatus}
                                                        </span>
                                                        {(!isVerified) && (
                                                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-white/10 text-slate-400" onClick={() => document.getElementById(`file-${doc.type}`)?.click()}>
                                                                <Upload className="w-4 h-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <Button size="sm" variant="outline" className="border-white/10 text-slate-300 hover:bg-white/5 hover:text-white" onClick={() => document.getElementById(`file-${doc.type}`)?.click()} disabled={uploading === doc.type}>
                                                        {uploading === doc.type ? "..." : "Upload"}
                                                    </Button>
                                                )}
                                                <input type="file" id={`file-${doc.type}`} className="hidden" onChange={(e) => e.target.files?.[0] && handleFileUpload(doc.type, e.target.files[0])} />
                                            </div>
                                        </div>
                                    )
                                })}
                            </CardContent>
                        </Card>

                        {/* Payment History */}
                        <Card className="glass-card border-white/10">
                            <CardContent className="p-6">
                                <h2 className="text-lg font-semibold text-slate-100 mb-4">Payment History</h2>
                                <div className="border border-white/10 rounded-lg overflow-hidden">
                                    <table className="w-full text-sm">
                                        <thead className="bg-white/5 border-b border-white/5">
                                            <tr>
                                                <th className="text-left px-4 py-3 font-medium text-slate-400">Transaction ID</th>
                                                <th className="text-left px-4 py-3 font-medium text-slate-400">Date</th>
                                                <th className="text-left px-4 py-3 font-medium text-slate-400">Amount</th>
                                                <th className="text-left px-4 py-3 font-medium text-slate-400">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr className="bg-transparent hover:bg-white/5 transition-colors">
                                                <td className="px-4 py-3 text-slate-300">TXN-{id.slice(0, 8).toUpperCase()}</td>
                                                <td className="px-4 py-3 text-slate-500">Nov 18, 2024</td>
                                                <td className="px-4 py-3 font-medium text-slate-200">₹2,000</td>
                                                <td className="px-4 py-3"><span className="px-2 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-full text-xs">Pending</span></td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </div >

                    {/* Right Column: POC & Support */}
                    < div className="space-y-6" >
                        {/* Point of Contact */}
                        < Card className="glass-card border-white/10" >
                            <CardContent className="p-6">
                                <h3 className="font-semibold text-slate-100 mb-4">Point of Contact</h3>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center">
                                        <User className="text-indigo-400 w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-slate-200">Dr. Sharma</p>
                                        <p className="text-sm text-slate-500">Admissions Coordinator</p>
                                    </div>
                                </div>
                                <div className="space-y-3 text-sm text-slate-400">
                                    <div className="flex items-center gap-2">
                                        <Mail className="w-4 h-4 text-slate-500" /> admissions@university.edu
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Phone className="w-4 h-4 text-slate-500" /> +91 98765 43210
                                    </div>
                                </div>
                                <Button variant="outline" className="w-full mt-4 text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/10">
                                    Contact Coordinator
                                </Button>
                            </CardContent>
                        </Card >

                        {/* Quick Actions */}
                        < Card className="glass-card border-white/10" >
                            <CardContent className="p-6">
                                <h3 className="font-semibold text-slate-100 mb-4">Need Help?</h3>
                                <div className="space-y-2">
                                    <Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-white hover:bg-white/5 border border-white/5">
                                        <MessageSquare className="w-4 h-4 mr-2" /> Raise Support Ticket
                                    </Button>
                                    <Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-white hover:bg-white/5 border border-white/5">
                                        <AlertTriangle className="w-4 h-4 mr-2" /> Report an Issue
                                    </Button>
                                </div>
                            </CardContent>
                        </Card >
                    </div ></div>
            </div >
        </div >
    );
}
