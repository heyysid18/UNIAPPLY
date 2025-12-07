"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreditCard, Download, CheckCircle, Clock, AlertTriangle } from "lucide-react";

export default function PaymentsPage() {
    const [loading, setLoading] = useState(false);

    // Mock Data
    const transactions = [
        { id: "TXN-12345", date: "2024-05-15", description: "Application Fee - Computer Science", amount: 2000, status: "SUCCESS" },
        { id: "TXN-67890", date: "2024-05-10", description: "Document Verification Fee", amount: 500, status: "SUCCESS" },
        { id: "TXN-11223", date: "2024-05-01", description: "Late Registration Penalty", amount: 200, status: "FAILED" },
    ];

    const pendingPayments = [
        { id: "PAY-99887", title: "Semester 1 Tuition Fee", amount: 45000, due: "2024-07-01" }
    ];

    const handlePay = () => {
        setLoading(true);
        setTimeout(() => {
            alert("Payment successful! (Mock)");
            setLoading(false);
        }, 1500);
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Payments & Billing</h1>
                <p className="text-slate-500 mt-2">Manage your fees, view transaction history, and download receipts.</p>
            </div>

            {/* Pending Payments Section */}
            {pendingPayments.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {pendingPayments.map((payment) => (
                        <Card key={payment.id} className="border-orange-200 bg-orange-50/50">
                            <CardHeader className="pb-3">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle className="text-lg text-slate-900">{payment.title}</CardTitle>
                                        <CardDescription className="text-orange-700 font-medium mt-1">Due by {new Date(payment.due).toLocaleDateString()}</CardDescription>
                                    </div>
                                    <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-200 border-orange-200">Pending</Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="flex justify-between items-center mt-2">
                                    <div className="text-3xl font-bold text-slate-900">₹{payment.amount.toLocaleString()}</div>
                                    <Button onClick={handlePay} disabled={loading} className="bg-slate-900 hover:bg-slate-800">
                                        {loading ? "Processing..." : "Pay Now"}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Transaction History */}
            <Card>
                <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                    <CardDescription>Records of all your previous payments.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Transaction ID</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Receipt</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.map((txn) => (
                                <TableRow key={txn.id}>
                                    <TableCell className="font-mono text-xs text-slate-500">{txn.id}</TableCell>
                                    <TableCell>{new Date(txn.date).toLocaleDateString()}</TableCell>
                                    <TableCell className="font-medium">{txn.description}</TableCell>
                                    <TableCell>₹{txn.amount.toLocaleString()}</TableCell>
                                    <TableCell>
                                        {txn.status === 'SUCCESS' ? (
                                            <Badge className="bg-green-100 text-green-700 hover:bg-green-200 flex w-fit items-center gap-1">
                                                <CheckCircle className="w-3 h-3" /> Success
                                            </Badge>
                                        ) : (
                                            <Badge className="bg-red-100 text-red-700 hover:bg-red-200 flex w-fit items-center gap-1">
                                                <AlertTriangle className="w-3 h-3" /> Failed
                                            </Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {txn.status === 'SUCCESS' && (
                                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                                <Download className="w-4 h-4 text-slate-400" />
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Payment Methods (Mock) */}
            <Card>
                <CardHeader>
                    <CardTitle>Saved Payment Methods</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-4 p-4 border rounded-lg bg-slate-50 max-w-md">
                        <div className="w-10 h-6 bg-slate-800 rounded flex items-center justify-center text-white text-[10px] font-bold">VISA</div>
                        <div>
                            <p className="text-sm font-medium">Visa ending in 4242</p>
                            <p className="text-xs text-slate-500">Expires 12/28</p>
                        </div>
                        <Button variant="ghost" size="sm" className="ml-auto text-red-600 hover:text-red-700 hover:bg-red-50">Remove</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
