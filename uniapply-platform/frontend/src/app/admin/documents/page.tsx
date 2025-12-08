'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog"
import { Plus, Trash2 } from 'lucide-react';

interface Field {
    key: string;
    label: string;
    type: string;
}

interface DocumentConfig {
    id: string;
    type: string;
    description: string;
    fields: Field[];
}

export default function DocumentConfigPage() {
    const [configs, setConfigs] = useState<DocumentConfig[]>([]);
    const [isOpen, setIsOpen] = useState(false);

    // New Config Form State
    const [newType, setNewType] = useState('');
    const [newDesc, setNewDesc] = useState('');
    const [newFields, setNewFields] = useState<Field[]>([{ key: '', label: '', type: 'text' }]);

    useEffect(() => {
        fetchConfigs();
    }, []);

    const fetchConfigs = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/documents/config', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setConfigs(res.data);
        } catch (error) {
            console.error("Failed to fetch configs", error);
        }
    };

    const handleAddField = () => {
        setNewFields([...newFields, { key: '', label: '', type: 'text' }]);
    };

    const handleRemoveField = (index: number) => {
        const fields = [...newFields];
        fields.splice(index, 1);
        setNewFields(fields);
    };

    const handleFieldChange = (index: number, key: keyof Field, value: string) => {
        const fields = [...newFields];
        fields[index][key] = value;
        setNewFields(fields);
    };

    const handleSubmit = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/documents/config', {
                type: newType,
                description: newDesc,
                fields: newFields
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsOpen(false);
            setNewType('');
            setNewDesc('');
            setNewFields([{ key: '', label: '', type: 'text' }]);
            fetchConfigs();
        } catch (error) {
            console.error("Failed to create config", error);
        }
    };

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Document Configuration</h1>
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Add Document Type
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[600px]">
                        <DialogHeader>
                            <DialogTitle>Add New Document Type</DialogTitle>
                            <DialogDescription>
                                Define a new document type and the fields to extract.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="type">Document Type (e.g., PASSPORT)</Label>
                                <Input id="type" value={newType} onChange={(e) => setNewType(e.target.value)} placeholder="PASSPORT" />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="desc">Description</Label>
                                <Input id="desc" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Valid Passport for ID proof" />
                            </div>

                            <div className="space-y-2">
                                <Label>Fields to Extract</Label>
                                {newFields.map((field, index) => (
                                    <div key={index} className="flex gap-2 items-end">
                                        <div className="grid gap-1 flex-1">
                                            <Label className="text-xs">Key (API)</Label>
                                            <Input value={field.key} onChange={(e) => handleFieldChange(index, 'key', e.target.value)} placeholder="passport_no" />
                                        </div>
                                        <div className="grid gap-1 flex-1">
                                            <Label className="text-xs">Label (UI)</Label>
                                            <Input value={field.label} onChange={(e) => handleFieldChange(index, 'label', e.target.value)} placeholder="Passport Number" />
                                        </div>
                                        <Button variant="ghost" size="icon" onClick={() => handleRemoveField(index)}>
                                            <Trash2 className="h-4 w-4 text-red-500" />
                                        </Button>
                                    </div>
                                ))}
                                <Button variant="outline" size="sm" onClick={handleAddField} className="w-full mt-2">
                                    <Plus className="mr-2 h-4 w-4" /> Add Field
                                </Button>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={handleSubmit}>Save Configuration</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {configs.map((config) => (
                    <Card key={config.id}>
                        <CardHeader>
                            <CardTitle>{config.type}</CardTitle>
                            <CardDescription>{config.description}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <h4 className="text-sm font-semibold mb-2">Extracted Fields:</h4>
                            <ul className="list-disc list-inside text-sm text-gray-600">
                                {config.fields.map((f, i) => (
                                    <li key={i}>{f.label} <span className="text-xs text-gray-400">({f.key})</span></li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
