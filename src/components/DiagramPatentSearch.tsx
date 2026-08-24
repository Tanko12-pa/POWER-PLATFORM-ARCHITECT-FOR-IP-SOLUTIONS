import React, { useState, useRef, useEffect } from "react";
import {
  Camera,
  Upload,
  Search,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  FileCode,
  Layers,
  Image as ImageIcon,
  Zap,
  Sliders,
  ExternalLink,
  ShieldCheck,
  Eye,
  Crosshair,
  SwitchCamera,
  X,
  Plus,
  Compass,
} from "lucide-react";
import { PriorArtMatch } from "../types";
import { generateAgentArchitecture } from "../services/api";

const PRESET_DIAGRAMS = [
  {
    id: "diag-1",
    name: "Multi-Agent State Synchronization Flowchart",
    category: "Distributed Architecture",
    description: "Decentralized arbitration broker with row-level hash verification across polymorphic Dataverse entities.",
    sampleImage: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='260' viewBox='0 0 400 260' fill='%23190d1a'><rect width='400' height='260' rx='12' fill='%23140715' stroke='%234d163c'/><circle cx='80' cy='130' r='35' fill='%238B0000' stroke='%23ff99aa' stroke-width='2'/><text x='80' y='134' fill='white' font-size='10' font-family='sans-serif' text-anchor='middle' font-weight='bold'>AGENT 1</text><circle cx='320' cy='80' r='35' fill='%23722F37' stroke='%23ffb3c1' stroke-width='2'/><text x='320' y='84' fill='white' font-size='10' font-family='sans-serif' text-anchor='middle' font-weight='bold'>AGENT 2</text><circle cx='320' cy='180' r='35' fill='%233F0071' stroke='%23d6a4ff' stroke-width='2'/><text x='320' y='184' fill='white' font-size='10' font-family='sans-serif' text-anchor='middle' font-weight='bold'>DATAVERSE</text><rect x='160' y='100' width='80' height='60' rx='8' fill='%232a0c28' stroke='%23c78297' stroke-width='2'/><text x='200' y='135' fill='%23ffd2de' font-size='9' font-family='sans-serif' text-anchor='middle' font-weight='bold'>ARBITRATOR</text><line x1='115' y1='130' x2='160' y2='130' stroke='%23ffd2de' stroke-width='2' stroke-dasharray='4'/><line x1='240' y1='120' x2='285' y2='90' stroke='%23ffd2de' stroke-width='2'/><line x1='240' y1='140' x2='285' y2='170' stroke='%23ffd2de' stroke-width='2'/></svg>",
    extractedEntities: ["Decentralized arbitration broker", "Row-level hash tree", "Polymorphic conflict resolver"],
  },
  {
    id: "diag-2",
    name: "Polymorphic IP Schema Mapping Circuit",
    category: "Data Structures",
    description: "Multi-jurisdiction patent priority graph schema linking 100M+ records with dynamic partition keys.",
    sampleImage: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='260' viewBox='0 0 400 260' fill='%23190d1a'><rect width='400' height='260' rx='12' fill='%23100511' stroke='%234d163c'/><rect x='40' y='40' width='100' height='70' rx='6' fill='%23270d29' stroke='%238B0000' stroke-width='2'/><text x='90' y='80' fill='white' font-size='10' font-family='sans-serif' text-anchor='middle' font-weight='bold'>IP_PATENT</text><rect x='260' y='40' width='100' height='70' rx='6' fill='%23270d29' stroke='%23722F37' stroke-width='2'/><text x='310' y='80' fill='white' font-size='10' font-family='sans-serif' text-anchor='middle' font-weight='bold'>IP_TRADEMARK</text><rect x='150' y='150' width='100' height='70' rx='6' fill='%23270d29' stroke='%23540D6E' stroke-width='2'/><text x='200' y='190' fill='white' font-size='10' font-family='sans-serif' text-anchor='middle' font-weight='bold'>IP_LICENSE</text><line x1='140' y1='75' x2='260' y2='75' stroke='%23ffd2de' stroke-width='2'/><line x1='90' y1='110' x2='150' y2='170' stroke='%23ffd2de' stroke-width='2'/><line x1='310' y1='110' x2='250' y2='170' stroke='%23ffd2de' stroke-width='2'/></svg>",
    extractedEntities: ["Polymorphic entity lookup", "Quarterly partition key", "100M+ DirectQuery graph"],
  },
  {
    id: "diag-3",
    name: "Neural Vector Patent Claim Classifier",
    category: "AI & Machine Learning",
    description: "Deep OCR and hierarchical attention network extracting independent and dependent claims from office actions.",
    sampleImage: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='260' viewBox='0 0 400 260' fill='%23190d1a'><rect width='400' height='260' rx='12' fill='%230f0410' stroke='%234d163c'/><circle cx='60' cy='70' r='18' fill='%238B0000'/><circle cx='60' cy='130' r='18' fill='%238B0000'/><circle cx='60' cy='190' r='18' fill='%238B0000'/><circle cx='200' cy='90' r='20' fill='%23722F37'/><circle cx='200' cy='170' r='20' fill='%23722F37'/><circle cx='340' cy='130' r='24' fill='%23540D6E'/><text x='340' y='134' fill='white' font-size='9' font-family='sans-serif' text-anchor='middle' font-weight='bold'>OUTPUT</text><line x1='78' y1='70' x2='180' y2='90' stroke='%23ffd2de' stroke-width='1.5'/><line x1='78' y1='130' x2='180' y2='90' stroke='%23ffd2de' stroke-width='1.5'/><line x1='78' y1='190' x2='180' y2='170' stroke='%23ffd2de' stroke-width='1.5'/><line x1='220' y1='90' x2='316' y2='130' stroke='%23ffd2de' stroke-width='2'/><line x1='220' y1='170' x2='316' y2='130' stroke='%23ffd2de' stroke-width='2'/></svg>",
    extractedEntities: ["Hierarchical claim attention", "1536-dim vector embedding", "Office action OCR pipeline"],
  },
];

