"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { AiPrompt } from "@/types";

interface Props {
  prompt: AiPrompt;
  onAnswer: (answer: string) => void;
}

export function AiPromptCard({ prompt, onAnswer }: Props) {
  const [selected, setSelected] = useState<string>("");
  const [multiSelected, setMultiSelected] = useState<string[]>([]);
  const [textInput, setTextInput] = useState("");
  const [numberInput, setNumberInput] = useState("");

  const handleSubmit = () => {
    let answer = "";
    switch (prompt.inputType) {
      case "single_select":
        answer = selected;
        break;
      case "multi_select":
        answer = multiSelected.join(", ");
        break;
      case "number":
        answer = numberInput;
        break;
      case "text":
      case "date_range":
        answer = textInput;
        break;
    }
    if (answer.trim()) onAnswer(answer);
  };

  const toggleMulti = (value: string) => {
    setMultiSelected((prev) =>
      prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value]
    );
  };

  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <p className="font-medium text-base">{prompt.question}</p>

        {prompt.inputType === "single_select" && (
          <RadioGroup value={selected} onValueChange={setSelected} className="space-y-2">
            {prompt.options.map((opt) => (
              <div
                key={opt.value}
                className={cn(
                  "flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors",
                  selected === opt.value
                    ? "border-lavender-400 bg-lavender-50 dark:bg-lavender-900/30"
                    : "border-border hover:border-lavender-200"
                )}
                onClick={() => setSelected(opt.value)}
              >
                <RadioGroupItem value={opt.value} id={`opt-${opt.value}`} />
                <Label htmlFor={`opt-${opt.value}`} className="cursor-pointer flex-1">
                  {opt.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        )}

        {prompt.inputType === "multi_select" && (
          <div className="flex flex-wrap gap-2">
            {prompt.options.map((opt) => {
              const checked = multiSelected.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  onClick={() => toggleMulti(opt.value)}
                  className={cn(
                    "flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors",
                    checked
                      ? "border-lavender-400 bg-lavender-50 text-lavender-700 dark:bg-lavender-900/30 dark:text-lavender-300"
                      : "border-border hover:border-lavender-200"
                  )}
                >
                  <Checkbox checked={checked} className="h-3.5 w-3.5" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}

        {prompt.inputType === "number" && (
          <Input
            type="number"
            min={1}
            value={numberInput}
            onChange={(e) => setNumberInput(e.target.value)}
            placeholder="Enter a number"
            className="max-w-[200px]"
          />
        )}

        {(prompt.inputType === "text" || prompt.inputType === "date_range") && (
          <Input
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={prompt.inputType === "date_range" ? "e.g., April 15-20, 2026" : "Type your answer..."}
          />
        )}

        <Button onClick={handleSubmit} className="w-full sm:w-auto">
          Continue
        </Button>
      </CardContent>
    </Card>
  );
}
