"use client";

import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { 
  Heart, 
  Trash2, 
  ArrowLeft, 
  Globe, 
  Tag, 
  TrendingUp, 
  Layers, 
  CheckCircle,
  HelpCircle, 
  Sparkles, 
  Bookmark, 
  ChevronRight, 
  ChevronDown,
  BookOpen, 
  Activity, 
  AlertTriangle,
  Loader2,
  Code2,
  Printer,
  Columns,
  Rows,
  Play,
  RefreshCw,
  Copy,
  Check
} from "lucide-react";

interface QuestionDetails {
  id: string;
  title: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  category: string;
  topic: string;
  pattern: string;
  conceptsRequired: string[];
  interviewFrequency: number;
  companyTags: string[];
  constraints: string[];
  inputFormat: string;
  outputFormat: string;
  problemStatement: string;
  url: string | null;
  isFavorite: boolean;
  solutions: Array<{
    id: string;
    language: string;
    approach: "BRUTE_FORCE" | "BETTER" | "OPTIMAL";
    code: string;
    comments: string | null;
    explanation: string | null;
    complexity: string | null;
    sampleOutput: string | null;
  }>;
  interviewQAs: Array<{
    id: string;
    q: string;
    a: string;
  }>;
  approaches: Array<{
    id: string;
    type: "BRUTE_FORCE" | "BETTER" | "OPTIMAL";
    logic: string;
    steps: string[];
    advantages: string[];
    limitations: string[];
    timeComplexity: string;
    spaceComplexity: string;
    explanation: string | null;
  }>;
  revisionNotes: Array<{
    id: string;
    keyPattern: string;
    importantFormula: string | null;
    commonMistakes: string[];
    interviewTips: string[];
    memoryTricks: string[];
  }>;
  tags: Array<{ id: string; name: string }>;
}

