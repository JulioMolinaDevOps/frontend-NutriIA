import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { BookmarkPlus, Copy, Plus, RotateCw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { Avatar, Button } from '../../../components/ui';
import { formatTime } from '../../../utils/format';
import { cn } from '../../../utils/cn';

function AiAvatar() {
  return (
    <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-pomelo text-sobre-pomelo" aria-hidden="true">
      <Sparkles size={15} strokeWidth={2} />
    </span>
  );
}

/** Conversación: burbujas de la IA (pomelo suave) y de la persona, con acciones por respuesta. */
export function MessageList({ messages, sending, userName, speakingMsgId, onSpeak, onCopy, onSaveRecipe, onLog, onRetry, scrollRef }) {
  return (
    <div ref={scrollRef} className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-5 sm:px-6" aria-live="polite" aria-busy={sending} aria-relevant="additions">
      {messages.map((message) => {
        const fromAi = message.sender === 'ai';
        const speaking = speakingMsgId === message.id;
        const canAct = fromAi && !message.welcome && !message.error && !message.notice;
        return (
          <article key={message.id} aria-label={fromAi ? 'Respuesta del asistente' : 'Tu mensaje'} className={cn('flex max-w-[52rem] gap-3', fromAi ? 'mr-auto' : 'ml-auto flex-row-reverse')}>
            {fromAi ? <AiAvatar /> : <Avatar name={userName} size={32} tone="salvia" className="mt-1" />}
            <div className={cn('flex min-w-0 flex-col gap-2', !fromAi && 'items-end')}>
              <div
                className={cn(
                  'rounded-[20px] px-4 py-3 text-cuerpo',
                  fromAi ? 'rounded-tl-md bg-pomelo-suave text-tinta' : 'rounded-tr-md border border-linea bg-superficie-2 text-tinta',
                  message.error && 'border border-peligro/40 bg-peligro-suave'
                )}
              >
                {fromAi ? (
                  <div className="markdown-ia">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.text}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap break-words">{message.text}</p>
                )}
                <p className={cn('mt-1.5 font-mono text-cifra-sm text-tinta-3', !fromAi && 'text-right')}>
                  <time dateTime={message.time.toISOString()}>{formatTime(message.time)}</time>
                </p>
              </div>

              {message.error && message.retry && (
                <Button variant="secondary" size="sm" icon={RotateCw} onClick={() => onRetry(message.retry)} disabled={sending}>
                  Reintentar
                </Button>
              )}

              {canAct && (
                <div className="flex flex-wrap gap-1">
                  <Button variant="ghost" size="sm" icon={speaking ? VolumeX : Volume2} onClick={() => onSpeak(message)} aria-pressed={speaking}>
                    {speaking ? 'Detener' : 'Escuchar'}
                  </Button>
                  <Button variant="ghost" size="sm" icon={Copy} onClick={() => onCopy(message.text)}>
                    Copiar
                  </Button>
                  {message.actions?.recipe && (
                    <Button variant="ghost" size="sm" icon={BookmarkPlus} onClick={() => onSaveRecipe(message.text)}>
                      Guardar receta
                    </Button>
                  )}
                  {message.actions?.log && (
                    <Button variant="ghost" size="sm" icon={Plus} onClick={() => onLog(message.text)}>
                      Registrar en el diario
                    </Button>
                  )}
                </div>
              )}
            </div>
          </article>
        );
      })}

      {sending && (
        <div className="mr-auto flex gap-3" role="status">
          <AiAvatar />
          <div className="flex items-center gap-1.5 rounded-[20px] rounded-tl-md bg-pomelo-suave px-4 py-3.5">
            <span className="sr-only">El asistente está escribiendo</span>
            {[0, 1, 2].map((dot) => (
              <span key={dot} aria-hidden="true" className="size-2 animate-latido rounded-full bg-pomelo-tinta" style={{ animationDelay: `${dot * 160}ms` }} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
