"use client";

import { useState } from "react";
import { appAPI } from "@/lib/api";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, CheckCircle, Loader2, BookOpen, User, GraduationCap, FileText } from "lucide-react";

export default function NewApplicationPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // Form Data State
    const [formData, setFormData] = useState({
        // Step 1: Program
        university: "",
        program: "",
        // Step 2: Personal
        fullName: "",
        dob: "",
        gender: "",
        phone: "",
        address: "",
        // Step 3: Academic
        board10th: "",
        percentage10th: "",
        board12th: "",
        percentage12th: "",
        passingYear12th: "",
    });

    const updateField = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const nextStep = () => setStep(prev => prev + 1);
    const prevStep = () => setStep(prev => prev - 1);

    const handleSubmit = async () => {
        setLoading(true);
        try {
            await appAPI.create({
                program: `${formData.university} - ${formData.program}`,
                personalDetails: {
                    fullName: formData.fullName,
                    dob: formData.dob,
                    gender: formData.gender,
                    phone: formData.phone,
                    address: formData.address,
                    academic: {
                        tenth: { board: formData.board10th, percentage: formData.percentage10th },
                        twelfth: { board: formData.board12th, percentage: formData.percentage12th, year: formData.passingYear12th }
                    }
                }
            });
            router.push("/dashboard");
        } catch (error) {
            console.error("Submission failed", error);
        } finally {
            setLoading(false);
        }
    };

    // Animation Variants
    const slideVariants = {
        enter: (direction: number) => ({ x: direction > 0 ? 50 : -50, opacity: 0 }),
        center: { x: 0, opacity: 1 },
        exit: (direction: number) => ({ x: direction < 0 ? 50 : -50, opacity: 0 }),
    };

    return (
        <div className="max-w-4xl mx-auto p-6 min-h-[80vh] flex flex-col justify-center">
            {/* Progress Stepper */}
            <div className="flex justify-between mb-12 relative px-4">
                <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 dark:bg-white/10 -z-10" />
                {[
                    { id: 1, label: "Program", icon: BookOpen },
                    { id: 2, label: "Personal", icon: User },
                    { id: 3, label: "Academic", icon: GraduationCap },
                    { id: 4, label: "Review", icon: CheckCircle }
                ].map((s) => (
                    <div key={s.id} className="flex flex-col items-center gap-2 bg-background p-2">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 border-2 
                            ${step >= s.id ? "bg-indigo-600 border-indigo-600 text-white shadow-[0_0_15px_rgba(79,70,229,0.5)]" : "bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-400"}`}>
                            <s.icon className="w-5 h-5" />
                        </div>
                        <span className={`text-xs font-semibold ${step >= s.id ? "text-indigo-400" : "text-slate-500"}`}>{s.label}</span>
                    </div>
                ))}
            </div>

            <Card className="glass-panel border-white/10 shadow-2xl overflow-hidden min-h-[500px] flex flex-col">
                <CardHeader className="bg-white/5 border-b border-white/5 pb-6">
                    <CardTitle className="text-2xl font-bold text-white">
                        {step === 1 && "Select Your Program"}
                        {step === 2 && "Personal Details"}
                        {step === 3 && "Academic History"}
                        {step === 4 && "Review Application"}
                    </CardTitle>
                    <CardDescription className="text-slate-400">
                        Please fill in all details accurately.
                    </CardDescription>
                </CardHeader>

                <CardContent className="flex-1 p-8 relative overflow-hidden">
                    <AnimatePresence mode="wait" custom={step}>
                        <motion.div
                            key={step}
                            custom={step}
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.3 }}
                            className="space-y-6"
                        >
                            {/* STEP 1: Program Selection */}
                            {step === 1 && (
                                <div className="grid gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-slate-200">University / Institute</Label>
                                        <Select onValueChange={(val) => updateField("university", val)} defaultValue={formData.university}>
                                            <SelectTrigger className="bg-white/5 border-white/10 text-white h-12">
                                                <SelectValue placeholder="Select Institute" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="IIT Bombay">IIT Bombay</SelectItem>
                                                <SelectItem value="IIT Delhi">IIT Delhi</SelectItem>
                                                <SelectItem value="IIT Madras">IIT Madras</SelectItem>
                                                <SelectItem value="BITS Pilani">BITS Pilani</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-slate-200">Target Program</Label>
                                        <Select onValueChange={(val) => updateField("program", val)} defaultValue={formData.program}>
                                            <SelectTrigger className="bg-white/5 border-white/10 text-white h-12">
                                                <SelectValue placeholder="Select Program" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="B.Tech Computer Science">B.Tech Computer Science</SelectItem>
                                                <SelectItem value="M.Tech AI & Data Science">M.Tech AI & Data Science</SelectItem>
                                                <SelectItem value="MBA">MBA</SelectItem>
                                                <SelectItem value="PhD Research">PhD Research</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            )}

                            {/* STEP 2: Personal Details */}
                            {step === 2 && (
                                <div className="grid gap-6 md:grid-cols-2">
                                    <div className="space-y-2 md:col-span-2">
                                        <Label className="text-slate-200">Full Name</Label>
                                        <Input value={formData.fullName} onChange={(e) => updateField("fullName", e.target.value)} className="bg-white/5 border-white/10 text-white h-12" placeholder="As per official documents" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-slate-200">Date of Birth</Label>
                                        <Input type="date" value={formData.dob} onChange={(e) => updateField("dob", e.target.value)} className="bg-white/5 border-white/10 text-white h-12" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-slate-200">Gender</Label>
                                        <Select onValueChange={(val) => updateField("gender", val)} defaultValue={formData.gender}>
                                            <SelectTrigger className="bg-white/5 border-white/10 text-white h-12">
                                                <SelectValue placeholder="Select Gender" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Male">Male</SelectItem>
                                                <SelectItem value="Female">Female</SelectItem>
                                                <SelectItem value="Other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2 md:col-span-2">
                                        <Label className="text-slate-200">Phone Number</Label>
                                        <Input value={formData.phone} onChange={(e) => updateField("phone", e.target.value)} className="bg-white/5 border-white/10 text-white h-12" placeholder="+91 98765 43210" />
                                    </div>
                                    <div className="space-y-2 md:col-span-2">
                                        <Label className="text-slate-200">Address</Label>
                                        <Input value={formData.address} onChange={(e) => updateField("address", e.target.value)} className="bg-white/5 border-white/10 text-white h-12" placeholder="Permanent Residence Address" />
                                    </div>
                                </div>
                            )}

                            {/* STEP 3: Academic History */}
                            {step === 3 && (
                                <div className="grid gap-6">
                                    <div className="p-4 rounded-lg bg-white/5 border border-white/10 space-y-4">
                                        <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2"><BookOpen className="w-4 h-4 text-indigo-400" /> Class 10th Details</h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label className="text-slate-300">Board</Label>
                                                <Input value={formData.board10th} onChange={(e) => updateField("board10th", e.target.value)} className="bg-black/20 border-white/10 text-white" placeholder="CBSE / ICSE" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-slate-300">Percentage / CGPA</Label>
                                                <Input value={formData.percentage10th} onChange={(e) => updateField("percentage10th", e.target.value)} className="bg-black/20 border-white/10 text-white" placeholder="95.5%" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-4 rounded-lg bg-white/5 border border-white/10 space-y-4">
                                        <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2"><GraduationCap className="w-4 h-4 text-indigo-400" /> Class 12th Details</h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label className="text-slate-300">Board</Label>
                                                <Input value={formData.board12th} onChange={(e) => updateField("board12th", e.target.value)} className="bg-black/20 border-white/10 text-white" placeholder="CBSE / State" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-slate-300">Passing Year</Label>
                                                <Input value={formData.passingYear12th} onChange={(e) => updateField("passingYear12th", e.target.value)} className="bg-black/20 border-white/10 text-white" placeholder="2023" />
                                            </div>
                                            <div className="space-y-2 col-span-2">
                                                <Label className="text-slate-300">Percentage / CGPA</Label>
                                                <Input value={formData.percentage12th} onChange={(e) => updateField("percentage12th", e.target.value)} className="bg-black/20 border-white/10 text-white" placeholder="88.2%" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* STEP 4: Review */}
                            {step === 4 && (
                                <div className="space-y-6">
                                    <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-lg flex items-start gap-3">
                                        <CheckCircle className="w-5 h-5 text-emerald-400 mt-0.5" />
                                        <div>
                                            <h4 className="text-emerald-400 font-semibold">Ready to Submit?</h4>
                                            <p className="text-emerald-500/70 text-sm">Please review your details carefully. You can move back to edit if needed.</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex justify-between p-3 border-b border-white/10">
                                            <span className="text-slate-400">Program</span>
                                            <span className="text-white font-medium text-right">{formData.university} - {formData.program}</span>
                                        </div>
                                        <div className="flex justify-between p-3 border-b border-white/10">
                                            <span className="text-slate-400">Applicant</span>
                                            <span className="text-white font-medium">{formData.fullName}</span>
                                        </div>
                                        <div className="flex justify-between p-3 border-b border-white/10">
                                            <span className="text-slate-400">Contact</span>
                                            <span className="text-white font-medium">{formData.phone}</span>
                                        </div>
                                        <div className="flex justify-between p-3 border-b border-white/10">
                                            <span className="text-slate-400">Academics</span>
                                            <span className="text-white font-medium text-right">10th: {formData.percentage10th} | 12th: {formData.percentage12th}</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </CardContent>

                <CardFooter className="flex justify-between bg-white/5 border-t border-white/5 p-6">
                    <Button
                        variant="outline"
                        onClick={prevStep}
                        disabled={step === 1}
                        className="border-white/10 text-slate-300 hover:bg-white/5 hover:text-white"
                    >
                        <ChevronLeft className="w-4 h-4 mr-2" /> Previous
                    </Button>

                    {step < 4 ? (
                        <Button
                            onClick={nextStep}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white"
                        >
                            Next Step <ChevronRight className="w-4 h-4 ml-2" />
                        </Button>
                    ) : (
                        <Button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-all"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                            Submit Application
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
}