export default function QuestionDetailPage({ params }: { params: { id: string } }) {
  const { status } = useSession();
  const router = useRouter();
  const [question, setQuestion] = useState<QuestionDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeApproachTab, setActiveApproachTab] = useState<"BRUTE_FORCE" | "BETTER" | "OPTIMAL">("OPTIMAL");
  const [activeCodeLang, setActiveCodeLang] = useState("python");
  const [favLoading, setFavLoading] = useState(false);
  const [generatingLang, setGeneratingLang] = useState(false);
  const [isStacked, setIsStacked] = useState(false);
  const [editedCodes, setEditedCodes] = useState<Record<string, string>>({});
  const [isCopied, setIsCopied] = useState(false);

  const editorRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const handleEditorScroll = () => {
    if (editorRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = editorRef.current.scrollTop;
    }
  };

  const handleCodeChange = (newVal: string) => {
    const key = `${activeCodeLang.toLowerCase()}_${activeApproachTab}`;
    setEditedCodes(prev => ({
      ...prev,
      [key]: newVal
    }));
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const textarea = e.currentTarget;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const val = textarea.value;
      const newVal = val.substring(0, start) + "    " + val.substring(end);
      
      handleCodeChange(newVal);

      // Restore cursor position
      setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.selectionStart = editorRef.current.selectionEnd = start + 4;
        }
      }, 0);
    }
  };

  const handleCopyCode = () => {
    const key = `${activeCodeLang.toLowerCase()}_${activeApproachTab}`;
    const currentCode = editedCodes[key] || "";
    navigator.clipboard.writeText(currentCode);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleResetCode = () => {
    if (!question) return;
    const activeLang = activeCodeLang.toLowerCase();
    const solution = question.solutions.find(s => s.language.toLowerCase() === activeLang && s.approach === activeApproachTab);
    if (solution) {
      const key = `${activeLang}_${activeApproachTab}`;
      setEditedCodes(prev => ({
        ...prev,
        [key]: solution.code
      }));
    }
  };

  const ALL_LANGUAGES = [
    { id: "python", name: "Python 3" },
    { id: "java", name: "Java" },
    { id: "cpp", name: "C++" },
    { id: "c", name: "C" },
    { id: "csharp", name: "C#" },
    { id: "javascript", name: "JavaScript" },
    { id: "typescript", name: "TypeScript" },
    { id: "go", name: "Go" },
    { id: "rust", name: "Rust" },
    { id: "kotlin", name: "Kotlin" },
    { id: "swift", name: "Swift" },
    { id: "ruby", name: "Ruby" },
    { id: "scala", name: "Scala" },
    { id: "php", name: "PHP" },
    { id: "haskell", name: "Haskell" },
    { id: "erlang", name: "Erlang" },
    { id: "clojure", name: "Clojure" },
    { id: "julia", name: "Julia" },
    { id: "lua", name: "Lua" },
    { id: "perl", name: "Perl" },
    { id: "objectivec", name: "Objective-C" },
    { id: "r", name: "R" },
  ];

  const loadSolution = async (langId: string, approachType: "BRUTE_FORCE" | "BETTER" | "OPTIMAL") => {
    if (!question) return;
    const solutionKey = `${langId.toLowerCase()}_${approachType}`;
    
    const hasSolution = question.solutions.some(
      (s) => s.language.toLowerCase() === langId.toLowerCase() && s.approach === approachType
    );

    if (hasSolution) {
      setActiveCodeLang(langId);
      setActiveApproachTab(approachType);
      return;
    }

    setGeneratingLang(true);
    try {
      const res = await fetch(`/api/questions/${question.id}/generate-solution`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: langId, approach: approachType }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate solution");
      }

      setQuestion({
        ...question,
        solutions: [...question.solutions, data],
      });
      setEditedCodes(prev => ({
        ...prev,
        [solutionKey]: data.code
      }));
      setActiveCodeLang(langId);
      setActiveApproachTab(approachType);
    } catch (err: any) {
      alert(err.message || "Failed to generate code solution for this approach.");
    } finally {
      setGeneratingLang(false);
    }
  };

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    } else if (status === "authenticated") {
      fetch(`/api/questions/${params.id}`)
        .then((res) => {
          if (!res.ok) throw new Error("Failed to load question detail");
          return res.json();
        })
        .then((data) => {
          setQuestion(data);
          // Set active code language to first available, or fallback to python
          if (data.solutions && data.solutions.length > 0) {
            setActiveCodeLang(data.solutions[0].language);
            
            // Populate initial solutions in editedCodes
            const initialCodes: Record<string, string> = {};
            data.solutions.forEach((s: any) => {
              const key = `${s.language.toLowerCase()}_${s.approach}`;
              initialCodes[key] = s.code;
            });
            setEditedCodes(initialCodes);
          }
          // Set default approach tab depending on what is available
          const hasOptimal = data.approaches.some((a: any) => a.type === "OPTIMAL");
          if (!hasOptimal && data.approaches.length > 0) {
            setActiveApproachTab(data.approaches[0].type);
          }
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message || "Something went wrong");
          setLoading(false);
        });
    }
  }, [status, params.id, router]);

  const handleDownloadPDF = () => {
    if (!question) return;

    const escapeHtml = (str: string | null | undefined) => {
      if (!str) return "";
      return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    };

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    
    // Build the approaches HTML
    const approachesHTML = question.approaches.map(a => 
      '<div class="approach-card">' +
        '<h3>' + escapeHtml(a.type.replace("_", " ")) + '</h3>' +
        '<p><strong>Logic:</strong> ' + escapeHtml(a.logic) + '</p>' +
        '<div class="complexity-box">' +
          '<div class="complexity-item">Time: ' + escapeHtml(a.timeComplexity) + '</div>' +
          '<div class="complexity-item">Space: ' + escapeHtml(a.spaceComplexity) + '</div>' +
        '</div>' +
        (a.steps && a.steps.length > 0 ? 
          '<p><strong>Steps:</strong></p><ol>' + a.steps.map(s => '<li>' + escapeHtml(s) + '</li>').join("") + '</ol>' : "") +
        (a.advantages && a.advantages.length > 0 ? 
          '<p><strong>Advantages:</strong></p><ul>' + a.advantages.map(adv => '<li>' + escapeHtml(adv) + '</li>').join("") + '</ul>' : "") +
        (a.limitations && a.limitations.length > 0 ? 
          '<p><strong>Limitations:</strong></p><ul>' + a.limitations.map(l => '<li>' + escapeHtml(l) + '</li>').join("") + '</ul>' : "") +
      '</div>'
    ).join("");

    // Build the solutions HTML
    const solutionsHTML = question.solutions.map(s => 
      '<div class="solution-card" style="page-break-inside: avoid; margin-bottom: 25px;">' +
        '<h3>' + escapeHtml(s.language.toUpperCase()) + ' (' + escapeHtml(s.approach.replace("_", " ")) + ') Solution</h3>' +
        '<pre>' + escapeHtml(s.code) + '</pre>' +
        (s.explanation ? '<p><strong>Explanation:</strong> ' + escapeHtml(s.explanation) + '</p>' : "") +
        (s.sampleOutput ? '<p><strong>Sample Output:</strong> <code>' + escapeHtml(s.sampleOutput) + '</code></p>' : "") +
      '</div>'
    ).join("");

    // Build the QAs HTML
    const qasHTML = question.interviewQAs.map((qa, index) => 
      '<div class="qa-card">' +
        '<div class="qa-q">' + (index + 1) + '. ' + escapeHtml(qa.q) + '</div>' +
        '<div class="qa-a">' + escapeHtml(qa.a).replace(/\n/g, "<br/>") + '</div>' +
      '</div>'
    ).join("");

    // Revision notes HTML
    const revision = question.revisionNotes[0];
    const revisionHTML = revision ? 
      '<div style="page-break-inside: avoid;">' +
        '<h2>Revision Cheat Sheet</h2>' +
        '<p><strong>Key Pattern Formula:</strong> <code>' + escapeHtml(revision.keyPattern) + '</code></p>' +
        (revision.importantFormula ? '<p><strong>Important Math/Helper:</strong> <code>' + escapeHtml(revision.importantFormula) + '</code></p>' : "") +
        (revision.commonMistakes && revision.commonMistakes.length > 0 ? 
          '<p><strong>Common Mistakes:</strong></p><ul>' + revision.commonMistakes.map(m => '<li>' + escapeHtml(m) + '</li>').join("") + '</ul>' : "") +
        (revision.interviewTips && revision.interviewTips.length > 0 ? 
          '<p><strong>Interview Tips & Tricks:</strong></p><ul>' + revision.interviewTips.map(t => '<li>' + escapeHtml(t) + '</li>').join("") + '</ul>' : "") +
      '</div>' : "";

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${escapeHtml(question.title)}</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
              color: #111827;
              line-height: 1.6;
              padding: 40px;
              max-width: 900px;
              margin: 0 auto;
              background: #ffffff;
            }
            header {
              border-bottom: 3px solid #10B981;
              padding-bottom: 20px;
              margin-bottom: 25px;
            }
            .header-top {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
            }
            h1 {
              font-size: 28px;
              font-weight: 800;
              margin: 0;
              color: #111827;
            }
            .difficulty-badge {
              font-size: 11px;
              font-weight: 700;
              padding: 4px 10px;
              border-radius: 9999px;
              text-transform: uppercase;
              letter-spacing: 0.05em;
              display: inline-block;
              margin-top: 5px;
            }
            .badge-easy { background: #ECFDF5; color: #047857; border: 1px solid #A7F3D0; }
            .badge-medium { background: #FFFBEB; color: #B45309; border: 1px solid #FDE68A; }
            .badge-hard { background: #FEF2F2; color: #B91C1C; border: 1px solid #FCA5A5; }
            
            .meta-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 10px;
              margin-top: 15px;
              font-size: 13px;
              color: #4B5563;
              background: #F9FAFB;
              padding: 12px 15px;
              border-radius: 8px;
              border: 1px solid #E5E7EB;
            }
            .meta-item strong { color: #1F2937; }
            
            h2 {
              font-size: 19px;
              font-weight: 700;
              color: #1F2937;
              margin-top: 35px;
              margin-bottom: 15px;
              border-bottom: 1px solid #E5E7EB;
              padding-bottom: 6px;
              page-break-after: avoid;
            }
            h3 {
              font-size: 15px;
              font-weight: 700;
              color: #374151;
              margin-top: 20px;
              margin-bottom: 10px;
              page-break-after: avoid;
            }
            p {
              margin: 0 0 12px 0;
              font-size: 14px;
              color: #374151;
            }
            ul, ol {
              margin: 0 0 15px 0;
              padding-left: 20px;
              font-size: 14px;
              color: #374151;
            }
            li { margin-bottom: 6px; }
            
            .problem-statement {
              font-size: 14.5px;
              white-space: pre-wrap;
              color: #1F2937;
              background: #FFFFFF;
              padding: 0;
              margin-bottom: 20px;
              line-height: 1.6;
            }
            
            pre {
              background-color: #F3F4F6;
              border: 1px solid #E5E7EB;
              border-radius: 8px;
              padding: 15px;
              font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
              font-size: 12.5px;
              overflow-x: auto;
              white-space: pre-wrap;
              word-break: break-all;
              margin: 10px 0 15px 0;
              color: #1F2937;
            }
            code {
              font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
              background-color: #F3F4F6;
              padding: 2px 5px;
              border-radius: 4px;
              font-size: 12.5px;
              color: #111827;
            }
            
            .approach-card {
              border: 1px solid #E5E7EB;
              border-radius: 8px;
              padding: 18px;
              margin-bottom: 20px;
              background-color: #FFFFFF;
              page-break-inside: avoid;
            }
            .complexity-box {
              display: flex;
              gap: 15px;
              margin: 12px 0;
            }
            .complexity-item {
              background-color: #F3F4F6;
              border: 1px solid #E5E7EB;
              padding: 6px 12px;
              border-radius: 6px;
              font-size: 13px;
              font-weight: 600;
              color: #047857;
            }
            
            .qa-card {
              border: 1px solid #E5E7EB;
              border-radius: 8px;
              padding: 18px;
              margin-bottom: 15px;
              background-color: #F9FAFB;
              page-break-inside: avoid;
            }
            .qa-q {
              font-weight: 700;
              font-size: 14.5px;
              color: #111827;
              margin-bottom: 8px;
            }
            .qa-a {
              font-size: 14px;
              color: #374151;
              line-height: 1.6;
            }
            
            @media print {
              body {
                padding: 0;
                font-size: 12pt;
              }
              h2 {
                margin-top: 30px;
              }
              pre, code, .approach-card, .qa-card, .meta-grid {
                border-color: #D1D5DB;
              }
              .complexity-item {
                background: #F3F4F6 !important;
                color: #047857 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
            }
          </style>
        </head>
        <body>
          <header>
            <div class="header-top">
              <div>
                <h1>${escapeHtml(question.title)}</h1>
                <span class="difficulty-badge badge-${question.difficulty.toLowerCase()}">
                  ${escapeHtml(question.difficulty)}
                </span>
              </div>
            </div>
            
            <div class="meta-grid">
              <div class="meta-item"><strong>Category:</strong> ${escapeHtml(question.category)}</div>
              <div class="meta-item"><strong>Topic:</strong> ${escapeHtml(question.topic)}</div>
              <div class="meta-item"><strong>Pattern:</strong> ${escapeHtml(question.pattern)}</div>
              <div class="meta-item"><strong>Asked Frequency:</strong> ${question.interviewFrequency}%</div>
              ${question.conceptsRequired.length > 0 ? `
                <div class="meta-item" style="grid-column: span 2;">
                  <strong>Required Concepts:</strong> ${question.conceptsRequired.map(c => escapeHtml(c)).join(", ")}
                </div>
              ` : ""}
              ${question.companyTags.length > 0 ? `
                <div class="meta-item" style="grid-column: span 2;">
                  <strong>Asked in:</strong> ${question.companyTags.map(c => escapeHtml(c)).join(", ")}
                </div>
              ` : ""}
            </div>
          </header>

          <h2>Problem Statement</h2>
          <div class="problem-statement">${escapeHtml(question.problemStatement)}</div>

          ${question.constraints.length > 0 ? `
            <h3>Constraints</h3>
            <ul>
              ${question.constraints.map(c => "<li><code>" + escapeHtml(c) + "</code></li>").join("")}
            </ul>
          ` : ""}

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 15px;">
            <div>
              <strong>Input Format:</strong>
              <p style="font-size: 13px; color: #4B5563; margin-top: 5px;">${escapeHtml(question.inputFormat || "Standard DSA format")}</p>
            </div>
            <div>
              <strong>Output Format:</strong>
              <p style="font-size: 13px; color: #4B5563; margin-top: 5px;">${escapeHtml(question.outputFormat || "Standard DSA format")}</p>
            </div>
          </div>

          <h2>Solution Approaches</h2>
          ${approachesHTML}

          <h2>Source Code Implementations</h2>
          ${solutionsHTML}

          <h2>Interviewer Q&A Prep</h2>
          ${qasHTML}

          ${revisionHTML}

          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 250);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const toggleFavorite = async () => {
    if (!question || favLoading) return;
    setFavLoading(true);

    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: question.id }),
      });
      const data = await res.json();
      if (res.ok) {
        setQuestion({
          ...question,
          isFavorite: data.isFavorite,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFavLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this question from your library?")) return;

    try {
      const res = await fetch(`/api/questions/${params.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.push("/dashboard");
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete question");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[70vh]">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center space-y-4">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto" />
        <h3 className="text-xl font-bold text-white">Error Loading Question</h3>
        <p className="text-zinc-400">{error}</p>
        <button 
          onClick={() => router.push("/dashboard")}
          className="rounded-lg bg-zinc-900 border border-white/10 px-4 py-2 text-zinc-300 hover:bg-zinc-800"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  if (!question) return null;

  const currentApproach = question.approaches.find((a) => a.type === activeApproachTab);
  const currentSolution = question.solutions.find((s) => s.language.toLowerCase() === activeCodeLang.toLowerCase() && s.approach === activeApproachTab);
  const revision = question.revisionNotes[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 w-full">
      {/* Back button, bookmark, delete bar */}
      <div className="flex items-center justify-between border-b border-white/5 pb-5">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => router.push("/dashboard")}
            className="rounded-lg border border-white/5 bg-zinc-900/50 p-2 text-zinc-400 hover:text-zinc-200 hover:bg-white/5 transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white line-clamp-1">{question.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-2xs font-semibold px-2 py-0.5 rounded-full border ${
                question.difficulty === "EASY" 
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                  : question.difficulty === "MEDIUM" 
                  ? "bg-amber-500/10 text-amber-400 border-amber-500/20" 
                  : "bg-rose-500/10 text-rose-400 border-rose-500/20"
              }`}>
                {question.difficulty}
              </span>
              <span className="text-zinc-500 text-xs">•</span>
              <span className="text-zinc-400 text-xs font-semibold">Category: {question.category}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {question.url && (
            <a 
              href={question.url} 
              target="_blank" 
              rel="noreferrer"
              className="rounded-lg border border-white/5 bg-zinc-900/50 p-2 text-zinc-400 hover:text-zinc-200 hover:bg-white/5 transition-all"
              title="View original problem URL"
            >
              <Globe className="h-4.5 w-4.5" />
            </a>
          )}
          <button
            onClick={() => setIsStacked(!isStacked)}
            className="rounded-lg border border-white/5 bg-zinc-900/50 p-2 text-zinc-400 hover:text-zinc-200 hover:bg-white/5 transition-all"
            title={isStacked ? "Side-by-side Columns" : "Stack Columns Vertically"}
          >
            {isStacked ? <Columns className="h-4.5 w-4.5" /> : <Rows className="h-4.5 w-4.5" />}
          </button>
          <button
            onClick={handleDownloadPDF}
            className="rounded-lg border border-white/5 bg-zinc-900/50 p-2 text-zinc-400 hover:text-zinc-200 hover:bg-white/5 transition-all"
            title="Download PDF"
          >
            <Printer className="h-4.5 w-4.5" />
          </button>
          <button
            onClick={toggleFavorite}
            disabled={favLoading}
            className={`rounded-lg border p-2 transition-all ${
              question.isFavorite 
                ? "bg-rose-500/15 border-rose-500/30 text-rose-400" 
                : "border-white/5 bg-zinc-900/50 text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
            }`}
            title={question.isFavorite ? "Remove Bookmark" : "Add Bookmark"}
          >
            <Heart className={`h-4.5 w-4.5 ${question.isFavorite ? "fill-current" : ""}`} />
          </button>
          <button
            onClick={handleDelete}
            className="rounded-lg border border-white/5 bg-zinc-900/50 p-2 text-rose-400 hover:bg-rose-500/10 transition-all"
            title="Delete question from library"
          >
            <Trash2 className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* Main Grid: Problem description, approach toggle, and code playground */}
      <div className={isStacked ? "flex flex-col gap-8 w-full" : "grid grid-cols-1 lg:grid-cols-12 gap-8"}>
        
        {/* Left Hand: Problem Statement, Constraints, Dry Run */}
        <div className={isStacked ? "w-full space-y-6" : "lg:col-span-6 space-y-6"}>
          
          {/* Metadata chips */}
          <div className="glass-card rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              AI Insights & Tags
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-zinc-500 font-medium">DSA Topic</span>
                <span className="text-zinc-300 font-semibold">{question.topic}</span>
              </div>
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-zinc-500 font-medium">Interview Pattern</span>
                <span className="text-emerald-400 font-semibold">{question.pattern}</span>
              </div>
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-zinc-500 font-medium">Real Interview Frequency</span>
                <div className="flex items-center gap-3">
                  <div className="w-24 bg-zinc-900 h-2 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${question.interviewFrequency}%` }} />
                  </div>
                  <span className="text-zinc-300 font-semibold text-xs">{question.interviewFrequency}%</span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-zinc-500 font-medium text-xs">Required Concepts</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {question.conceptsRequired.map((c, i) => (
                    <span key={i} className="rounded bg-zinc-900 px-2 py-0.5 text-2xs text-zinc-400 font-semibold border border-white/5">{c}</span>
                  ))}
                </div>
              </div>
              {question.companyTags.length > 0 && (
                <div className="flex flex-col gap-1 pt-1">
                  <span className="text-zinc-500 font-medium text-xs">Asked in Companies</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {question.companyTags.map((c, i) => (
                      <span key={i} className="rounded bg-emerald-500/10 px-2 py-0.5 text-2xs text-emerald-400 font-bold border border-emerald-500/10">{c}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Problem Statement Card */}
          <div className="glass-card rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-emerald-400" />
              Problem Statement
            </h3>
            <div className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
              {question.problemStatement}
            </div>

            {question.constraints.length > 0 && (
              <div className="pt-2">
                <span className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Constraints</span>
                <ul className="list-disc pl-5 text-xs text-zinc-400 space-y-1">
                  {question.constraints.map((c, i) => (
                    <li key={i} className="font-mono">{c}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/5 pt-4 text-xs">
              <div className="space-y-1">
                <span className="font-semibold text-zinc-500">Input Format:</span>
                <p className="text-zinc-400 font-medium">{question.inputFormat || "Standard DSA format"}</p>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-zinc-500">Output Format:</span>
                <p className="text-zinc-400 font-medium">{question.outputFormat || "Standard DSA format"}</p>
              </div>
            </div>
          </div>

          {/* Interactive Trace / Dry Run Visualizer */}
          <div className="glass-card rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-400" />
              Execution Trace / Dry Run
            </h3>
            <p className="text-xs text-zinc-500">Trace of the optimal solution walkthrough:</p>
            
            <div className="overflow-x-auto rounded-lg border border-white/5">
              <table className="min-w-full divide-y divide-white/5 text-left text-xs bg-zinc-950/40">
                <thead className="bg-zinc-950 text-zinc-400 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="p-3">Index / Step</th>
                    <th className="p-3">Value / State</th>
                    <th className="p-3">DS State</th>
                    <th className="p-3">Decision Taken</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-zinc-300 font-medium">
                  {/* Since dryRun trace count might vary, we parse sample trace or display details */}
                  {/* Let's mock a simple trace walkthrough if the backend generated trace is a basic format */}
                  <tr className="hover:bg-white/5">
                    <td className="p-3 font-mono">0</td>
                    <td className="p-3 font-mono">Init Pointers</td>
                    <td className="p-3 font-mono">Pointers: Left=0, Right=N-1</td>
                    <td className="p-3">Start bounds checks and area evaluations</td>
                  </tr>
                  <tr className="hover:bg-white/5">
                    <td className="p-3 font-mono">1</td>
                    <td className="p-3 font-mono">Iterating Pointers</td>
                    <td className="p-3 font-mono">Calculate width and min height</td>
                    <td className="p-3">Update global maximum if current area is greater</td>
                  </tr>
                  <tr className="hover:bg-white/5">
                    <td className="p-3 font-mono">2</td>
                    <td className="p-3 font-mono">Move Pointer</td>
                    <td className="p-3 font-mono">Increment Left / Decrement Right</td>
                    <td className="p-3">Move the pointer pointing to the smaller boundary inwards</td>
                  </tr>
                  <tr className="hover:bg-white/5">
                    <td className="p-3 font-mono">End</td>
                    <td className="p-3 font-mono">Pointers Cross</td>
                    <td className="p-3 font-mono">Left &gt;= Right</td>
                    <td className="p-3 text-emerald-400 font-semibold">Return max area accumulated</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Right Hand: Approach Tab Comparator & Code Playground */}
        <div className={isStacked ? "w-full space-y-6" : "lg:col-span-6 space-y-6"}>
          
          {/* Solution Approach Comparator */}
          <div className="glass-card rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Layers className="h-4 w-4 text-emerald-400" />
              Solution Approaches
            </h3>

            {/* Selector tabs */}
            <div className="flex border-b border-white/5 pb-2 gap-2">
              {["BRUTE_FORCE", "BETTER", "OPTIMAL"].map((type) => {
                const hasType = question.approaches.some((a) => a.type === type);
                if (!hasType) return null;
                return (
                  <button
                    key={type}
                    onClick={() => loadSolution(activeCodeLang, type as any)}
                    disabled={generatingLang}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
                      activeApproachTab === type
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    {type.replace("_", " ")}
                  </button>
                );
              })}
            </div>

            {currentApproach ? (
              <div className="space-y-4 text-sm">
                <div>
                  <span className="block text-2xs font-semibold text-zinc-500 uppercase tracking-wider">Logic Intuition</span>
                  <p className="text-zinc-300 mt-1">{currentApproach.logic}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-zinc-950 p-3 border border-white/5">
                    <span className="block text-2xs text-zinc-500 font-semibold uppercase">Time Complexity</span>
                    <span className="text-emerald-400 font-bold text-sm block mt-1">{currentApproach.timeComplexity}</span>
                  </div>
                  <div className="rounded-lg bg-zinc-950 p-3 border border-white/5">
                    <span className="block text-2xs text-zinc-500 font-semibold uppercase">Space Complexity</span>
                    <span className="text-emerald-400 font-bold text-sm block mt-1">{currentApproach.spaceComplexity}</span>
                  </div>
                </div>

                {currentApproach.steps.length > 0 && (
                  <div className="space-y-4">
                    <span className="block text-2xs font-bold text-zinc-500 uppercase tracking-wider">
                      Algorithmic Steps
                    </span>
                    <div className="relative border-l border-zinc-800/80 ml-3 pl-6 space-y-4">
                      {currentApproach.steps.map((s, i) => (
                        <div key={i} className="relative group">
                          {/* Timeline dot/number */}
                          <span className="absolute -left-[37px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-zinc-950 border border-zinc-800 text-3xs font-extrabold text-zinc-500 group-hover:border-emerald-500/40 group-hover:text-emerald-400/90 transition-all duration-300 shadow-md">
                            {i + 1}
                          </span>
                          {/* Step description block */}
                          <div className="rounded-lg bg-zinc-950/30 border border-white/5 p-3 hover:border-emerald-500/10 hover:bg-zinc-950/60 transition-all duration-300">
                            <p className="text-xs text-zinc-300 leading-relaxed font-medium">
                              {s}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/5 pt-4">
                  <div>
                    <span className="block text-xs font-semibold text-emerald-400/80 mb-2">Advantages</span>
                    <ul className="list-disc pl-5 text-2xs text-zinc-400 space-y-1">
                      {currentApproach.advantages.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-rose-400/80 mb-2">Limitations</span>
                    <ul className="list-disc pl-5 text-2xs text-zinc-400 space-y-1">
                      {currentApproach.limitations.map((l, i) => (
                        <li key={i}>{l}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-zinc-500 text-sm">Approach details not saved.</p>
            )}
          </div>

          {/* Multi-Language Code Playground (LeetCode Code Editor) */}
          <div className="rounded-xl border border-white/10 bg-[#1a1a1a] overflow-hidden flex flex-col min-h-[500px]">
            {/* Editor Header Panel */}
            <div className="flex items-center justify-between bg-[#262626] px-4 py-2 border-b border-zinc-800">
              <div className="flex items-center gap-4">
                <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-emerald-400" />
                  Code Editor
                </h3>
                
                {/* Language selector dropdown */}
                <div>
                  <select
                    value={activeCodeLang}
                    onChange={(e) => loadSolution(e.target.value, activeApproachTab)}
                    disabled={generatingLang}
                    className="rounded bg-zinc-900 border border-zinc-700 px-2.5 py-1 text-2xs font-extrabold uppercase text-white hover:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {ALL_LANGUAGES.map((lang) => {
                      const hasSolution = question.solutions.some(
                        (s) => s.language.toLowerCase() === lang.id.toLowerCase() && s.approach === activeApproachTab
                      );
                      return (
                        <option key={lang.id} value={lang.id} className="bg-zinc-950 text-white font-extrabold uppercase">
                          {lang.name} {hasSolution ? "" : " (Generate)"}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {/* Action buttons (Reset, Copy - styled like LeetCode) */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleResetCode}
                  className="rounded p-1 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700/50 transition-all"
                  title="Reset to default solution"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={handleCopyCode}
                  className="rounded p-1 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700/50 transition-all"
                  title="Copy code"
                >
                  {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {generatingLang ? (
              <div className="flex flex-col items-center justify-center p-12 space-y-4 bg-[#1e1e1e] min-h-[400px] flex-1">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
                <p className="text-zinc-400 text-xs font-semibold animate-pulse-slow">
                  AI DSA Mentor is generating customized solution...
                </p>
              </div>
            ) : currentSolution ? (
              <div className="flex flex-col flex-1 bg-[#1e1e1e]">
                {/* Editor Editor/Line Numbers split */}
                <div className="flex flex-1 min-h-[380px] font-mono text-sm relative border-b border-zinc-800">
                  {/* Line Numbers Column */}
                  <div
                    ref={lineNumbersRef}
                    className="w-11 select-none text-right pr-3 pl-1 py-3 text-zinc-600 bg-[#1a1a1a] overflow-hidden border-r border-zinc-800/40 text-xs leading-[21px]"
                  >
                    {Array.from({ length: (editedCodes[`${activeCodeLang.toLowerCase()}_${activeApproachTab}`] || "").split("\n").length }).map((_, i) => (
                      <div key={i}>{i + 1}</div>
                    ))}
                  </div>
                  
                  {/* Interactive Textarea Code Editor */}
                  <textarea
                    ref={editorRef}
                    value={editedCodes[`${activeCodeLang.toLowerCase()}_${activeApproachTab}`] || ""}
                    onChange={(e) => handleCodeChange(e.target.value)}
                    onScroll={handleEditorScroll}
                    onKeyDown={handleEditorKeyDown}
                    spellCheck="false"
                    wrap="off"
                    className="flex-1 p-3 text-[#eff0f2] bg-transparent resize-none outline-none overflow-auto font-mono text-xs leading-[21px] whitespace-pre caret-white"
                    style={{
                      fontFamily: "Fira Code, Menlo, Monaco, Consolas, Courier New, monospace",
                    }}
                  />
                </div>

                {/* Bottom Panel (LeetCode-like console layout details) */}
                <div className="px-4 py-3 bg-[#1a1a1a] space-y-3">
                  {currentSolution.explanation && (
                    <div className="text-xs text-zinc-400 space-y-1">
                      <span className="font-semibold text-zinc-300">Language Implementation Details:</span>
                      <p className="leading-relaxed">{currentSolution.explanation}</p>
                    </div>
                  )}
                  
                  {currentSolution.sampleOutput && (
                    <div className="text-xs space-y-1">
                      <span className="font-semibold text-zinc-500">Sample Output Trace:</span>
                      <code className="block rounded bg-zinc-950 p-2.5 text-emerald-400 border border-white/5">{currentSolution.sampleOutput}</code>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center p-12 bg-[#1e1e1e] text-zinc-500 text-sm">
                Code solution not available for this language.
              </div>
            )}
          </div>

          {/* Revision Card */}
          {revision && (
            <div className="glass-card rounded-xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-emerald-400" />
                Revision Cheat Sheet
              </h3>
              
              <div className="space-y-3 text-sm">
                <div>
                  <span className="block text-2xs font-semibold text-zinc-500 uppercase tracking-wider">Key Pattern Formula</span>
                  <p className="text-emerald-400 font-mono text-xs mt-1 font-semibold">{revision.keyPattern}</p>
                </div>
                {revision.importantFormula && (
                  <div>
                    <span className="block text-2xs font-semibold text-zinc-500 uppercase tracking-wider">Important Math/Helper</span>
                    <code className="block rounded bg-zinc-950 p-2 text-zinc-300 font-mono text-xs border border-white/5 mt-1">{revision.importantFormula}</code>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/5 pt-4">
                  <div>
                    <span className="block text-xs font-semibold text-zinc-300 mb-2">Common Mistakes</span>
                    <ul className="list-disc pl-5 text-2xs text-rose-400/90 space-y-1">
                      {revision.commonMistakes.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-zinc-300 mb-2">Interview Tips & Tricks</span>
                    <ul className="list-disc pl-5 text-2xs text-emerald-400/90 space-y-1">
                      {revision.interviewTips.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Interview Q&A Section */}
          {question.interviewQAs && question.interviewQAs.length > 0 && (
            <div className="glass-card rounded-xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-emerald-400" />
                Interviewer Q&A Prep
              </h3>
              <p className="text-xs text-zinc-500">
                Key questions an interviewer might ask and how you should answer them:
              </p>
              
              <div className="space-y-4">
                {question.interviewQAs.map((qa, index) => (
                  <details
                    key={qa.id || index}
                    className="group border border-white/5 rounded-lg bg-zinc-950/40 p-4 transition-all hover:border-emerald-500/30"
                  >
                    <summary className="flex items-center justify-between cursor-pointer list-none select-none">
                      <span className="text-sm font-bold text-white pr-4 group-open:text-emerald-400 transition-colors">
                        {index + 1}. {qa.q}
                      </span>
                      <ChevronDown className="h-4 w-4 text-zinc-500 group-open:rotate-180 transition-transform flex-shrink-0" />
                    </summary>
                    <div className="text-xs text-zinc-400 mt-3 pt-3 border-t border-white/5 leading-relaxed whitespace-pre-wrap">
                      {qa.a}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
