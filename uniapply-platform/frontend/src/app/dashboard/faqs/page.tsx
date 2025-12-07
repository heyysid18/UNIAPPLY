"use client";

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

export default function FAQsPage() {
    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-slate-100 mb-8">Frequently Asked Questions</h1>

            <Accordion type="single" collapsible className="w-full space-y-4">
                <AccordionItem value="item-1" className="bg-white/5 px-4 rounded-lg border border-white/10">
                    <AccordionTrigger className="text-lg font-medium">How do I track my application status?</AccordionTrigger>
                    <AccordionContent className="text-slate-400">
                        You can track your application status directly from the Dashboard or the "My Applications" page. The status timeline updates in real-time as your application moves through the review process.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-2" className="bg-white/5 px-4 rounded-lg border border-white/10">
                    <AccordionTrigger className="text-lg font-medium">What documents are required?</AccordionTrigger>
                    <AccordionContent className="text-slate-600">
                        Typically, you will need your high school transcripts, a valid government ID (Passport/National ID), and sometimes a Statement of Purpose. The specific requirements are listed when you start a new application.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-3" className="bg-white/5 px-4 rounded-lg border border-white/10">
                    <AccordionTrigger className="text-lg font-medium">How can I pay my application fees?</AccordionTrigger>
                    <AccordionContent className="text-slate-600">
                        Go to the "Payments" section in the sidebar. You can view pending fees and pay using your credit/debit card or net banking.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-4" className="bg-white/5 px-4 rounded-lg border border-white/10">
                    <AccordionTrigger className="text-lg font-medium">Can I update my documents after submission?</AccordionTrigger>
                    <AccordionContent className="text-slate-600">
                        If your application is in "Under Review", you cannot modify documents. However, if an admin raises an issue (status: "Action Required"), you will be able to re-upload the specific document.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-5" className="bg-white/5 px-4 rounded-lg border border-white/10">
                    <AccordionTrigger className="text-lg font-medium">How do I contact support?</AccordionTrigger>
                    <AccordionContent className="text-slate-600">
                        You can raise a support ticket from the "Support" page in the dashboard. Our team will get back to you within 24-48 hours.
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
