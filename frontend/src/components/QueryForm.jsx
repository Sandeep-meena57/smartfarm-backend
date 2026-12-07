import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Mic, MicOff, Send } from 'lucide-react';
import { submitQuery } from '../api/queries';
import { parseApiError } from '../api/client';
import { Button, Card, ErrorState, Textarea, useToast } from './ui';

const MAX_LENGTH = 1000;

function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export default function QueryForm({ onSubmitted }) {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();

  const [questions, setQuestions] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [clientError, setClientError] = useState(null);
  const [errorState, setErrorState] = useState(null);
  const [sentSuccess, setSentSuccess] = useState(false);

  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const speechSupported = Boolean(getSpeechRecognitionCtor());

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore abort errors
      }
    };
  }, []);

  const handleToggleVoice = () => {
    const SpeechRecognitionCtor = getSpeechRecognitionCtor();
    if (!SpeechRecognitionCtor) return;

    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore stop errors
      }
      setListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = i18n.language?.startsWith('hi') ? 'hi-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcriptParts = [];
        for (let i = event.resultIndex || 0; i < event.results.length; i += 1) {
          const piece = event.results[i]?.[0]?.transcript;
          if (piece) transcriptParts.push(piece.trim());
        }
        const spoken = transcriptParts.join(' ').trim();
        if (spoken) {
          setQuestions((prev) => {
            const separator = prev && !/\s$/.test(prev) ? ' ' : '';
            return `${prev}${separator}${spoken}`.slice(0, MAX_LENGTH);
          });
          setClientError(null);
          setSentSuccess(false);
        }
      };

      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);

      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  };

  const performSubmit = async () => {
    const trimmed = questions.trim();
    if (!trimmed) {
      setClientError(t('askExpert.questionRequired'));
      return;
    }

    setSubmitting(true);
    setClientError(null);
    setErrorState(null);
    setSentSuccess(false);

    try {
      const created = await submitQuery(trimmed);
      setQuestions('');
      setSentSuccess(true);
      showToast({ message: t('askExpert.sentSuccess'), tone: 'success' });
      onSubmitted(created);
    } catch (error) {
      setErrorState(parseApiError(error, t));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performSubmit();
  };

  const inlineFieldError = clientError || errorState?.fieldErrors?.questions;

  return (
    <Card className="p-5">
      {sentSuccess && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2 rounded-[6px] border border-accent/35 bg-accent-soft px-3.5 py-2.5 text-sm font-medium text-accent"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t('askExpert.sentSuccess')}</span>
        </div>
      )}

      {errorState?.message && !errorState?.fieldErrors?.questions && (
        <div className="mb-4">
          <ErrorState
            message={errorState.message}
            isNetworkError={errorState.isNetworkError}
            retryLabel={errorState.isNetworkError ? t('errors.retry') : undefined}
            onRetry={errorState.isNetworkError ? performSubmit : undefined}
          />
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="expert-question" className="text-sm font-semibold text-text">
            {t('askExpert.questionLabel')}
          </label>
          <span
            className={`text-xs font-medium tabular-nums ${
              questions.length >= MAX_LENGTH ? 'text-danger' : 'text-muted'
            }`}
          >
            {t('askExpert.charCount', { count: questions.length })}
          </span>
        </div>

        <Textarea
          id="expert-question"
          rows={4}
          maxLength={MAX_LENGTH}
          value={questions}
          onChange={(e) => {
            setQuestions(e.target.value);
            if (clientError) setClientError(null);
            if (sentSuccess) setSentSuccess(false);
          }}
          placeholder={t('askExpert.questionPlaceholder')}
          error={inlineFieldError}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            {speechSupported ? (
              <Button
                type="button"
                variant={listening ? 'danger' : 'secondary'}
                onClick={handleToggleVoice}
                disabled={submitting}
                aria-pressed={listening}
                aria-label={listening ? t('askExpert.voiceStop') : t('askExpert.voiceStart')}
              >
                {listening ? (
                  <>
                    <MicOff className="h-4 w-4 animate-pulse" aria-hidden="true" />
                    <span>{t('askExpert.listening')}</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" aria-hidden="true" />
                    <span>{t('askExpert.voiceStart')}</span>
                  </>
                )}
              </Button>
            ) : (
              <span className="text-xs text-muted">{t('askExpert.notebookHint')}</span>
            )}
          </div>

          <Button type="submit" loading={submitting}>
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? t('askExpert.sending') : t('askExpert.send')}</span>
          </Button>
        </div>
      </form>
    </Card>
  );
}
