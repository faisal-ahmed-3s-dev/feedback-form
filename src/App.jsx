import React, { useMemo, useState } from "react";
// Modern layout: content + sticky summary sidebar (desktop), polished cards, anchors, tooltips, and refined micro‑interactions.
// Requirements: shadcn/ui + lucide-react installed and shadcn components available under @/components/ui/*

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";

import {
  User,
  Store,
  Utensils,
  Home,
  MessageSquare,
  Rocket,
  Zap,
  Clock,
  Hourglass,
  ThumbsUp,
  ThumbsDown,
  Star as StarIcon,
  CheckCircle2,
  Circle,
  ArrowUp,
} from "lucide-react";

/* ========= SCHEMA ========= */
const FEEDBACK_STEPS = [
  {
    id: "customer-info",
    title: "Your Info",
    icon: User,
    description: "Tell us about yourself",
    fields: [
      { id: "name", type: "text", label: "Full Name", required: true, placeholder: "Enter your name" },
      { id: "email", type: "email", label: "Email", required: true, placeholder: "your@email.com" },
      { id: "phone", type: "tel", label: "Phone (Optional)", placeholder: "+1 (555) 123-4567" },
    ],
  },
  {
    id: "service",
    title: "Service",
    icon: Store,
    description: "Rate our service quality",
    fields: [
      { id: "overall-service", type: "rating", label: "Overall Service", required: true, maxRating: 5 },
      {
        id: "wait-time",
        type: "radio",
        label: "Wait time was...",
        required: true,
        options: [
          { value: "excellent", label: "Very Quick (0-5 min)", icon: Rocket },
          { value: "good", label: "Quick (5-15 min)", icon: Zap },
          { value: "fair", label: "Moderate (15-30 min)", icon: Clock },
          { value: "poor", label: "Too Long (30+ min)", icon: Hourglass },
        ],
      },
      {
        id: "staff-qualities",
        type: "checkbox",
        label: "Our staff was...",
        options: [
          { value: "friendly", label: "Friendly" },
          { value: "helpful", label: "Helpful" },
          { value: "knowledgeable", label: "Knowledgeable" },
          { value: "attentive", label: "Attentive" },
        ],
      },
    ],
  },
  {
    id: "food",
    title: "Food",
    icon: Utensils,
    description: "How was your meal?",
    fields: [
      { id: "food-overall", type: "rating", label: "Overall Food Quality", required: true, maxRating: 5 },
      { id: "taste", type: "rating", label: "Taste", required: true, maxRating: 5 },
      {
        id: "food-temperature",
        type: "radio",
        label: "Food temperature was...",
        required: true,
        options: [
          { value: "perfect", label: "Perfect", icon: Rocket },
          { value: "warm", label: "Warm", icon: Zap },
          { value: "cold", label: "Cold", icon: Hourglass },
        ],
      },
      { id: "portion-satisfied", type: "yes-no", label: "Happy with portion size?", required: true },
    ],
  },
  {
    id: "atmosphere",
    title: "Atmosphere",
    icon: Home,
    description: "Rate the ambiance",
    fields: [
      { id: "cleanliness", type: "rating", label: "Cleanliness", required: true, maxRating: 5 },
      { id: "atmosphere", type: "rating", label: "Atmosphere", required: true, maxRating: 5 },
      {
        id: "noise-level",
        type: "select",
        label: "Noise Level",
        required: true,
        options: [
          { value: "quiet", label: "Quiet & Peaceful" },
          { value: "comfortable", label: "Comfortable" },
          { value: "lively", label: "Lively" },
          { value: "too-loud", label: "Too Loud" },
        ],
      },
    ],
  },
  {
    id: "final",
    title: "Final Thoughts",
    icon: MessageSquare,
    description: "Last few questions",
    fields: [
      { id: "value-rating", type: "rating", label: "Value for Money", required: true, maxRating: 5 },
      { id: "recommend", type: "yes-no", label: "Would you recommend us?", required: true },
      {
        id: "return-likelihood",
        type: "radio",
        label: "Will you visit again?",
        required: true,
        options: [
          { value: "definitely", label: "Definitely!", icon: Rocket },
          { value: "probably", label: "Probably", icon: Zap },
          { value: "maybe", label: "Maybe", icon: Clock },
          { value: "unlikely", label: "Unlikely", icon: Hourglass },
        ],
      },
      {
        id: "comments",
        type: "textarea",
        label: "Additional Comments (Optional)",
        placeholder: "Share any specific feedback, compliments, or suggestions...",
        maxLength: 300,
      },
    ],
  },
];

/* ========= UTIL ========= */
const ALL_FIELDS = FEEDBACK_STEPS.flatMap((s) => s.fields);
const REQUIRED_FIELD_IDS = ALL_FIELDS.filter((f) => f.required).map((f) => f.id);

const getIsFilled = (field, formData) => {
  const v = formData[field.id];
  if (field.required) {
    if (field.type === "checkbox") return Array.isArray(v) && v.length > 0;
    if (field.type === "rating") return typeof v === "number" && v > 0;
    return Boolean(v) && (typeof v === "string" ? v.trim().length > 0 : true);
  }
  return true;
};

