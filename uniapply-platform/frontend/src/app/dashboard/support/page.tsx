"use client";

import { useState, useEffect } from "react";
import { ticketAPI } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Plus, Search, Loader2, AlertCircle } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";

export default function SupportPage() {
    const [tickets, setTickets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const [newTicket, setNewTicket] = useState({
        subject: "",
        category: "General",
        priority: "Medium",
        message: ""
    });

    const fetchTickets = async () => {
        try {
            const { data } = await ticketAPI.getAll();
            setTickets(data);
        } catch (error) {
            console.error("Failed to fetch tickets", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, []);

    const handleCreateTicket = async () => {
        setSubmitting(true);
        try {
            await ticketAPI.create(newTicket);
            setIsDialogOpen(false);
            setNewTicket({ subject: "", category: "General", priority: "Medium", message: "" });
            fetchTickets();
        } catch (error) {
            console.error("Failed to create ticket", error);
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const styles = {
            Open: "bg-emerald-500/20 text-emerald-400 border-emerald-500/20",
            "In Progress": "bg-blue-500/20 text-blue-400 border-blue-500/20",
            Closed: "bg-slate-500/20 text-slate-400 border-slate-500/20",
        };
        return (
            <Badge variant="outline" className={styles[status as keyof typeof styles] || "bg-slate-500/20"}>
                {status}
            </Badge>
        );
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'High': return 'text-red-400';
            case 'Medium': return 'text-amber-400';
            case 'Low': return 'text-emerald-400';
            default: return 'text-slate-400';
        }
    };

    const filteredTickets = tickets.filter(ticket =>
        ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.id.includes(searchQuery)
    );

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-100 tracking-tight">Support Center</h1>
                    <p className="text-slate-400 mt-1">Get help with your application or technical issues.</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20 transition-all hover:scale-[1.02]">
                            <Plus className="w-4 h-4 mr-2" /> New Ticket
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="glass-panel border-white/10 text-slate-100 sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>Create Support Ticket</DialogTitle>
                            <DialogDescription className="text-slate-400">
                                Describe your issue in detail. Our team typically responds within 24 hours.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label className="text-slate-200">Subject</Label>
                                <Input
                                    placeholder="Brief summary of the issue"
                                    className="bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-indigo-500/50"
                                    value={newTicket.subject}
                                    onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-slate-200">Category</Label>
                                    <Select
                                        value={newTicket.category}
                                        onValueChange={(val) => setNewTicket({ ...newTicket, category: val })}
                                    >
                                        <SelectTrigger className="bg-white/5 border-white/10 text-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-slate-900 border-white/10 text-slate-200">
                                            <SelectItem value="General">General Inquiry</SelectItem>
                                            <SelectItem value="Technical">Technical Issue</SelectItem>
                                            <SelectItem value="Application">Application Help</SelectItem>
                                            <SelectItem value="Payment">Payment Issue</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-slate-200">Priority</Label>
                                    <Select
                                        value={newTicket.priority}
                                        onValueChange={(val) => setNewTicket({ ...newTicket, priority: val })}
                                    >
                                        <SelectTrigger className="bg-white/5 border-white/10 text-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-slate-900 border-white/10 text-slate-200">
                                            <SelectItem value="Low">Low</SelectItem>
                                            <SelectItem value="Medium">Medium</SelectItem>
                                            <SelectItem value="High">High</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-slate-200">Description</Label>
                                <Textarea
                                    placeholder="Provide detailed information about your request..."
                                    className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-indigo-500/50"
                                    value={newTicket.message}
                                    onChange={(e) => setNewTicket({ ...newTicket, message: e.target.value })}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="text-slate-400 hover:text-white hover:bg-white/10">Cancel</Button>
                            <Button
                                onClick={handleCreateTicket}
                                disabled={submitting || !newTicket.subject || !newTicket.message}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white"
                            >
                                {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                Submit Ticket
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Search and Filter Bar */}
            <div className="flex items-center space-x-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <Input
                        placeholder="Search tickets..."
                        className="pl-9 bg-white/5 border-white/10 text-slate-200 placeholder:text-slate-500 focus:border-indigo-500/50 rounded-full"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* Tickets List */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                </div>
            ) : filteredTickets.length > 0 ? (
                <div className="grid gap-4">
                    {filteredTickets.map((ticket, index) => (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            key={ticket.id}
                        >
                            <Card className="glass-card border-white/5 hover:border-white/10 transition-colors group">
                                <CardContent className="p-6">
                                    <div className="flex items-start justify-between">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-3">
                                                <h3 className="font-semibold text-slate-200 group-hover:text-indigo-400 transition-colors">
                                                    {ticket.subject}
                                                </h3>
                                                {getStatusBadge(ticket.status || 'Open')}
                                            </div>
                                            <p className="text-sm text-slate-400 line-clamp-2">{ticket.description || ticket.message}</p>
                                            <div className="flex items-center gap-4 text-xs text-slate-500 pt-2">
                                                <span>ID: #{ticket.id.slice(0, 8)}</span>
                                                <span>•</span>
                                                <span className={getPriorityColor(ticket.priority)}>{ticket.priority} Priority</span>
                                                <span>•</span>
                                                <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                                                <span>•</span>
                                                <span>{ticket.category}</span>
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="icon" className="text-slate-500 hover:text-white hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <MessageSquare className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 border border-dashed border-white/10 rounded-2xl bg-white/5">
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                        <MessageSquare className="w-8 h-8 text-slate-500" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-300">No tickets found</h3>
                    <p className="text-slate-500 mt-1 max-w-md mx-auto">
                        {searchQuery ? "Try adjusting your search terms." : "You haven't created any support tickets yet. Need help? Create a new ticket above."}
                    </p>
                </div>
            )}
        </div>
    );
}
