export interface TranscriptSegment {
  id: string;
  speaker: string;
  start: number; // in seconds
  timestamp: string;
  text: string;
  end?: number;
}

export const TOPIC_TRANSCRIPTS: Record<string, TranscriptSegment[]> = {
  "Java in 100 Seconds": [
    {
      id: "s1",
      speaker: "Speaker 1",
      start: 0,
      timestamp: "00:00",
      text: "Welcome to this concise overview of the Java programming language and runtime ecosystem.",
    },
    {
      id: "s2",
      speaker: "Speaker 1",
      start: 8,
      timestamp: "00:08",
      text: "Java was originally developed by James Gosling at Sun Microsystems in 1995 with the philosophy 'Write Once, Run Anywhere'.",
    },
    {
      id: "s3",
      speaker: "Speaker 1",
      start: 24,
      timestamp: "00:24",
      text: "Source code compiles into intermediate bytecode executed by the Java Virtual Machine, allowing platform independence.",
    },
    {
      id: "s4",
      speaker: "Speaker 1",
      start: 42,
      timestamp: "00:42",
      text: "Memory management is handled automatically via generational garbage collection, minimizing manual deallocation errors.",
    },
    {
      id: "s5",
      speaker: "Speaker 1",
      start: 62,
      timestamp: "01:02",
      text: "Object-oriented principles like encapsulation, inheritance, polymorphism, and abstraction form the core architecture.",
    },
    {
      id: "s6",
      speaker: "Speaker 1",
      start: 84,
      timestamp: "01:24",
      text: "Modern Java features include lambda expressions, records, stream pipelines, and high-throughput virtual threads.",
    },
    {
      id: "s7",
      speaker: "Speaker 1",
      start: 105,
      timestamp: "01:45",
      text: "In conclusion, Java remains a cornerstone of enterprise backends, cloud distributed systems, and Android development.",
    },
  ],
  "Python in 2 Minutes!": [
    {
      id: "s1",
      speaker: "Speaker 1",
      start: 0,
      timestamp: "00:00",
      text: "Python is a high-level, interpreted programming language celebrated for readability and clean syntax.",
    },
    {
      id: "s2",
      speaker: "Speaker 1",
      start: 12,
      timestamp: "00:12",
      text: "Created by Guido van Rossum in 1991, Python emphasizes expressive, human-readable code utilizing indentation.",
    },
    {
      id: "s3",
      speaker: "Speaker 1",
      start: 28,
      timestamp: "00:28",
      text: "It supports multiple programming paradigms including object-oriented, procedural, and functional paradigms.",
    },
    {
      id: "s4",
      speaker: "Speaker 1",
      start: 50,
      timestamp: "00:50",
      text: "Dynamic typing and an extensive standard library make it exceptionally fast for rapid application prototyping.",
    },
    {
      id: "s5",
      speaker: "Speaker 1",
      start: 72,
      timestamp: "01:12",
      text: "Python dominates Artificial Intelligence and Data Science through frameworks like PyTorch, TensorFlow, and Pandas.",
    },
    {
      id: "s6",
      speaker: "Speaker 1",
      start: 95,
      timestamp: "01:35",
      text: "Web servers built with FastAPI and Django power modern microservices with asynchronous non-blocking performance.",
    },
    {
      id: "s7",
      speaker: "Speaker 1",
      start: 118,
      timestamp: "01:58",
      text: "That wraps up our fast introduction to Python essentials and ecosystem tools.",
    },
  ],
  "SQL Explained in 100 Seconds": [
    {
      id: "s1",
      speaker: "Speaker 1",
      start: 0,
      timestamp: "00:00",
      text: "Structured Query Language, or SQL, is the universal standard language for managing relational database systems.",
    },
    {
      id: "s2",
      speaker: "Speaker 1",
      start: 14,
      timestamp: "00:14",
      text: "Relational engines organize data into structured tables composed of defined columns, rows, and relational keys.",
    },
    {
      id: "s3",
      speaker: "Speaker 1",
      start: 32,
      timestamp: "00:32",
      text: "Core operations fall into DDL for schema definition and DML for querying, inserting, updating, and deleting records.",
    },
    {
      id: "s4",
      speaker: "Speaker 1",
      start: 52,
      timestamp: "00:52",
      text: "Relational JOIN operations enable multi-table queries connecting foreign keys to primary keys with high efficiency.",
    },
    {
      id: "s5",
      speaker: "Speaker 1",
      start: 75,
      timestamp: "01:15",
      text: "ACID transactions guarantee atomicity, consistency, isolation, and durability across high-volume transactions.",
    },
    {
      id: "s6",
      speaker: "Speaker 1",
      start: 98,
      timestamp: "01:38",
      text: "Popular engines include PostgreSQL, MySQL, and SQLite, forming the bedrock of modern data storage.",
    },
  ],
  "NLP & Transformers Architecture": [
    {
      id: "s1",
      speaker: "Speaker 1",
      start: 0,
      timestamp: "00:00",
      text: "Natural Language Processing has undergone a monumental shift with the advent of Attention and Transformer networks.",
    },
    {
      id: "s2",
      speaker: "Speaker 1",
      start: 15,
      timestamp: "00:15",
      text: "Traditional recurrent models like LSTMs processed tokens sequentially, leading to context bottlenecks over long sequences.",
    },
    {
      id: "s3",
      speaker: "Speaker 1",
      start: 35,
      timestamp: "00:35",
      text: "Self-attention mechanisms allow models like BERT, BART, and GPT to compute pairwise relationships between all tokens simultaneously.",
    },
    {
      id: "s4",
      speaker: "Speaker 1",
      start: 60,
      timestamp: "01:00",
      text: "Encoder-decoder models ingest raw audio transcripts or document texts to synthesize abstractive bullet summaries.",
    },
    {
      id: "s5",
      speaker: "Speaker 1",
      start: 90,
      timestamp: "01:30",
      text: "Timestamp alignment connects transcript segments directly to video key moments for instant semantic navigation.",
    },
  ],
};

/**
 * Resolve transcript segments dynamically from video object or topic fallback.
 */
export const resolveTranscriptSegments = (video: any): TranscriptSegment[] => {
  if (video?.segments && Array.isArray(video.segments) && video.segments.length > 2) {
    return video.segments.map((s: any, idx: number) => ({
      id: s.id || `s_${idx}`,
      speaker: s.speaker || "Speaker 1",
      start: typeof s.start === "number" ? s.start : 0,
      timestamp:
        s.timestamp ||
        (typeof s.start === "number"
          ? `${Math.floor(s.start / 60)
              .toString()
              .padStart(2, "0")}:${(Math.floor(s.start) % 60).toString().padStart(2, "0")}`
          : "00:00"),
      text: s.text || s.transcript || "",
      end: s.end,
    }));
  }
  if (
    video?.transcript_segments &&
    Array.isArray(video.transcript_segments) &&
    video.transcript_segments.length > 0
  ) {
    return video.transcript_segments;
  }
  if (video?.title && TOPIC_TRANSCRIPTS[video.title]) {
    return TOPIC_TRANSCRIPTS[video.title];
  }
  return TOPIC_TRANSCRIPTS["Python in 2 Minutes!"];
};
