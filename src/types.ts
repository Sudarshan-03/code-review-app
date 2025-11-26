export interface Issue {
    id: string;
    type: 'error' | 'warning' | 'info' | 'suggestion';
    category: 'readability' | 'modularity' | 'bug' | 'naming' | 'best-practice' | 'error-handling';
    title: string;
    description: string;
    line?: number;
    code?: string;
    suggestion?: string;
}

export interface QualityScore {
    overall: number;
    readability: number;
    modularity: number;
    maintainability: number;
    errorHandling: number;
}

export interface AnalysisResult {
    issues: Issue[];
    qualityScore: QualityScore;
    recommendations: string[];
    codeMetrics: {
        linesOfCode: number;
        complexity: number;
        duplicateCode: number;
        commentRatio: number;
    };
    language: string;
}

export interface CodeInputProps {
    onAnalyze: (code: string, language: string) => void;
    isAnalyzing: boolean;
}

export interface AnalysisResultsProps {
    result: AnalysisResult;
    onReset: () => void;
}
