import { AudioWaveform, FileText, Heading, Sparkles, BrainCircuit } from "lucide-react";

export const AGENTS = [
  {
    id: "ingest",
    code: "AGENT 01",
    short: "Input",
    label: "Input Processing",
    description: "Acquiring and preparing source audio.",
    icon: AudioWaveform,
  },
  {
    id: "transcription",
    code: "AGENT 02",
    short: "Transcribe",
    label: "Transcription Agent",
    description: "Converting speech into searchable text.",
    icon: FileText,
  },
  {
    id: "title",
    code: "AGENT 03",
    short: "Title",
    label: "Title Agent",
    description: "Generating a concise title from the transcript.",
    icon: Heading,
  },
  {
    id: "summary",
    code: "AGENT 04",
    short: "Summary",
    label: "Summary Agent",
    description: "Condensing the transcript into a professional summary.",
    icon: Sparkles,
  },
  {
    id: "rag",
    code: "AGENT 05",
    short: "Knowledge",
    label: "Knowledge Agent",
    description: "Building a semantic knowledge index from the transcript.",
    icon: BrainCircuit,
  },
];
