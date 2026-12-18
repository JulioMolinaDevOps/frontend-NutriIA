import { useState, useEffect, useRef } from 'react';

// Helper to identify male voices by keywords in their names
const isMaleVoice = (voice) => {
  const name = voice.name.toLowerCase();
  const maleKeywords = [
    'jorge', 'tomas', 'tomás', 'yamil', 'alvaro', 'álvaro', 
    'gonzalo', 'julio', 'pablo', 'david', 'male', 'masculino', 
    'raul', 'raúl', 'enrique', 'hector', 'héctor', 'gerardo',
    'miguel', 'antonio', 'manuel', 'jose', 'josé', 'pedro',
    'carlos', 'javier', 'francisco', 'alejandro'
  ];
  return maleKeywords.some(kw => name.includes(kw));
};

// Helper to identify female voices robustly
const isFemaleVoice = (voice) => {
  const name = voice.name.toLowerCase();
  // If it matches male keywords explicitly, it's NOT female
  if (isMaleVoice(voice)) return false;

  // Explicit female keywords
  const femaleKeywords = [
    'female', 'femenino', 'salome', 'salomé', 'dalia', 'sabina', 
    'elena', 'helena', 'elvira', 'maria', 'maría', 'clara', 
    'zariyah', 'claudia', 'laura', 'juana', 'sofia', 'sofía', 
    'abigail', 'adriana', 'alicia', 'beatriz', 'carmen', 'cristina',
    'diana', 'estela', 'gloria', 'irene', 'lucia', 'lucía', 
    'marta', 'monica', 'mónica', 'patricia', 'pilar', 'raquel', 
    'rosa', 'silvia', 'teresa', 'valeria', 'victoria'
  ];
  if (femaleKeywords.some(kw => name.includes(kw))) return true;

  // Google voices in Spanish (e.g. "Google español") are female
  if (name.includes('google') && name.includes('español')) return true;

  // Default: if it's not male, we can treat it as female
  return true;
};

/**
 * Hook personalizado para manejar la síntesis de voz (Text-to-Speech) nativa y gratuita.
 * Ofrece soporte para cuatro perfiles de voz en español:
 * - Femenina 1 (Acento de Colombia - Salomé)
 * - Femenina 2 (Acento de México - Dalia)
 * - Masculina (Acento de México Jorge, Colombia Tomás/Yamil, España Alvaro - Voz varonil)
 * - Neutra (Acento de Argentina - Elena/Gonzalo)
 * 
 * @returns {Object} { speak, stop, isSpeaking, speakingMsgId }
 */