/* ========= APP ========= */
export default function App() {
  const [formData, setFormData] = useState({});
  const [toast, setToast] = useState("");

  const requiredCompleted = useMemo(
    () =>
      REQUIRED_FIELD_IDS.filter((id) => {
        const def = ALL_FIELDS.find((f) => f.id === id);
        return getIsFilled(def, formData);
      }).length,
    [formData]
  );

  const progress = Math.round((requiredCompleted / REQUIRED_FIELD_IDS.length) * 100);

  const setField = (id, value) => setFormData((prev) => ({ ...prev, [id]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (progress < 100) return;
    console.log("Submitted payload:", formData);
    setToast("Thanks! Your feedback helps us improve.");
    setTimeout(() => setToast(""), 3000);
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background">
        {/* HERO HEADER */}
        <header className="sticky top-0 z-40 border-b bg-background/70 backdrop-blur supports-[backdrop-filter]:bg-background/50">
          <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white font-bold grid place-items-center shadow-sm">
                TB
              </div>
              <div>
                <h1 className="text-lg font-semibold tracking-tight">TasteBuds</h1>
                <p className="text-xs text-muted-foreground">Customer Feedback</p>
              </div>
            </div>

            <div className="w-64 hidden sm:block">
              <Progress value={progress} className="h-2" />
              <div className="flex justify-between text-[11px] mt-1 text-muted-foreground">
                <span>{progress}% complete</span>
                <span>{REQUIRED_FIELD_IDS.length - requiredCompleted} left</span>
              </div>
            </div>
          </div>
        </header>

        {/* MAIN GRID */}
        <main className="mx-auto max-w-6xl mt-4 px-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* FORM COLUMN */}
          <section className="lg:col-span-8 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {FEEDBACK_STEPS.map((section) => (
                <SectionCard
                  key={section.id}
                  section={section}
                  formData={formData}
                  setField={setField}
                />
              ))}

              {/* Spacer for sticky bar */}
              <div className="h-24" />
            </form>
          </section>

          {/* SUMMARY SIDEBAR */}
          <aside className="hidden lg:block lg:col-span-4">
            <Card className="sticky top-20 border overflow-hidden">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Your Progress</CardTitle>
                <CardDescription>Quick view of required items</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="p-4">
                  <Progress value={progress} className="h-2" />
                  <div className="flex justify-between text-xs mt-2 text-muted-foreground">
                    <span>{progress}%</span>
                    <span>{REQUIRED_FIELD_IDS.length - requiredCompleted} required left</span>
                  </div>
                </div>
                <Separator />
                <ScrollArea className="max-h-[340px]">
                  <nav className="p-2">
                    {FEEDBACK_STEPS.map((s) => (
                      <a key={s.id} href={`#${s.id}`} className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-muted">
                        <span className="text-muted-foreground">
                          {React.createElement(s.icon, { size: 18 })}
                        </span>
                        <div className="flex-1">
                          <div className="text-sm font-medium">{s.title}</div>
                          <div className="text-[11px] text-muted-foreground truncate">{s.description}</div>
                        </div>
                        {sectionDone(s, formData) ? (
                          <CheckCircle2 className="text-emerald-500" size={18} />
                        ) : (
                          <Circle className="text-muted-foreground" size={18} />
                        )}
                      </a>
                    ))}
                  </nav>
                </ScrollArea>
                <Separator />
                <div className="p-4">
                  <Button className="w-full" size="lg" disabled={progress < 100} onClick={handleSubmit}>
                    🎉 Submit Feedback
                  </Button>
                </div>
              </CardContent>
            </Card>
          </aside>
        </main>

        {/* STICKY SUBMIT BAR (MOBILE) */}
        <div className="fixed bottom-4 inset-x-0 px-4 lg:hidden">
          <div className="mx-auto max-w-6xl rounded-2xl border bg-background/90 backdrop-blur shadow-lg p-3">
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <Progress value={progress} className="h-2" />
                <div className="flex justify-between text-[11px] mt-1 text-muted-foreground">
                  <span>{progress}%</span>
                  <span>{REQUIRED_FIELD_IDS.length - requiredCompleted} left</span>
                </div>
              </div>
              <Button size="lg" disabled={progress < 100} onClick={handleSubmit}>
                Submit
              </Button>
            </div>
          </div>
        </div>

        {/* FLOATING BACK-TO-TOP */}
        <a href="#customer-info" className="group fixed bottom-4 right-4 hidden lg:flex items-center gap-2 rounded-full border bg-background/90 backdrop-blur px-4 py-2 shadow-md hover:shadow-lg">
          <ArrowUp className="size-4" />
          <span className="text-sm">Top</span>
        </a>

        {/* TOAST */}
        {toast && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-foreground text-background px-4 py-2 rounded-md shadow-lg z-50 text-sm">
            {toast}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}

/* ========= SUB-COMPONENTS ========= */
function SectionCard({ section, formData, setField }) {
  return (
    <Card id={section.id} className="border shadow-sm overflow-hidden">
      <CardHeader className="">
        <div className="flex items-start gap-3">
          <span className="p-2 rounded-lg bg-background text-muted-foreground border">
            {React.createElement(section.icon, { size: 20 })}
          </span>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base tracking-tight">{section.title}</CardTitle>
              <Badge variant="secondary" className="text-[11px]">
                {section.fields.filter((f) => f.required).length} required
              </Badge>
            </div>
            <CardDescription className="mt-1">{section.description}</CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {section.fields.map((field) => (
          <FieldBlock
            key={field.id}
            field={field}
            value={formData[field.id]}
            onChange={(v) => setField(field.id, v)}
          />
        ))}
      </CardContent>
    </Card>
  );
}

function FieldBlock({ field, value, onChange }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">
        {field.label} {field.required && <span className="text-red-500">*</span>}
      </label>
      <DynamicField field={field} value={value} onChange={onChange} />
    </div>
  );
}

