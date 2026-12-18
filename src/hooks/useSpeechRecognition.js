import { useState, useRef, useEffect } from 'react';

/**
 * Hook personalizado para manejar el dictado por voz mediante Web Speech API.
 * Proporciona transcripción en tiempo real, soporte continuo y auto-envío al terminar.
 * 
 * @param {Function} onTranscript Callback que se invoca con la transcripción acumulada en tiempo real.
 * @param {Function} onError Callback que se invoca en caso de error.
 * @param {Function} onFinalSpeech Callback que se invoca con el texto finalizado al terminar de hablar.
 * @returns {Object} { isRecording, toggleRecording, isSupported }
 */
export const useSpeechRecognition = (onTranscript, onError, onFinalSpeech) => {
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef(null);
  
  const onTranscriptRef = useRef(onTranscript);
  const onErrorRef = useRef(onError);
  const onFinalSpeechRef = useRef(onFinalSpeech);
  
  // Guardamos el texto acumulado para poder enviarlo al finalizar
  const accumulatedTranscriptRef = useRef('');

  // Verificación sincrónica del soporte en el navegador actual
  const isSupported = typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  // Mantener las referencias de los callbacks actualizadas sin recrear el efecto principal
  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    onFinalSpeechRef.current = onFinalSpeech;
  }, [onFinalSpeech]);

  useEffect(() => {
    if (!isSupported) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    // Configuración para español, dictado continuo y resultados intermedios en tiempo real
    recognition.lang = 'es-ES';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      accumulatedTranscriptRef.current = ''; // Reiniciamos el texto acumulado al iniciar
      setIsRecording(true);
    };

    recognition.onend = () => {
      setIsRecording(false);
      
      // Al finalizar la sesión, si hay texto acumulado, lo enviamos automáticamente
      const finalTranscript = accumulatedTranscriptRef.current;
      if (onFinalSpeechRef.current && finalTranscript.trim()) {
        onFinalSpeechRef.current(finalTranscript);
        accumulatedTranscriptRef.current = ''; // Limpiamos para evitar re-envíos
      }
    };

    recognition.onerror = (event) => {
      // no-speech es común si el usuario no dice nada temporalmente, no lo tratamos como error grave
      if (event.error !== 'no-speech') {
        console.error('Error en reconocimiento de voz:', event.error);
      }
      
      // Limpiamos el texto acumulado en caso de error para evitar auto-envíos incompletos
      accumulatedTranscriptRef.current = '';
      setIsRecording(false);
      
      if (onErrorRef.current) {
        onErrorRef.current(event.error);
      }
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      
      accumulatedTranscriptRef.current = transcript;
      
      if (onTranscriptRef.current) {
        onTranscriptRef.current(transcript);
      }
    };

    recognitionRef.current = recognition;

    // Cleanup: detiene de forma limpia cualquier sesión de voz activa si el componente se desmonta
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignorar errores si ya estaba detenido
        }
      }
    };
  }, [isSupported]);

  const toggleRecording = () => {
    if (!isSupported) {
      alert('La función de dictado por voz no está soportada en este navegador.');
      return;
    }

    if (!recognitionRef.current) return;

    if (isRecording) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.error('Error al detener el reconocimiento de voz:', err);
      }
    } else {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error('Error al iniciar el reconocimiento de voz:', err);
      }
    }
  };

  return { isRecording, toggleRecording, isSupported };
};
