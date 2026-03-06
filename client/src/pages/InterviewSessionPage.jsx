import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, Lightbulb, Clock, ArrowRight, Loader2, CheckCircle, XCircle, AlertTriangle, Code2, Mic, MicOff, Square } from 'lucide-react';
import toast from 'react-hot-toast';
import Editor from '@monaco-editor/react';
import api from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function InterviewSessionPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);
    const [answer, setAnswer] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [hintLoading, setHintLoading] = useState(false);
    const [hints, setHints] = useState([]);
    const [currentQ, setCurrentQ] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [timer, setTimer] = useState(0);
    const [feedback, setFeedback] = useState(null);
    const [codeAnswer, setCodeAnswer] = useState('');
    const [codeLang, setCodeLang] = useState('javascript');
    const [showCode, setShowCode] = useState(false);

    // ── Voice recording state ──
    const [isListening, setIsListening] = useState(false);
    const [voiceSupported, setVoiceSupported] = useState(false);
    const recognitionRef = useRef(null);
    const interimRef = useRef('');

    // Check browser support on mount
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            setVoiceSupported(true);
        }
    }, []);

    const startListening = useCallback(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) return;

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        // Store answer text at the moment recording starts so we can append to it
        const baseText = answer;

        recognition.onresult = (event) => {
            let interim = '';
            let final = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    final += transcript;
                } else {
                    interim += transcript;
                }
            }
            interimRef.current = interim;
            if (final) {
                setAnswer((prev) => {
                    const separator = prev && !prev.endsWith(' ') && !prev.endsWith('\n') ? ' ' : '';
                    return prev + separator + final;
                });
            }
        };

        recognition.onerror = (event) => {
            if (event.error === 'not-allowed') {
                toast.error('Microphone access denied. Please allow microphone permission.');
            } else if (event.error !== 'aborted') {
                toast.error(`Voice error: ${event.error}`);
            }
            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
            interimRef.current = '';
        };

        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
        toast('🎤 Listening... speak your answer', { duration: 2000 });
    }, [answer]);

    const stopListening = useCallback(() => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            recognitionRef.current = null;
        }
        setIsListening(false);
        interimRef.current = '';
    }, []);

    // Cleanup on unmount or question change
    useEffect(() => {
        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
                recognitionRef.current = null;
            }
        };
    }, [currentQ]);

    useEffect(() => {
        let cancelled = false;
        const loadSession = async () => {
            try {
                const { data } = await api.get(`/interviews/${id}`);
                if (cancelled) return;
                const interview = data.data.interview;

                if (interview.status === 'completed' || interview.status === 'abandoned') {
                    navigate(`/interviews/${id}/scorecard`);
                    return;
                }

                if (interview.status === 'pending') {
                    try {
                        const { data: started } = await api.post(`/interviews/${id}/start`);
                        if (cancelled) return;
                        setSession(started.data.interview);
                    } catch (startErr) {
                        if (cancelled) return;
                        // Interview may have been started by a concurrent call (React StrictMode)
                        const { data: retry } = await api.get(`/interviews/${id}`);
                        if (cancelled) return;
                        if (retry.data.interview.status === 'in-progress') {
                            setSession(retry.data.interview);
                        } else {
                            throw startErr;
                        }
                    }
                } else {
                    setSession(interview);
                }
                setLoading(false);
            } catch (e) {
                if (cancelled) return;
                toast.error('Failed to load interview');
                navigate('/interviews');
            }
        };
        loadSession();
        return () => { cancelled = true; };
    }, [id]);

    // Timer
    useEffect(() => {
        if (!session || session.status === 'completed') return;
        const interval = setInterval(() => setTimer((t) => t + 1), 1000);
        return () => clearInterval(interval);
    }, [session]);

    const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

    const questions = session?.questions || [];
    const currentQuestion = questions[currentQ];

    const handleSubmitAnswer = async () => {
        const finalAnswer = showCode ? codeAnswer : answer;
        if (!finalAnswer.trim()) { toast.error('Please provide an answer'); return; }
        stopListening();
        setSubmitting(true);
        setFeedback(null);
        try {
            const { data } = await api.post(`/interviews/${id}/answer`, {
                questionIndex: currentQ,
                answer: showCode ? '' : answer.trim(),
                codeAnswer: showCode ? codeAnswer : '',
                language: showCode ? codeLang : '',
                timeTaken: timer,
                mode: 'text',
            });
            const evalData = data.data.evaluation || {};
            setFeedback(evalData);
            setAnswers((prev) => [...prev, { question: currentQuestion, answer: answer.trim(), evaluation: evalData }]);
            toast.success(`Score: ${evalData.score || 0}%`);
        } catch (e) {
            toast.error('Failed to submit answer');
        } finally { setSubmitting(false); }
    };

    const handleNext = () => {
        if (currentQ < questions.length - 1) {
            stopListening();
            setCurrentQ((p) => p + 1);
            setAnswer('');
            setCodeAnswer('');
            setFeedback(null);
            setHints([]);
            setShowCode(false);
            setTimer(0);
        }
    };

    const handleComplete = async () => {
        try {
            await api.post(`/interviews/${id}/complete`);
            toast.success('Interview completed!');
            navigate(`/interviews/${id}/scorecard`);
        } catch { toast.error('Failed to complete'); }
    };

    const requestHint = async () => {
        setHintLoading(true);
        try {
            const { data } = await api.post(`/interviews/${id}/hint`, { questionIndex: currentQ });
            setHints((prev) => [...prev, data.data.hint]);
            toast('Hint revealed! (-5% score penalty)', { icon: '💡' });
        } catch { toast.error('No hints available'); }
        finally { setHintLoading(false); }
    };

    if (loading) return <LoadingSpinner text="Starting interview session..." />;

    return (
        <div className="max-w-4xl mx-auto animate-fade-in">
            {/* Progress Bar */}
            <div className="glass-card p-3 sm:p-4 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <span className="text-sm text-dark-400">Question {currentQ + 1} of {questions.length}</span>
                    <div className="flex items-center gap-3 sm:gap-4">
                        <span className="text-sm text-dark-400 flex items-center gap-1.5">
                            <Clock className="w-4 h-4" /> {formatTime(timer)}
                        </span>
                        <span className="badge badge-primary">{session?.interviewType}</span>
                    </div>
                </div>
                <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-500"
                        style={{ width: `${((currentQ + (feedback ? 1 : 0)) / questions.length) * 100}%` }} />
                </div>
            </div>

            {/* Question Card */}
            {currentQuestion && (
                <div className="glass-card p-4 sm:p-8 mb-6">
                    <div className="flex items-start gap-4 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center shrink-0">
                            <span className="text-primary-400 font-bold">{currentQ + 1}</span>
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-dark-100 leading-relaxed">{currentQuestion.question || currentQuestion.text || currentQuestion}</h2>
                            {currentQuestion.difficulty && (
                                <span className={`badge mt-2 ${currentQuestion.difficulty === 'hard' ? 'badge-danger' : currentQuestion.difficulty === 'medium' ? 'badge-warning' : 'badge-accent'}`}>
                                    {currentQuestion.difficulty}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Hints */}
                    {hints.length > 0 && (
                        <div className="mb-4 space-y-2">
                            {hints.map((hint, i) => (
                                <div key={i} className="flex items-start gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                                    <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                                    <p className="text-sm text-amber-200">{hint}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Answer Input */}
                    {!feedback && (
                        <div className="space-y-4">
                            {/* Toggle Code/Voice mode for code questions */}
                            {currentQuestion.codeRequired && (
                                <div className="flex flex-wrap items-center gap-3 pb-2">
                                    <button
                                        onClick={() => { stopListening(); setShowCode(false); }}
                                        className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                                            !showCode ? 'bg-primary-500/20 text-primary-400' : 'text-dark-400 hover:text-dark-200'
                                        }`}
                                    >
                                        <Mic className="w-4 h-4" /> Voice Answer
                                    </button>
                                    <button
                                        onClick={() => { stopListening(); setShowCode(true); }}
                                        className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                                            showCode ? 'bg-primary-500/20 text-primary-400' : 'text-dark-400 hover:text-dark-200'
                                        }`}
                                    >
                                        <Code2 className="w-4 h-4" /> Code Editor
                                    </button>
                                    {showCode && (
                                        <select
                                            value={codeLang}
                                            onChange={(e) => setCodeLang(e.target.value)}
                                            className="ml-auto text-sm bg-dark-800 border border-dark-700 text-dark-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-primary-500/50"
                                        >
                                            <option value="javascript">JavaScript</option>
                                            <option value="python">Python</option>
                                            <option value="java">Java</option>
                                            <option value="cpp">C++</option>
                                            <option value="typescript">TypeScript</option>
                                            <option value="go">Go</option>
                                            <option value="rust">Rust</option>
                                        </select>
                                    )}
                                </div>
                            )}

                            {showCode ? (
                                <div className="rounded-xl overflow-hidden border border-dark-700">
                                    <Editor
                                        height="300px"
                                        language={codeLang}
                                        theme="vs-dark"
                                        value={codeAnswer}
                                        onChange={(val) => setCodeAnswer(val || '')}
                                        options={{
                                            minimap: { enabled: false },
                                            fontSize: 14,
                                            lineNumbers: 'on',
                                            scrollBeyondLastLine: false,
                                            automaticLayout: true,
                                            tabSize: 2,
                                            wordWrap: 'on',
                                            padding: { top: 12 },
                                        }}
                                    />
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {/* Mic Control Area */}
                                    <div className="flex flex-col items-center py-6">
                                        {!voiceSupported ? (
                                            <div className="text-center p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                                                <MicOff className="w-8 h-8 text-red-400 mx-auto mb-2" />
                                                <p className="text-sm text-red-300">Your browser doesn't support speech recognition.</p>
                                                <p className="text-xs text-dark-500 mt-1">Please use Chrome or Edge for voice interviews.</p>
                                            </div>
                                        ) : (
                                            <>
                                                {/* Big Mic Button */}
                                                <button
                                                    type="button"
                                                    onClick={isListening ? stopListening : startListening}
                                                    className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
                                                        isListening
                                                            ? 'bg-red-500/20 text-red-400 shadow-[0_0_40px_rgba(239,68,68,0.3)]'
                                                            : 'bg-primary-500/15 text-primary-400 hover:bg-primary-500/25 hover:shadow-[0_0_30px_rgba(57,255,20,0.2)]'
                                                    }`}
                                                >
                                                    {/* Pulsing rings when listening */}
                                                    {isListening && (
                                                        <>
                                                            <span className="absolute inset-0 rounded-full border-2 border-red-400/40 animate-ping" />
                                                            <span className="absolute -inset-2 rounded-full border border-red-400/20 animate-pulse" />
                                                        </>
                                                    )}
                                                    {isListening ? <Square className="w-7 h-7 relative z-10" /> : <Mic className="w-8 h-8 relative z-10" />}
                                                </button>

                                                <p className={`mt-3 text-sm font-medium ${isListening ? 'text-red-400' : 'text-dark-400'}`}>
                                                    {isListening ? (
                                                        <span className="flex items-center gap-2">
                                                            <span className="flex gap-0.5">
                                                                <span className="w-1 h-3 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                                                <span className="w-1 h-4 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                                                <span className="w-1 h-3 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                                                <span className="w-1 h-5 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '100ms' }} />
                                                                <span className="w-1 h-3 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '250ms' }} />
                                                            </span>
                                                            Listening... click to stop
                                                        </span>
                                                    ) : (
                                                        'Click to start speaking'
                                                    )}
                                                </p>
                                            </>
                                        )}
                                    </div>

                                    {/* Transcript (read-only) */}
                                    {answer && (
                                        <div className="relative">
                                            <div className="p-4 bg-dark-800/60 border border-dark-700/50 rounded-xl min-h-[80px] max-h-[200px] overflow-y-auto">
                                                <p className="text-xs text-dark-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                    <Mic className="w-3 h-3" /> Your spoken answer
                                                </p>
                                                <p className="text-dark-200 text-base leading-relaxed whitespace-pre-wrap">{answer}</p>
                                            </div>
                                            {/* Clear transcript button */}
                                            <button
                                                type="button"
                                                onClick={() => setAnswer('')}
                                                className="absolute top-3 right-3 text-dark-500 hover:text-red-400 transition-colors"
                                                title="Clear and re-record"
                                            >
                                                <XCircle className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}

                                    {!answer && !isListening && (
                                        <p className="text-center text-dark-500 text-sm">
                                            Speak your answer out loud — just like a real interview 🎯
                                        </p>
                                    )}
                                </div>
                            )}

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                                <button onClick={requestHint} disabled={hintLoading || hints.length >= 3} className="btn-ghost text-sm text-amber-400">
                                    {hintLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lightbulb className="w-4 h-4" />}
                                    Hint ({3 - hints.length} left)
                                </button>
                                <button onClick={handleSubmitAnswer} disabled={submitting || (!answer.trim() && !codeAnswer.trim())} className="btn-primary">
                                    {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Evaluating...</> : <><Send className="w-4 h-4" /> Submit Answer</>}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Feedback */}
                    {feedback && (
                        <div className="space-y-4 animate-slide-up">
                            {/* Score Header */}
                            <div className="flex items-center gap-4 p-5 rounded-xl bg-dark-900/60">
                                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold ${(feedback.score || 0) >= 70 ? 'bg-accent-500/20 text-accent-400' : (feedback.score || 0) >= 50 ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'
                                    }`}>
                                    {feedback.score || 0}%
                                </div>
                                <div>
                                    <h3 className="font-semibold text-dark-100">
                                        {(feedback.score || 0) >= 70 ? '✅ Great Answer!' : (feedback.score || 0) >= 50 ? '⚡ Decent, room to improve' : '📚 Needs more work'}
                                    </h3>
                                    <p className="text-sm text-dark-400 mt-1">{feedback.feedback || ''}</p>
                                </div>
                            </div>

                            {/* Speaking Skill Bars */}
                            <div className="p-4 rounded-xl bg-dark-800/40 border border-dark-700/40 space-y-3">
                                <h4 className="text-sm font-medium text-dark-200 flex items-center gap-1.5 mb-1">
                                    <Mic className="w-4 h-4 text-primary-400" /> Speaking Breakdown
                                </h4>
                                {[
                                    { label: 'Technical Accuracy', value: feedback.technicalAccuracy, color: 'bg-blue-500' },
                                    { label: 'Communication Clarity', value: feedback.communicationScore, color: 'bg-primary-500' },
                                    { label: 'Problem Solving', value: feedback.problemSolvingScore, color: 'bg-violet-500' },
                                    { label: 'Confidence & Delivery', value: feedback.confidenceScore, color: 'bg-amber-500' },
                                ].map((metric) => metric.value != null && (
                                    <div key={metric.label} className="space-y-1">
                                        <div className="flex justify-between text-xs">
                                            <span className="text-dark-400">{metric.label}</span>
                                            <span className={`font-semibold ${
                                                metric.value >= 70 ? 'text-accent-400' : metric.value >= 50 ? 'text-amber-400' : 'text-red-400'
                                            }`}>{metric.value}%</span>
                                        </div>
                                        <div className="h-1.5 bg-dark-700 rounded-full overflow-hidden">
                                            <div className={`h-full rounded-full transition-all duration-700 ${metric.color}`}
                                                style={{ width: `${metric.value}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Communication Tip */}
                            {feedback.communicationTip && (
                                <div className="flex items-start gap-3 p-4 bg-primary-500/5 border border-primary-500/20 rounded-xl">
                                    <span className="text-lg mt-0.5">🗣️</span>
                                    <div>
                                        <h4 className="text-sm font-medium text-primary-400 mb-1">Speaking Tip</h4>
                                        <p className="text-sm text-dark-300">{feedback.communicationTip}</p>
                                    </div>
                                </div>
                            )}

                            {/* Filler Words Warning */}
                            {feedback.fillerWordsDetected?.length > 0 && (
                                <div className="flex items-start gap-3 p-3 bg-amber-500/5 border border-amber-500/15 rounded-xl">
                                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                                    <p className="text-xs text-amber-300">
                                        <span className="font-medium">Filler words detected:</span>{' '}
                                        {feedback.fillerWordsDetected.map((w, i) => (
                                            <span key={i} className="inline-block px-1.5 py-0.5 bg-amber-500/10 rounded text-amber-400 mr-1 mb-0.5">{w}</span>
                                        ))}
                                    </p>
                                </div>
                            )}

                            {/* Strengths & Improvements */}
                            {(feedback.strengths?.length > 0 || feedback.improvements?.length > 0) && (
                                <div className="grid sm:grid-cols-2 gap-4">
                                    {feedback.strengths?.length > 0 && (
                                        <div className="p-4 rounded-xl bg-accent-500/5 border border-accent-500/20">
                                            <h4 className="text-sm font-medium text-accent-400 mb-2 flex items-center gap-1"><CheckCircle className="w-4 h-4" /> Strengths</h4>
                                            <ul className="space-y-1">{feedback.strengths.map((s, i) => <li key={i} className="text-sm text-dark-300">• {s}</li>)}</ul>
                                        </div>
                                    )}
                                    {feedback.improvements?.length > 0 && (
                                        <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
                                            <h4 className="text-sm font-medium text-amber-400 mb-2 flex items-center gap-1"><AlertTriangle className="w-4 h-4" /> Improvements</h4>
                                            <ul className="space-y-1">{feedback.improvements.map((s, i) => <li key={i} className="text-sm text-dark-300">• {s}</li>)}</ul>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="flex justify-end gap-3">
                                {currentQ < questions.length - 1 ? (
                                    <button onClick={handleNext} className="btn-primary">
                                        Next Question <ArrowRight className="w-4 h-4" />
                                    </button>
                                ) : (
                                    <button onClick={handleComplete} className="btn-accent text-lg px-6">
                                        <CheckCircle className="w-5 h-5" /> Complete Interview
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Answered questions indicators */}
            <div className="flex items-center gap-2 flex-wrap mt-6">
                {questions.map((_, i) => (
                    <div key={i} className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-medium transition-all ${i === currentQ ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30' :
                            i < currentQ + (feedback ? 1 : 0) ? 'bg-accent-500/20 text-accent-400' : 'bg-dark-700 text-dark-500'
                        }`}>
                        {i + 1}
                    </div>
                ))}
            </div>
        </div>
    );
}