function DynamicField({ field, value, onChange }) {
  const [hover, setHover] = useState(0);

  switch (field.type) {
    case "text":
    case "email":
    case "tel":
      return (
        <Input
          type={field.type}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
        />
      );

    case "textarea":
      return (
        <div className="space-y-1">
          <Textarea
            rows={3}
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            maxLength={field.maxLength}
          />
          {field.maxLength && (
            <div className="text-xs text-muted-foreground text-right">
              {(value || "").length}/{field.maxLength}
            </div>
          )}
        </div>
      );

    case "rating": {
      const max = field.maxRating || 5;
      const currentRating = hover || value || 0;
      const ratingLabels = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];
      return (
        <div>
          <div className="flex items-center gap-2 mb-1">
            {Array.from({ length: max }, (_, i) => i + 1).map((n) => {
              const active = n <= currentRating;
              return (
                <Tooltip key={n}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-label={`Rate ${n} out of ${max}`}
                      className={`size-10 rounded-md border transition-all grid place-items-center ${
                        active ? "bg-amber-50 border-amber-300" : "bg-muted border-border hover:bg-muted/60"
                      }`}
                      onClick={() => onChange(n)}
                      onMouseEnter={() => setHover(n)}
                      onMouseLeave={() => setHover(0)}
                    >
                      <StarIcon
                        className={active ? "fill-amber-400 stroke-amber-400" : "stroke-muted-foreground"}
                        size={18}
                      />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">
                    {ratingLabels[n] || ""}
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
          <div className="text-sm text-muted-foreground">
            {currentRating > 0 ? ratingLabels[currentRating] : "Tap to rate"}
          </div>
        </div>
      );
    }

    case "radio":
      return (
        <RadioGroup value={value} onValueChange={onChange} className="space-y-2">
          {field.options?.map((opt) => (
            <label
              key={opt.value}
              className={`flex items-center gap-3 rounded-md border p-3 transition-colors ${
                value === opt.value ? "border-primary bg-primary/5" : "hover:bg-muted"
              }`}
            >
              <RadioGroupItem value={opt.value} id={`${field.id}-${opt.value}`} />
              {opt.icon && React.createElement(opt.icon, { size: 18, className: "text-muted-foreground" })}
              <span className="text-sm">{opt.label}</span>
            </label>
          ))}
        </RadioGroup>
      );

    case "checkbox": {
      const selected = Array.isArray(value) ? value : [];
      const toggle = (v) => (selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
      return (
        <div className="space-y-2">
          {field.options?.map((opt) => {
            const checked = selected.includes(opt.value);
            return (
              <label
                key={opt.value}
                className={`flex items-center gap-3 rounded-md border p-3 transition-colors ${
                  checked ? "border-emerald-500 bg-emerald-50" : "hover:bg-muted"
                }`}
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => onChange(toggle(opt.value))}
                  id={`${field.id}-${opt.value}`}
                />
                <span className="text-sm">{opt.label}</span>
              </label>
            );
          })}
        </div>
      );
    }

    case "yes-no":
      return (
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: "yes", label: "Yes", icon: ThumbsUp },
            { value: "no", label: "No", icon: ThumbsDown },
          ].map((opt) => {
            const active = value === opt.value;
            return (
              <Button
                type="button"
                key={opt.value}
                variant={active ? "default" : "outline"}
                className={`h-11 w-full justify-center ${active ? "" : "bg-background"}`}
                onClick={() => onChange(opt.value)}
              >
                {React.createElement(opt.icon, { size: 18, className: "mr-2" })}
                {opt.label}
              </Button>
            );
          })}
        </div>
      );

    case "select":
      return (
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger>
            <SelectValue placeholder="Choose an option..." />
          </SelectTrigger>
          <SelectContent>
            {field.options?.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );

    default:
      return null;
  }
}

/* ========= HELPERS ========= */
function sectionDone(section, formData) {
  const req = section.fields.filter((f) => f.required);
  return req.every((f) => {
    const v = formData[f.id];
    if (f.type === "checkbox") return Array.isArray(v) && v.length > 0;
    if (f.type === "rating") return typeof v === "number" && v > 0;
    return Boolean(v) && (typeof v === "string" ? v.trim().length > 0 : true);
  });
}
