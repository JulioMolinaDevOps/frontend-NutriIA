import { ChevronDown, Download, RotateCcw, Sparkles } from 'lucide-react';
import { IconButton, Switch } from '../../../components/ui';

// Los identificadores son los que entiende useSpeechSynthesis; no cambiarlos.
const VOICES = [
  { id: 'female1', label: 'Voz femenina' },
  { id: 'male', label: 'Voz masculina 1' },
  { id: 'female2', label: 'Voz masculina 2' },
  { id: 'neutral', label: 'Voz neutra' },
];

/** Cabecera del chat: identidad del asistente, lectura en voz alta y acciones de la conversación. */
export function ChatHeader({ voiceEnabled, onToggleVoice, voiceProfile, onChangeVoiceProfile, onDownload, onReset, hasConversation }) {
  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-linea px-4 py-3 sm:px-5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-pomelo text-sobre-pomelo" aria-hidden="true">
        <Sparkles size={18} strokeWidth={2} />
      </span>
      <div className="min-w-[11rem] flex-1">
        <h1 className="truncate text-titulo-3 font-semibold">Asistente NutrAI</h1>
        <p className="truncate text-cuerpo-sm text-tinta-2">Con tu perfil y tu diario a la vista</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Switch checked={voiceEnabled} onChange={onToggleVoice} label="Leer en voz alta" />
        <div className={voiceEnabled ? 'relative' : 'relative hidden sm:block'}>
          <select
            aria-label="Voz de lectura"
            value={voiceProfile}
            onChange={(event) => onChangeVoiceProfile(event.target.value)}
            disabled={!voiceEnabled}
            className="h-9 appearance-none rounded-full border border-linea bg-superficie pl-3.5 pr-9 text-cuerpo-sm font-medium text-tinta disabled:opacity-45"
          >
            {VOICES.map((voice) => (
              <option key={voice.id} value={voice.id}>
                {voice.label}
              </option>
            ))}
          </select>
          <ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-tinta-3" />
        </div>
        <IconButton label="Descargar la conversación" icon={Download} variant="outline" size="sm" onClick={onDownload} disabled={!hasConversation} />
        <IconButton label="Empezar una conversación nueva" icon={RotateCcw} variant="outline" size="sm" onClick={onReset} disabled={!hasConversation} />
      </div>
    </header>
  );
}
