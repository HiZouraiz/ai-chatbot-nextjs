"use client";

import { useState, useRef, useEffect } from "react";
import { useChatStore } from "@/stores/useChatStore";
import { supportedModels, getModelsByProvider } from "@/lib/ai-providers";
import { ChevronDown, Check, Cpu } from "lucide-react";

export function ModelSelector() {
  const { selectedModel, setModel } = useChatStore();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentModel = supportedModels.find((m) => m.id === selectedModel);
  const groupedModels = getModelsByProvider();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const providerLabels: Record<string, string> = {
    openai: "OpenAI",
    anthropic: "Anthropic",
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border border-chat-border hover:bg-chat-hover transition-colors"
      >
        <Cpu className="w-4 h-4 text-gray-500" />
        <span className="truncate max-w-[120px]">
          {currentModel?.name || "Select Model"}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-gray-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1 z-50 w-72 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-chat-border overflow-hidden">
          {Object.entries(groupedModels).map(([provider, models]) => (
            <div key={provider}>
              <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-gray-900/50">
                {providerLabels[provider] || provider}
              </div>
              {models.map((model) => (
                <button
                  key={model.id}
                  onClick={() => {
                    setModel(model.id);
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-3 w-full px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium">{model.name}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      {model.description}
                    </p>
                  </div>
                  {selectedModel === model.id && (
                    <Check className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
