"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "Who is eligible to register as a blood donor?",
    answer:
      "Healthy adults aged 18–60 weighing at least 50 kg can donate blood. Always consult a healthcare professional at the hospital or blood bank for personal medical screening.",
  },
  {
    question: "How often can a donor safely donate blood?",
    answer:
      "Most whole-blood donors can donate safely every 3 to 4 months (90–120 days). Your dashboard tracks your requests and donation status clearly.",
  },
  {
    question: "How do emergency blood donation requests work?",
    answer:
      "Active registered users can submit a request with hospital name, blood group, district, upazila, and date/time. Verified donors can view pending requests and confirm their willingness to donate.",
  },
  {
    question: "What do the Pending, In Progress, and Done statuses mean?",
    answer:
      "Pending means a donor is still needed. Once a donor confirms, it moves to In Progress with donor contact details. After donation finishes, the requester marks it Done (green badge).",
  },
  {
    question: "Is there any fee to request or find blood donors?",
    answer:
      "No. Searching donors and requesting blood is 100% free. Optional community funding helps keep the platform running smoothly.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto mt-10 max-w-[632px] md:mt-12">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question} className="border-b border-zinc-200 py-6">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
              aria-expanded={isOpen}
            >
              <h3 className="text-sm leading-5 font-medium text-zinc-700">
                {item.question}
              </h3>
              <ChevronDown
                className={`size-[18px] shrink-0 text-zinc-500 transition-transform duration-300 ${
                  isOpen ? "rotate-180 text-rose-600" : ""
                }`}
              />
            </button>
            {isOpen && (
              <p className="pt-4 text-sm/6 text-zinc-500">{item.answer}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
