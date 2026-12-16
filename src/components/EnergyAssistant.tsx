import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Loader2,
  Mic,
  Send,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/catalog';
import type { ProductCategory } from '../data/catalog';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface EnergyAssistantProps {
  currentCategoryName?: string;
  onSelectProduct: (category: ProductCategory) => void;
  onNavigateSection: (sectionId: string) => void;
}

const STARTER_QUESTIONS = [
  'Which battery is best for home inverter backup?',
  'Compare Solar C10 batteries vs Lithium-Ion packs',
  'How can I apply to become a dealer?',
];

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read recorded audio.'));
    reader.readAsDataURL(blob);
  });
}

export function EnergyAssistant({
  currentCategoryName,
  onSelectProduct,
  onNavigateSection,
}: EnergyAssistantProps) {
  const [open, setOpen] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! I am the POWERCORE ENERGY Advisor. Ask me by text or voice about automotive, inverter, solar, lithium-ion, or EV batteries, sample specs, or becoming a dealer.',
    },
  ]);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [recording, setRecording] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [micPermission, setMicPermission] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, chatLoading, transcribing]);

  useEffect(() => {
    if (open && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .then((status) => {
          if (status.state === 'granted' || status.state === 'denied' || status.state === 'prompt') {
            setMicPermission(status.state);
          }
          status.onchange = () => {
            if (status.state === 'granted' || status.state === 'denied' || status.state === 'prompt') {
              setMicPermission(status.state);
            }
          };
        })
        .catch(() => {
          // Permissions API unsupported in some embedded browsers
        });
    }
  }, [open]);

  const requestMicrophonePermission = async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('Microphone recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicPermission('granted');
    } catch {
      setMicPermission('denied');
      setErrorMsg('Microphone permission was blocked. Allow microphone access in browser settings.');
    }
  };

  useEffect(() => {
    return () => {
      stopAudioPlayback();
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopAudioPlayback = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.src = '';
      audioPlayerRef.current = null;
    }
    setSpeakingMessageId(null);
  };

  const speakMessage = async (messageId: string, text: string) => {
    if (speakingMessageId === messageId) {
      stopAudioPlayback();
      return;
    }

    stopAudioPlayback();
    setLoadingAudioId(messageId);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/assistant/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };
      if (!res.ok || !data.audioBase64) {
        throw new Error(data.error || 'Voice playback unavailable.');
      }

      const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
      audioPlayerRef.current = audio;
      setSpeakingMessageId(messageId);

      audio.onended = () => {
        setSpeakingMessageId(null);
        audioPlayerRef.current = null;
      };
      audio.onerror = () => {
        setSpeakingMessageId(null);
        audioPlayerRef.current = null;
      };
      await audio.play();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to play voice response.');
    } finally {
      setLoadingAudioId(null);
    }
  };

  const sendMessage = async (overrideText?: string) => {
    const trimmed = (overrideText ?? input).trim();
    if (!trimmed || chatLoading || transcribing) return;

    setErrorMsg(null);
    if (!overrideText) setInput('');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setChatLoading(true);

    try {
      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          currentCategory: currentCategoryName || undefined,
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Assistant failed to respond.');
      }

      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
      };
      setMessages((prev) => [...prev, botMsg]);

      if (autoSpeak) {
        void speakMessage(botMsg.id, botMsg.text);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach assistant.');
    } finally {
      setChatLoading(false);
    }
  };

  const toggleVoiceRecording = async () => {
    setErrorMsg(null);

    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('Microphone recording is not supported in this browser.');
      return;
    }

    stopAudioPlayback();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      chunksRef.current = [];

      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;

        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];

        if (blob.size < 400) {
          setErrorMsg('Recording was too short. Tap the mic and speak clearly.');
          return;
        }

        setTranscribing(true);
        try {
          const audioBase64 = await blobToBase64(blob);
          const res = await fetch('/api/assistant/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64, mimeType }),
          });
          const data = (await res.json()) as { transcript?: string; error?: string };
          if (!res.ok || !data.transcript) {
            throw new Error(data.error || 'Could not transcribe audio.');
          }
          setTranscribing(false);
          await sendMessage(data.transcript);
        } catch (err) {
          setTranscribing(false);
          setErrorMsg(err instanceof Error ? err.message : 'Voice transcription failed.');
        }
      };

      recorder.start();
      setMicPermission('granted');
      setRecording(true);
    } catch {
      setMicPermission('denied');
      setErrorMsg('Microphone permission denied. Allow microphone access in your browser or type your question.');
    }
  };

  const detectSuggestedActions = (text: string) => {
    const lower = text.toLowerCase();
    const matchedCategory = PRODUCT_CATEGORIES.find((cat) =>
      lower.includes(cat.name.toLowerCase()) ||
      lower.includes(cat.name.replace(' Batteries', '').toLowerCase())
    );
    const mentionsQuote = lower.includes('quote') || lower.includes('enquiry') || lower.includes('pricing');
    const mentionsDealer = lower.includes('dealer') || lower.includes('distributor') || lower.includes('partner');
    return { matchedCategory, mentionsQuote, mentionsDealer };
  };

  return (
    <>
      {/* Floating Assistant Launcher */}
      {!open && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setOpen(true)}
          aria-label="Open POWERCORE AI Voice and Chat Assistant"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#171C24] dark:bg-[#B51224] text-white border border-white/15 shadow-xl hover:shadow-2xl transition-shadow cursor-pointer"
        >
          <span className="w-8 h-8 rounded-full bg-[#B51224] dark:bg-[#171C24] flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </span>
          <span className="text-xs sm:text-sm font-semibold whitespace-nowrap pr-1">
            PowerCore AI &amp; Voice
          </span>
        </motion.button>
      )}

      {/* Assistant Drawer */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            aria-label="POWERCORE AI & Voice Assistant"
            className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[410px] h-[min(580px,82vh)] rounded-2xl bg-white dark:bg-[#151B24] border border-[#E8EDF2] dark:border-white/15 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-[#171C24] text-white flex items-center justify-between gap-3 border-b border-white/10">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#B51224] flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-sm font-bold truncate">POWERCORE Energy Advisor</h2>
                  <p className="text-[11px] text-[#E8EDF2]/75 truncate">AI Chat &amp; Voice Assistant</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const next = !autoSpeak;
                    setAutoSpeak(next);
                    if (!next) stopAudioPlayback();
                  }}
                  title={autoSpeak ? 'Mute automatic voice replies' : 'Enable automatic voice replies'}
                  aria-label={autoSpeak ? 'Mute automatic voice replies' : 'Enable automatic voice replies'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                    autoSpeak ? 'bg-[#B51224] text-white' : 'bg-white/10 text-[#E8EDF2]/80 hover:bg-white/20'
                  }`}
                >
                  {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>Voice {autoSpeak ? 'On' : 'Off'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopAudioPlayback();
                    setOpen(false);
                  }}
                  aria-label="Close assistant"
                  className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-[#E8EDF2] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Message Thread */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8FAFC] dark:bg-[#0E1218]">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const actions = !isUser ? detectSuggestedActions(msg.text) : null;
                const isSpeaking = speakingMessageId === msg.id;
                const isLoadingAudio = loadingAudioId === msg.id;

                return (
                  <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                        isUser
                          ? 'bg-[#B51224] text-white'
                          : 'bg-white dark:bg-[#171C24] text-[#171C24] dark:text-[#E8EDF2] border border-[#E8EDF2] dark:border-white/10 shadow-xs'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.text}</p>

                      {!isUser && (
                        <div className="mt-2.5 pt-2 border-t border-[#E8EDF2] dark:border-white/10 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => speakMessage(msg.id, msg.text)}
                            disabled={isLoadingAudio}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B6470] dark:text-[#94A3B8] hover:text-[#B51224] dark:hover:text-white cursor-pointer"
                          >
                            {isLoadingAudio ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : isSpeaking ? (
                              <Square className="w-3 h-3 text-[#B51224]" />
                            ) : (
                              <Volume2 className="w-3 h-3" />
                            )}
                            <span>{isLoadingAudio ? 'Loading audio...' : isSpeaking ? 'Stop' : 'Listen'}</span>
                          </button>

                          {actions?.matchedCategory && (
                            <button
                              type="button"
                              onClick={() => {
                                onSelectProduct(actions.matchedCategory!);
                              }}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B51224] hover:underline cursor-pointer"
                            >
                              <span>View {actions.matchedCategory.name}</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}

                          {actions?.mentionsQuote && (
                            <button
                              type="button"
                              onClick={() => onNavigateSection('enquiry-form')}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B51224] hover:underline cursor-pointer"
                            >
                              <span>Get a Quote</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}

                          {actions?.mentionsDealer && (
                            <button
                              type="button"
                              onClick={() => onNavigateSection('become-a-dealer')}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B51224] hover:underline cursor-pointer"
                            >
                              <span>Become a Dealer</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Quick Starter Prompts on first message */}
              {messages.length === 1 && !chatLoading && (
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] font-semibold text-[#5B6470] dark:text-[#94A3B8]">
                    Try asking:
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {STARTER_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendMessage(q)}
                        className="text-left px-3 py-2 rounded-lg bg-white dark:bg-[#171C24] border border-[#E8EDF2] dark:border-white/10 hover:border-[#B51224]/50 text-xs font-medium text-[#171C24] dark:text-[#E8EDF2] transition-colors cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(chatLoading || transcribing) && (
                <div className="flex items-start">
                  <div className="rounded-xl px-4 py-3 bg-white dark:bg-[#171C24] border border-[#E8EDF2] dark:border-white/10 text-xs text-[#5B6470] dark:text-[#94A3B8] flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#B51224]" />
                    <span>{transcribing ? 'Transcribing voice...' : 'Checking POWERCORE engineering specs...'}</span>
                  </div>
                </div>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Mic Permission Prompt Banner */}
            {micPermission !== 'granted' && !recording && (
              <div className="px-4 py-2 bg-[#F4F6F9] dark:bg-[#1C2430] border-t border-[#E8EDF2] dark:border-white/10 text-[11px] text-[#5B6470] dark:text-[#94A3B8] flex items-center justify-between gap-2">
                <span className="truncate">
                  {micPermission === 'denied'
                    ? 'Mic access blocked in browser settings.'
                    : 'Enable microphone to ask questions by voice.'}
                </span>
                <button
                  type="button"
                  onClick={requestMicrophonePermission}
                  className="px-2.5 py-1 rounded bg-[#171C24] dark:bg-[#B51224] text-white font-semibold shrink-0 cursor-pointer hover:opacity-90"
                >
                  {micPermission === 'denied' ? 'Retry Mic' : 'Allow Mic'}
                </button>
              </div>
            )}

            {/* Inline Error or Recording Indicator */}
            {errorMsg && (
              <div className="px-4 py-2 bg-red-50 dark:bg-red-950/60 border-t border-red-200 dark:border-red-500/30 text-xs text-red-800 dark:text-red-200 flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-[#B51224] shrink-0" />
                <span className="truncate flex-1">{errorMsg}</span>
              </div>
            )}

            {recording && (
              <div className="px-4 py-2 bg-[#B51224] text-white text-xs font-semibold flex items-center justify-between">
                <span>Recording voice question... tap Stop when done.</span>
                <button
                  type="button"
                  onClick={toggleVoiceRecording}
                  className="px-2 py-0.5 rounded bg-white text-[#B51224] font-bold text-[11px] cursor-pointer"
                >
                  Stop
                </button>
              </div>
            )}

            {/* Input & Microphone Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage();
              }}
              className="p-3 bg-white dark:bg-[#151B24] border-t border-[#E8EDF2] dark:border-white/10 flex items-center gap-2"
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={toggleVoiceRecording}
                disabled={chatLoading || transcribing}
                aria-label={recording ? 'Stop recording' : 'Start voice input'}
                title={recording ? 'Stop voice recording' : 'Speak your question'}
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                  recording
                    ? 'bg-[#B51224] text-white'
                    : 'bg-[#F4F6F9] dark:bg-[#1C2430] text-[#171C24] dark:text-white hover:bg-[#E8EDF2] dark:hover:bg-white/10'
                }`}
              >
                {recording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </motion.button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={recording || transcribing}
                placeholder={recording ? 'Listening...' : 'Ask about batteries or speak...'}
                aria-label="Message POWERCORE AI Advisor"
                className="flex-1 min-w-0 px-3 py-2 min-h-[40px] rounded-lg border border-[#E8EDF2] dark:border-white/15 bg-[#F8FAFC] dark:bg-[#0E1218] text-sm text-[#171C24] dark:text-white placeholder:text-[#5B6470]/70 dark:placeholder:text-[#94A3B8]/60 focus:outline-none focus:border-[#B51224]"
              />

              <motion.button
                type="submit"
                whileTap={{ scale: 0.92 }}
                disabled={!input.trim() || chatLoading || transcribing || recording}
                aria-label="Send message"
                className="w-10 h-10 rounded-lg bg-[#B51224] hover:bg-[#960D1C] disabled:opacity-45 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </motion.button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