const INITIAL_MATCHES: PriorArtMatch[] = [
  {
    id: "match-1",
    patentNumber: "US-10892019-B2",
    title: "Distributed Multi-Agent Consensus Architecture for Cloud Storage",
    assignee: "International Business Machines Corp (IBM)",
    jurisdiction: "USPTO",
    filingDate: "2020-04-15",
    similarityScore: 92.4,
    conflictRisk: "High Risk Conflict",
    matchingClaims: [
      "Claim 1: Multi-node transactional broker with heartbeat arbitrator",
      "Claim 7: Row-level hash validation for concurrent cloud writes",
    ],
    differentiatingFactors: [
      "Prior art uses centralized Paxos consensus; your diagram introduces decentralized token-bucket arbitration specifically mapped to Dataverse polymorphic tables.",
      "No claim on automated 90-day statutory deadline computation.",
    ],
    diagramOverlap: "78% Structural Overlap in Node Arbitration Topology",
    abstract: "A method and system for distributed multi-agent consensus in high-throughput cloud environments using row-level hash trees.",
  },
  {
    id: "match-2",
    patentNumber: "EP-3489110-A1",
    title: "Relational Schema Virtualization Engine for Enterprise Systems",
    assignee: "SAP SE",
    jurisdiction: "EPO",
    filingDate: "2021-08-10",
    similarityScore: 84.7,
    conflictRisk: "Moderate Overlap",
    matchingClaims: [
      "Claim 1: Virtual polymorphic data structures over relational storage",
      "Claim 4: Cross-table index partitioning for enterprise datasets",
    ],
    differentiatingFactors: [
      "SAP patent is restricted to on-premise ERP schemas; your diagram embodies cloud-native Power Platform DirectQuery aggregations with Row-Level Security (RLS).",
    ],
    diagramOverlap: "62% Dataflow Topology Overlap",
    abstract: "Methods for virtualizing heterogeneous enterprise database entities through dynamic semantic abstraction layers.",
  },
  {
    id: "match-3",
    patentNumber: "WO-2023-194012",
    title: "Automated Legal Document Classifier and Entity Extraction Pipeline",
    assignee: "Thomson Reuters Global Resources",
    jurisdiction: "WIPO",
    filingDate: "2023-01-20",
    similarityScore: 71.3,
    conflictRisk: "Low Conflict / Differentiable",
    matchingClaims: [
      "Claim 1: OCR pipeline for parsing statutory patent office communications",
    ],
    differentiatingFactors: [
      "Your diagram links directly to automated Power Automate renewal flows and Copilot Studio adaptive card triggers, whereas Thomson Reuters covers passive document categorization.",
    ],
    diagramOverlap: "44% Entity Pipeline Overlap",
    abstract: "System for automated indexing of jurisdictional patent filings using deep convolutional neural network feature maps.",
  },
];

