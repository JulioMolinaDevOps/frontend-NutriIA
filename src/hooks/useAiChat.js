import { useState } from 'react';
import { useSpeechRecognition } from './useSpeechRecognition';
import { useNotificationSystem } from '../context/NotificationContext';

const MIC_ERRORS = {
  network: 'Error de red al dictar. Revisa tu conexión o usa Chrome o Edge.',
  'not-allowed': 'El navegador no tiene permiso para usar el micrófono. Actívalo en la configuración del sitio.',
  'no-speech': 'No se escuchó nada. Habla un poco más cerca del micrófono.',
};

/** Texto de la caja de entrada y dictado por voz; al terminar de dictar se envía solo. */
export function useAiChat(send) {
  const { triggerToast } = useNotificationSystem();
  const [inputText, setInputText] = useState('');

  const submit = async (text) => {
    const message = (text ?? inputText).trim();
    if (!message) return;
    setInputText('');
    await send(message);
  };

  const { isRecording, toggleRecording, isSupported } = useSpeechRecognition(
    (transcript) => setInputText(transcript),
    (error) => triggerToast(MIC_ERRORS[error] || `No pudimos dictar por voz (${error}).`, error === 'no-speech' ? 'info' : 'error'),
    (finalTranscript) => submit(finalTranscript)
  );

  return { inputText, setInputText, submit, isRecording, toggleRecording, isSupported };
}
