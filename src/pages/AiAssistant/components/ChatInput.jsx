import { ArrowUp, Mic, Square } from 'lucide-react';
import { cn } from '../../../utils/cn';

/**
 * Sugerencias y caja de entrada: Enter envía, Mayús+Enter salta de línea.
 * Mientras responde, el botón de enviar se convierte en "Detener".
 */
export function ChatInput({ value, onChange, onSubmit, onCancel, sending, isRecording, onToggleMic, micSupported, suggestions, maxLength }) {
  const remaining = maxLength - value.length;

  const onKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (!sending) onSubmit();
    }
  };

  return (
    <div className="border-t border-linea bg-superficie px-3 pb-3 pt-3 sm:px-5 sm:pb-4">
      {suggestions.length > 0 && (
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible" role="group" aria-label="Preguntas sugeridas">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={sending || isRecording}
              onClick={() => onSubmit(suggestion)}
              className="shrink-0 rounded-full border border-linea bg-superficie-2 px-3.5 py-2 text-cuerpo-sm font-medium text-tinta transition-colors hover:border-pomelo/60 hover:bg-pomelo-suave disabled:opacity-45"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
        className="flex items-end gap-2 rounded-[22px] border border-linea-fuerte/60 bg-superficie p-1.5 focus-within:border-tinta-2"
      >
        {micSupported && (
          <button
            type="button"
            onClick={onToggleMic}
            disabled={sending}
            aria-pressed={isRecording}
            aria-label={isRecording ? 'Detener el dictado' : 'Dictar por voz'}
            title={isRecording ? 'Detener el dictado' : 'Dictar por voz'}
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-full transition-colors disabled:opacity-45',
              isRecording ? 'animate-latido bg-peligro text-sobre-peligro' : 'text-tinta-2 hover:bg-pozo hover:text-tinta'
            )}
          >
            <Mic size={19} strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
        <label htmlFor="mensaje-ia" className="sr-only">
          Escribe tu pregunta
        </label>
        <textarea
          id="mensaje-ia"
          rows={1}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          maxLength={maxLength}
          disabled={isRecording}
          placeholder={isRecording ? 'Te escucho…' : 'Escribe tu pregunta…'}
          className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-cuerpo text-tinta outline-none [field-sizing:content] placeholder:text-tinta-3 focus-visible:outline-none"
        />
        {sending ? (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Detener la respuesta"
            title="Detener la respuesta"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tinta text-crema hover:bg-tinta-2"
          >
            <Square size={14} strokeWidth={2.5} fill="currentColor" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!value.trim() || isRecording}
            aria-label="Enviar pregunta"
            title="Enviar pregunta"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primario text-sobre-primario hover:bg-primario-hover disabled:opacity-45"
          >
            <ArrowUp size={19} strokeWidth={2.25} aria-hidden="true" />
          </button>
        )}
      </form>
      <p className="mt-2 flex justify-between gap-3 px-2 text-cifra-sm text-tinta-3">
        <span>Orientación general: no reemplaza a tu profesional de salud.</span>
        {remaining <= 200 && <span className={cn('font-mono', remaining <= 20 && 'text-peligro')}>{remaining}</span>}
      </p>
    </div>
  );
}