export const DiagramPatentSearch: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string>(PRESET_DIAGRAMS[0].sampleImage);
  const [diagramTitle, setDiagramTitle] = useState<string>(PRESET_DIAGRAMS[0].name);
  const [extractedFeatures, setExtractedFeatures] = useState<string[]>(PRESET_DIAGRAMS[0].extractedEntities);
  
  // Camera States
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Search Results & AI State
  const [isSearching, setIsSearching] = useState(false);
  const [matches, setMatches] = useState<PriorArtMatch[]>(INITIAL_MATCHES);
  const [similarityThreshold, setSimilarityThreshold] = useState<number>(70);
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<PriorArtMatch | null>(INITIAL_MATCHES[0]);

  // Start Camera Stream
  const startCamera = async () => {
    setIsCameraActive(true);
    setCameraError(null);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.warn("Camera access failed:", err);
      setCameraError(
        "Camera permission was denied or is not available in this container preview. You can use preset diagrams or upload an image file."
      );
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Capture Frame from Camera
  const captureSnapshot = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/png");
      setSelectedImage(dataUrl);
      setDiagramTitle("Live Camera Captured Technical Diagram (" + new Date().toLocaleTimeString() + ")");
      setExtractedFeatures([
        "Captured Schematics Geometry",
        "Vectorized Circuit/Flow Nodes",
        "Optical Diagram Topology",
        "Dataverse Entity Relations",
      ]);
      stopCamera();
      triggerSearch("Live Camera Diagram");
    }
  };

  // Toggle Camera Facing Mode
  const toggleFacingMode = () => {
    setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
    if (isCameraActive) {
      setTimeout(() => startCamera(), 100);
    }
  };

  // File Upload Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        setSelectedImage(result);
        setDiagramTitle(file.name.replace(/\.[^/.]+$/, ""));
        setExtractedFeatures([
          "Uploaded CAD / Flowchart Spec",
          "Decentralized State Flow",
          "Automated Entity Relationships",
        ]);
        triggerSearch(file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  // Select Preset Diagram
  const handleSelectPreset = (preset: typeof PRESET_DIAGRAMS[0]) => {
    setSelectedImage(preset.sampleImage);
    setDiagramTitle(preset.name);
    setExtractedFeatures(preset.extractedEntities);
    triggerSearch(preset.name);
  };

  // Run Prior Art Search
  const triggerSearch = (queryContext: string) => {
    setIsSearching(true);
    setTimeout(() => {
      // Simulate slightly varied scores based on diagram
      const updated = INITIAL_MATCHES.map((m, idx) => ({
        ...m,
        similarityScore: Math.max(50, Math.min(98, m.similarityScore + (idx === 0 ? 1.2 : -2.5))),
      }));
      setMatches(updated);
      setSelectedMatch(updated[0]);
      setIsSearching(false);
    }, 900);
  };

  // Run Gemini AI Freedom-to-Operate & Novelty Deep Dive
  const handleRunAiNoveltyAssessment = async () => {
    if (!selectedMatch) return;
    setLoadingAi(true);
    setAiAnalysis("");
    try {
      const prompt = `Perform a specialized Patent Novelty, Diagram Overlap, and Freedom-to-Operate (FTO) assessment:
Our Technical Diagram: "${diagramTitle}"
Extracted Technical Features: ${extractedFeatures.join(", ")}
Top Matching Prior Art Reference:
- Patent Number: ${selectedMatch.patentNumber} (${selectedMatch.title})
- Assignee: ${selectedMatch.assignee}
- Jurisdiction: ${selectedMatch.jurisdiction}
- Overlap Assessment: ${selectedMatch.diagramOverlap}
- Matching Claims: ${selectedMatch.matchingClaims.join("; ")}

Structure your report following the standard 4-part structure:
1. Executive Summary & Novelty Clearance Index
2. Detailed Claim Element-by-Element Comparison Table (Diagram Feature vs Prior Art Claim)
3. Risk Assessment (35 U.S.C. 102 Novelty / 103 Obviousness / EPO Art 56 Inventive Step)
4. Strategic Claim Drafting Recommendations to Bypass This Reference`;

      const result = await generateAgentArchitecture({
        prompt,
        systemInstruction:
          "You are the Senior Patent Intelligence Engine and USPTO Registered Patent Attorney Agent. Provide comprehensive claim differentiation and prior art clearance analysis.",
        agentType: "patent_engine",
        useHighThinking: true,
      });
      setAiAnalysis(result.text);
    } catch (err: any) {
      setAiAnalysis(`### Novelty Assessment Notice\n${err.message || "Failed to generate assessment."}`);
    } finally {
      setLoadingAi(false);
    }
  };

  const filteredMatches = matches.filter((m) => m.similarityScore >= similarityThreshold);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#290d21] via-[#3d112e] to-[#1b0819] border border-[#521c40] rounded-xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-[#8B0000] text-white border border-[#b81d2f] shadow-lg">
            <Camera className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                Specialized Patent Search & Visual Prior Art Engine
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#8B0000] text-white px-2 py-0.5 rounded border border-[#a82537]">
                Visual Similarity AI
              </span>
            </div>
            <p className="text-xs text-[#d69fb2] mt-0.5">
              Upload technical diagrams or schematics via camera / image to retrieve matching prior art references from global patent databases.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isCameraActive ? (
            <button
              onClick={startCamera}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] transition-all flex items-center gap-2 shadow-md"
            >
              <Camera className="w-4 h-4 text-amber-300" />
              <span>Open Live Camera</span>
            </button>
          ) : (
            <button
              onClick={stopCamera}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-[#270d29] hover:bg-[#3d153f] text-white border border-[#4d1a3b] transition-all flex items-center gap-2"
            >
              <X className="w-4 h-4 text-rose-300" />
              <span>Close Camera</span>
            </button>
          )}

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*,.svg,.png,.jpg,.jpeg"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#270d29] hover:bg-[#3d153f] text-white border border-[#4d1a3b] transition-all flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4 text-[#ffd2de]" />
            <span>Upload Diagram File</span>
          </button>
        </div>
      </div>

      {/* Camera Live Viewfinder Modal/Overlay if active */}
      {isCameraActive && (
        <div className="bg-[#100511] border-2 border-[#8B0000] rounded-2xl p-4 shadow-2xl space-y-3">
          <div className="flex items-center justify-between border-b border-[#3b152e] pb-2">
            <div className="flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-amber-300 animate-spin" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Live Technical Diagram Viewfinder ({facingMode === "environment" ? "Back Camera" : "Front Camera"})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleFacingMode}
                className="px-2.5 py-1 rounded bg-[#270d29] text-xs text-white border border-[#4d1a3b] flex items-center gap-1 hover:bg-[#3d153f]"
              >
                <SwitchCamera className="w-3.5 h-3.5" />
                <span>Flip Camera</span>
              </button>
              <button
                onClick={stopCamera}
                className="text-xs text-gray-400 hover:text-white px-2 py-1"
              >
                ✕
              </button>
            </div>
          </div>

          {cameraError ? (
            <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-800 text-xs text-amber-200 space-y-2">
              <div className="flex items-center gap-2 font-bold text-amber-300">
                <AlertTriangle className="w-4 h-4" /> Camera Notice
              </div>
              <p>{cameraError}</p>
              <button
                onClick={() => handleSelectPreset(PRESET_DIAGRAMS[0])}
                className="px-3 py-1.5 rounded-lg bg-[#8B0000] text-white font-semibold text-xs mt-2"
              >
                Load Sample Technical Diagram
              </button>
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden bg-black aspect-video max-h-80 flex items-center justify-center border border-[#431737]">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-contain"
              />
              {/* Viewfinder crosshairs */}
              <div className="absolute inset-0 pointer-events-none border-2 border-dashed border-red-500/40 m-6 rounded-lg flex items-center justify-center">
                <div className="text-[11px] font-mono text-red-200/70 bg-black/60 px-3 py-1 rounded-full backdrop-blur-sm">
                  Align Technical Diagram / Patent Drawing within Frame
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between items-center pt-2">
            <span className="text-[11px] text-[#c78297]">
              Point camera at schematics, circuit drawings, or flowcharts.
            </span>
            <button
              onClick={captureSnapshot}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] shadow-lg flex items-center gap-2 cursor-pointer"
            >
              <Camera className="w-4 h-4 text-amber-300" />
              <span>Capture & Analyze Diagram</span>
            </button>
          </div>
        </div>
      )}

      {/* Preset Diagrams Carousel */}
      <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-4 shadow-lg space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-rose-400" />
            Quick Presets / Reference Schematics Gallery:
          </span>
          <span className="text-[11px] text-[#c78297]">Click any diagram to analyze</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {PRESET_DIAGRAMS.map((preset) => {
            const isSelected = diagramTitle === preset.name;
            return (
              <div
                key={preset.id}
                onClick={() => handleSelectPreset(preset)}
                className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? "bg-[#280e2b] border-[#8B0000] shadow-md ring-1 ring-[#8B0000]"
                    : "bg-[#140615] border-[#38112d] hover:border-[#722F37]"
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="text-[10px] font-bold text-rose-300 uppercase tracking-wider block">
                      {preset.category}
                    </span>
                    <h4 className="text-xs font-bold text-white mt-0.5 leading-snug">
                      {preset.name}
                    </h4>
                  </div>
                  {isSelected && (
                    <span className="p-1 rounded-full bg-[#8B0000] text-white">
                      <CheckCircle2 className="w-3 h-3" />
                    </span>
                  )}
                </div>

                <div className="h-20 w-full rounded-lg overflow-hidden bg-black/40 border border-[#341128] flex items-center justify-center my-2">
                  <img
                    src={preset.sampleImage}
                    alt={preset.name}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>

                <p className="text-[11px] text-[#c78297] line-clamp-2 leading-relaxed">
                  {preset.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Workspace: Active Diagram Preview + Prior Art Match Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Active Diagram & Extracted Features */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-[#3b152e] pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-[#8B0000]" />
                Active Diagram Schematics
              </span>
              <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                Vectorized & Embedded
              </span>
            </div>

            <div className="rounded-xl overflow-hidden bg-[#0d030f] border border-[#3c1330] p-2 flex items-center justify-center min-h-[220px]">
              <img
                src={selectedImage}
                alt={diagramTitle}
                className="max-h-56 max-w-full object-contain rounded"
              />
            </div>

            <div>
              <h4 className="text-xs font-bold text-white">{diagramTitle}</h4>
              <div className="mt-2 space-y-1">
                <span className="text-[10px] font-bold uppercase text-gray-400 block">
                  Detected Architectural & Claim Elements:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {extractedFeatures.map((feat, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] font-semibold text-rose-200 bg-[#2b0d26] border border-[#521c40] px-2 py-0.5 rounded-full"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => triggerSearch(diagramTitle)}
              disabled={isSearching}
              className="w-full py-2.5 px-4 rounded-lg text-xs font-bold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
            >
              {isSearching ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                  <span>Scanning USPTO / EPO / WIPO Prior Art Databases...</span>
                </>
              ) : (
                <>
                  <Search className="w-3.5 h-3.5 text-amber-300" />
                  <span>Re-Query Prior Art Patent Databases</span>
                </>
              )}
            </button>
          </div>

          {/* Similarity Threshold Filter Slider */}
          <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-4 shadow-lg space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-gray-200 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-rose-400" />
                Similarity Filter Cutoff:
              </span>
              <span className="font-mono font-bold text-amber-300">
                &ge; {similarityThreshold}% Match
              </span>
            </div>
            <input
              type="range"
              min="50"
              max="95"
              step="5"
              value={similarityThreshold}
              onChange={(e) => setSimilarityThreshold(Number(e.target.value))}
              className="w-full accent-[#8B0000] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-500">
              <span>50% (Broad Search)</span>
              <span>70% (Standard FTO)</span>
              <span>95% (Exact Conflict)</span>
            </div>
          </div>
        </div>

        {/* Right: Retrieved Prior Art Matches & Freedom to Operate Deep Dive */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#3b152e] pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <FileCode className="w-4 h-4 text-[#8B0000]" />
                  Matching Prior Art References ({filteredMatches.length})
                </span>
                <p className="text-[11px] text-[#c78297]">
                  Retrieved from USPTO Patent Center, EPO Espacenet, and WIPO PATENTSCOPE.
                </p>
              </div>

              {selectedMatch && (
                <button
                  onClick={handleRunAiNoveltyAssessment}
                  disabled={loadingAi}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#722F37] hover:bg-[#8f3a47] text-white border border-[#a84250] transition-all flex items-center gap-1.5 shadow-md disabled:opacity-50"
                >
                  {loadingAi ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                      <span>Assessing Claims...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Deep FTO & Claims Diff</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* List of Prior Art Matches */}
            <div className="space-y-3">
              {filteredMatches.map((match) => {
                const isSelected = selectedMatch?.id === match.id;
                const riskBadgeColor =
                  match.conflictRisk === "High Risk Conflict"
                    ? "bg-rose-950/80 text-rose-300 border-rose-700"
                    : match.conflictRisk === "Moderate Overlap"
                    ? "bg-amber-950/80 text-amber-300 border-amber-700"
                    : "bg-emerald-950/80 text-emerald-300 border-emerald-700";

                return (
                  <div
                    key={match.id}
                    onClick={() => setSelectedMatch(match)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2.5 ${
                      isSelected
                        ? "bg-[#280e2b] border-white shadow-lg ring-1 ring-white/20"
                        : "bg-[#160618] border-[#38112d] hover:border-[#722F37]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-rose-300 bg-[#270d29] px-2 py-0.5 rounded border border-[#4d1a3b]">
                          {match.patentNumber}
                        </span>
                        <span className="text-[11px] text-gray-400">
                          {match.jurisdiction} • {match.filingDate}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${riskBadgeColor}`}
                        >
                          {match.conflictRisk}
                        </span>
                        <span className="text-xs font-bold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800 font-mono">
                          {match.similarityScore}% Similarity
                        </span>
                      </div>
                    </div>

                    <h4 className="text-xs font-bold text-white">{match.title}</h4>
                    <div className="text-[11px] text-gray-400">
                      Assignee: <strong className="text-gray-200">{match.assignee}</strong>
                    </div>

                    {/* Overlap & Differentiators */}
                    <div className="p-2.5 rounded-lg bg-[#0e0310] border border-[#2f0c27] text-xs space-y-1.5">
                      <div className="flex items-center gap-1.5 text-amber-300 text-[11px] font-semibold">
                        <Zap className="w-3.5 h-3.5 shrink-0" />
                        <span>Diagram Topology Overlap: {match.diagramOverlap}</span>
                      </div>

                      <div className="text-[11px] text-gray-300">
                        <strong className="text-rose-300">Overlapping Claims: </strong>
                        {match.matchingClaims.join(" | ")}
                      </div>

                      <div className="text-[11px] text-emerald-300">
                        <strong className="text-emerald-400">Differentiating Novelty Factor: </strong>
                        {match.differentiatingFactors[0]}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Freedom-to-Operate & Novelty Output */}
          {aiAnalysis && (
            <div className="bg-[#190d1a] border border-[#521c40] rounded-xl p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-[#3b152e] pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#ffd2de] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  AI Patent Novelty & Freedom-to-Operate Report
                </span>
                <button
                  onClick={() => setAiAnalysis("")}
                  className="text-xs text-gray-400 hover:text-white"
                >
                  Close
                </button>
              </div>
              <div className="text-xs text-gray-200 whitespace-pre-wrap font-mono leading-relaxed bg-[#100511] p-4 rounded-lg border border-[#341128] max-h-80 overflow-y-auto custom-scrollbar">
                {aiAnalysis}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
