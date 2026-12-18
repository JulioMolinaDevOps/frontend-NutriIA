import { useRef, useState } from 'react';
import axios from 'axios';
import { aiService } from '../services/api';
import { useNotificationSystem } from '../context/NotificationContext';
import { detectMessageActions } from '../utils/recipe-parser';
import { useSpeechSynthesis } from './useSpeechSynthesis';

const VOICE_ENABLED_KEY = 'nutriai_voice_enabled';
const VOICE_PROFILE_KEY = 'nutriai_voice_profile';
export const MAX_MESSAGE_LENGTH = 1000;

const WELCOME = 'Hola, soy el asistente de NutrAI. Respondo con tu perfil clínico y tu diario a la vista. ¿En qué te ayudo hoy?';

const readStored = (key, fallback) => {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};

const store = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Preferencia solo en memoria.
  }
};

const createMessage = (sender, text, extra = {}) => ({ id: crypto.randomUUID(), sender, text, time: new Date(), ...extra });

/** Estado y lógica del Asistente IA: mensajes, envío cancelable y lectura en voz alta. */
export function useAiAssistant() {
  const { triggerToast } = useNotificationSystem();
  const { speak, stop, isSpeaking, speakingMsgId } = useSpeechSynthesis();
  const [voiceEnabled, setVoiceEnabledState] = useState(() => readStored(VOICE_ENABLED_KEY, 'false') === 'true');
  const [voiceProfile, setVoiceProfileState] = useState(() => readStored(VOICE_PROFILE_KEY, 'neutral'));
  const [messages, setMessages] = useState(() => [createMessage('ai', WELCOME, { welcome: true })]);
  const [sending, setSending] = useState(false);
  const abortRef = useRef(null);

  const setVoiceEnabled = (value) => {
    setVoiceEnabledState(value);
    store(VOICE_ENABLED_KEY, String(value));
    if (!value) stop();
  };

  const setVoiceProfile = (value) => {
    setVoiceProfileState(value);
    store(VOICE_PROFILE_KEY, value);
  };

  const send = async (raw) => {
    const text = String(raw ?? '').trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!text || sending) return;
    stop();
    setMessages((prev) => [...prev, createMessage('user', text)]);
    setSending(true);

    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await aiService.chat(text, { signal: controller.signal });
      const answer = String(res.data?.response ?? '').trim() || 'No recibí una respuesta. Intenta reformular la pregunta.';
      const reply = createMessage('ai', answer, { actions: detectMessageActions(answer) });
      setMessages((prev) => [...prev, reply]);
      if (voiceEnabled) speak(answer, voiceProfile, reply.id);
    } catch (err) {
      if (axios.isCancel(err)) {
        setMessages((prev) => [...prev, createMessage('ai', 'Detuviste la respuesta. Puedes volver a preguntar cuando quieras.', { notice: true })]);
      } else {
        const detail = err.response?.status === 429 ? 'Hiciste muchas preguntas seguidas. Espera un momento.' : 'No pude conectarme con el servicio de IA.';
        triggerToast(detail, 'error');
        setMessages((prev) => [...prev, createMessage('ai', `${detail} Inténtalo de nuevo.`, { error: true, retry: text })]);
      }
    } finally {
      abortRef.current = null;
      setSending(false);
    }
  };

  const cancel = () => {
    abortRef.current?.abort();
    stop();
  };

  const reset = () => {
    cancel();
    setMessages([createMessage('ai', WELCOME, { welcome: true })]);
  };

  const toggleSpeech = (message) => {
    if (isSpeaking && speakingMsgId === message.id) stop();
    else speak(message.text, voiceProfile, message.id);
  };

  return {
    messages,
    sending,
    send,
    cancel,
    reset,
    voiceEnabled,
    setVoiceEnabled,
    voiceProfile,
    setVoiceProfile,
    toggleSpeech,
    speakingMsgId,
  };
}