export const useSpeechSynthesis = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const synthRef = useRef(null);
  const utteranceRef = useRef(null);

  // Inicializar síntesis de voz en el cliente
  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      synthRef.current = window.speechSynthesis;
      // Pre-cargar voces en algunos navegadores
      window.speechSynthesis.getVoices();
    }
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  /**
   * Lee en voz alta el texto proporcionado.
   * 
   * @param {string} text Texto a leer.
   * @param {string} voiceProfile Perfil de voz ('female1' | 'female2' | 'male' | 'neutral').
   * @param {string|number} msgId Identificador único para el mensaje que se está leyendo (opcional).
   * @param {Function} onEnd Callback que se ejecuta cuando finaliza la lectura.
   */
  const speak = (text, voiceProfile = 'neutral', msgId = null, onEnd = null) => {
    if (!synthRef.current) return;

    // Detener cualquier lectura en curso
    synthRef.current.cancel();

    // Limpieza de Markdown y bloques de código para evitar que el lector los pronuncie
    const cleanText = text
      .replace(/\*\*/g, '') // Negrita
      .replace(/\*/g, '')   // Cursiva
      .replace(/#/g, '')    // Encabezados
      .replace(/_/g, '')    // Subrayados
      .replace(/`{1,3}[\s\S]*?`{1,3}/g, '') // Bloques de código
      .replace(/- /g, '')   // Viñetas
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'es-ES';

    // Obtener la lista de voces disponibles
    const voices = synthRef.current.getVoices();
    const spanishVoices = voices.filter(v => v.lang.startsWith('es'));

    let selectedVoice = null;
    let pitch = 1.0;
    let rate = 0.98;

    if (spanishVoices.length > 0) {
      // Algoritmo de Priorización de Calidad: Ordenar voces para colocar primero las de alta calidad (Online, Natural, Google)
      const prioritizeHighQuality = (a, b) => {
        const aName = a.name.toLowerCase();
        const bName = b.name.toLowerCase();
        const aScore = (aName.includes('natural') || aName.includes('online') || aName.includes('google') || aName.includes('neural')) ? 2 : 0;
        const bScore = (bName.includes('natural') || bName.includes('online') || bName.includes('google') || bName.includes('neural')) ? 2 : 0;
        return bScore - aScore;
      };

      const premiumVoices = [...spanishVoices].sort(prioritizeHighQuality);

      // Diagnóstico detallado: Voces disponibles filtradas para depuración (eliminado en producción)

      // Compatibilidad con perfiles antiguos de un solo botón femenino
      const resolvedProfile = voiceProfile === 'female' ? 'female1' : voiceProfile;

      if (resolvedProfile === 'female1') {
        // PERFIL FEMENINO 1: Colombia (Salomé) / Google US (Acento Latino)
        // 1. Prioridad 1: Buscar Salomé Online (voz de Colombia de alta calidad)
        selectedVoice = premiumVoices.find(v => v.name.toLowerCase().includes('salome') || v.name.toLowerCase().includes('salomé'));

        // 2. Prioridad 2: Buscar Google español de Estados Unidos (voz online muy natural de acento latino)
        if (!selectedVoice) {
          selectedVoice = premiumVoices.find(v => v.name.toLowerCase() === 'google español de estados unidos');
        }

        // 3. Fallback final: Cualquier voz femenina
        if (!selectedVoice) {
          selectedVoice = premiumVoices.find(v => isFemaleVoice(v)) || premiumVoices[0];
        }

        // Evitar pitch shifting en voces online para evitar sonido robótico
        const name = selectedVoice.name.toLowerCase();
        const isNaturalVoice = name.includes('natural') || name.includes('online') || name.includes('google') || name.includes('neural');
        if (!isNaturalVoice) {
          pitch = 1.15;
        } else {
          pitch = 1.05;
        }
        rate = 0.98;
      } else if (resolvedProfile === 'female2') {
        // PERFIL MASCULINO 2: Álvaro / Jorge (Acento Natural Masculino)
        // 1. Prioridad 1: Buscar Álvaro o Jorge Online (voces de España / México de alta calidad)
        selectedVoice = premiumVoices.find(v => {
          const name = v.name.toLowerCase();
          return (name.includes('alvaro') || name.includes('álvaro') || name.includes('jorge')) && 
                 (name.includes('natural') || name.includes('online') || name.includes('neural'));
        });

        // 2. Prioridad 2: Buscar cualquier otra voz masculina de alta calidad
        if (!selectedVoice) {
          selectedVoice = premiumVoices.find(v => {
            const name = v.name.toLowerCase();
            return isMaleVoice(v) && (name.includes('natural') || name.includes('online') || name.includes('neural'));
          });
        }

        // 3. Fallback: Google español (se aplicará pitch 0.78 para darle un tono varonil muy natural)
        if (!selectedVoice) {
          selectedVoice = premiumVoices.find(v => v.name.toLowerCase() === 'google español');
        }

        // 4. Fallback final: Cualquier voz masculina offline
        if (!selectedVoice) {
          selectedVoice = premiumVoices.find(v => isMaleVoice(v)) || premiumVoices[0];
        }

        // Determinar pitch para que suene varonil y natural
        const name = selectedVoice.name.toLowerCase();
        const isNaturalVoice = name.includes('natural') || name.includes('online') || name.includes('google') || name.includes('neural');
        if (isNaturalVoice && name.includes('google')) {
          pitch = 0.78; // Darle tono masculino muy natural a la voz de Google
        } else if (!isNaturalVoice) {
          pitch = 0.82; // Ajustar voces locales offline masculinas
        } else {
          pitch = 1.0;  // Voces masculinas naturales online ya vienen perfectas
        }
        rate = 0.98;
      } else if (resolvedProfile === 'male') {
        // PERFIL MASCULINO: Google español / Elvira (La voz que le encantó al usuario - ¡SIN MODIFICAR!)
        // 1. Prioridad 1: Buscar Google español (voz local común en todos los navegadores)
        selectedVoice = premiumVoices.find(v => v.name.toLowerCase() === 'google español');

        // 2. Prioridad 2: Buscar Elvira Online u otra voz de España femenina
        if (!selectedVoice) {
          selectedVoice = premiumVoices.find(v => v.name.toLowerCase().includes('elvira'));
        }

        // 3. Fallback final: Cualquier voz femenina
        if (!selectedVoice) {
          selectedVoice = premiumVoices.find(v => isFemaleVoice(v)) || premiumVoices[0];
        }

        // Pitch EXACTO que le encantó al usuario (1.18)
        pitch = 1.18;
        rate = 0.98;
      } else {
        // PERFIL NEUTRO: Argentina (Tomas/Elena) / Google US (Pitch Neutro)
        // 1. Prioridad 1: Buscar Tomás o Elena Online (voces naturales de Argentina)
        selectedVoice = premiumVoices.find(v => {
          const name = v.name.toLowerCase();
          return (name.includes('tomas') || name.includes('tomás') || name.includes('elena')) && 
                 (name.includes('argentina') || v.lang.toLowerCase().includes('ar')) &&
                 (name.includes('natural') || name.includes('online') || name.includes('neural'));
        });

        // 2. Prioridad 2: Buscar cualquier voz de Argentina offline/local
        if (!selectedVoice) {
          selectedVoice = premiumVoices.find(v => {
            const name = v.name.toLowerCase();
            return name.includes('argentina') || v.lang.toLowerCase().includes('ar');
          });
        }

        // 3. Prioridad 3: Buscar Google español de Estados Unidos
        if (!selectedVoice) {
          selectedVoice = premiumVoices.find(v => v.name.toLowerCase() === 'google español de estados unidos');
        }

        // 4. Fallback final
        if (!selectedVoice) {
          selectedVoice = premiumVoices.find(v => !isMaleVoice(v)) || premiumVoices[Math.floor(premiumVoices.length / 2)] || premiumVoices[0];
        }
        
        pitch = 0.90; // Tono más bajo y sobrio para el perfil Neutro
        rate = 1.02;  // Ligeramente más rápido
      }
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      // Asignación de voz completada silenciosamente
    }
    
    utterance.pitch = pitch;
    utterance.rate = rate;

    utterance.onstart = () => {
      setIsSpeaking(true);
      if (msgId !== null) {
        setSpeakingMsgId(msgId);
      }
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setSpeakingMsgId(null);
      if (onEnd) onEnd();
    };

    utterance.onerror = () => {
      // Error en síntesis de voz manejado silenciosamente
      setIsSpeaking(false);
      setSpeakingMsgId(null);
    };

    utteranceRef.current = utterance;
    synthRef.current.speak(utterance);
  };

  const stop = () => {
    if (!synthRef.current) return;
    synthRef.current.cancel();
    setIsSpeaking(false);
    setSpeakingMsgId(null);
  };

  return { speak, stop, isSpeaking, speakingMsgId };
};
