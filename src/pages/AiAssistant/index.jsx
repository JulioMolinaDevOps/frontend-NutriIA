import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShieldAlert, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNutrition } from '../../context/NutritionContext';
import { useNotificationSystem } from '../../context/NotificationContext';
import { useShell } from '../../components/layout/ShellContext';
import { MAX_MESSAGE_LENGTH, useAiAssistant } from '../../hooks/useAiAssistant';
import { useAiChat } from '../../hooks/useAiChat';
import { RecipeFormModal } from '../../components/recipes/RecipeFormModal';
import { IconButton } from '../../components/ui';
import { suggestMomentForHour } from '../../utils/foods';
import { capitalize, formatDayLabel, formatTime } from '../../utils/format';
import { parseRecipeFromText } from '../../utils/recipe-parser';
import { dateKey } from '../../utils/water';
import { ChatHeader } from './components/ChatHeader';
import { MessageList } from './components/MessageList';
import { ChatInput } from './components/ChatInput';
import { ContextPanel } from './components/ContextPanel';

function suggestionsFor(profile) {
  const conditions = (profile?.active_conditions ?? []).join(' ').toLowerCase();
  const special = conditions.includes('hipertens')
    ? 'Dame una receta baja en sodio'
    : conditions.includes('diabetes')
      ? 'Dame una receta de bajo índice glucémico'
      : 'Dame una receta rápida y saludable';
  return ['¿Qué ceno hoy sin pasarme de mi meta?', 'Ideas de snack alto en proteína', '¿Cómo reparto mis carbohidratos del día?', special];
}

function conversationMarkdown(messages, userName) {
  const lines = ['# Conversación con NutrAI', '', capitalize(formatDayLabel(new Date())), ''];
  for (const message of messages) {
    if (message.welcome) continue;
    const author = message.sender === 'ai' ? 'NutrAI' : userName || 'Tú';
    lines.push(`**${author} · ${formatTime(message.time)}**`, '', message.text, '');
  }
  lines.push('---', 'Orientación general: no reemplaza a tu profesional de salud.');
  return lines.join('\n');
}

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

const AiAssistant = () => {
  const { user } = useAuth();
  const { userProfile, dailyTotals, targets, waterMl, todayMeals } = useNutrition();
  const { triggerToast } = useNotificationSystem();
  const { openMealForm } = useShell();
  const assistant = useAiAssistant();
  const chat = useAiChat(assistant.send);
  const [searchParams, setSearchParams] = useSearchParams();
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [recipeDraft, setRecipeDraft] = useState(null);
  const scrollRef = useRef(null);
  const askedRef = useRef(null);
  const userName = userProfile?.name || user?.name || '';
  const hasConversation = assistant.messages.some((message) => !message.welcome);

  // Lleva la vista al último mensaje, dentro del panel del chat (no mueve la página).
  useEffect(() => {
    const list = scrollRef.current;
    if (list) list.scrollTo({ top: list.scrollHeight, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [assistant.messages.length, assistant.sending]);

  // ?pregunta= llega desde el plan, la barra superior o el panel: se envía una sola vez.
  const question = searchParams.get('pregunta');
  const askFromUrl = useEffectEvent((text) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('pregunta');
        return next;
      },
      { replace: true }
    );
    assistant.send(text);
  });
  useEffect(() => {
    if (!question || askedRef.current === question) return;
    askedRef.current = question;
    askFromUrl(question);
  }, [question]);

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      triggerToast('Respuesta copiada.', 'success');
    } catch {
      triggerToast('No pudimos copiar el texto.', 'error');
    }
  };

  const logToDiary = (text) => {
    const parsed = parseRecipeFromText(text);
    openMealForm({
      meal: { type: suggestMomentForHour(), name: parsed.name, calories: parsed.calories, proteins: parsed.proteins, carbs: parsed.carbs, fats: parsed.fats },
    });
  };

  const download = () => {
    const blob = new Blob([conversationMarkdown(assistant.messages, userName)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nutrai-conversacion-${dateKey(new Date())}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <section
        aria-label="Conversación con el asistente"
        className="flex h-[calc(100dvh-11.5rem)] min-h-[520px] flex-col overflow-hidden rounded-card border border-linea bg-superficie lg:h-[calc(100dvh-7.5rem)]"
      >
        <ChatHeader
          voiceEnabled={assistant.voiceEnabled}
          onToggleVoice={assistant.setVoiceEnabled}
          voiceProfile={assistant.voiceProfile}
          onChangeVoiceProfile={assistant.setVoiceProfile}
          onDownload={download}
          onReset={assistant.reset}
          hasConversation={hasConversation}
        />

        {showDisclaimer && (
          <div className="flex items-start gap-3 border-b border-linea bg-aviso-suave px-4 py-2.5 sm:px-5">
            <ShieldAlert size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-aviso" aria-hidden="true" />
            <p className="flex-1 text-cuerpo-sm text-tinta">
              El asistente orienta con base en tu perfil; no diagnostica ni reemplaza a tu profesional de salud. Ante síntomas, consulta a tu médico.
            </p>
            <IconButton label="Ocultar el aviso" icon={X} size="sm" onClick={() => setShowDisclaimer(false)} />
          </div>
        )}

        <MessageList
          messages={assistant.messages}
          sending={assistant.sending}
          userName={userName}
          speakingMsgId={assistant.speakingMsgId}
          onSpeak={assistant.toggleSpeech}
          onCopy={copy}
          onSaveRecipe={(text) => setRecipeDraft({ key: Date.now(), initial: parseRecipeFromText(text) })}
          onLog={logToDiary}
          onRetry={assistant.send}
          scrollRef={scrollRef}
        />

        <ChatInput
          value={chat.inputText}
          onChange={chat.setInputText}
          onSubmit={chat.submit}
          onCancel={assistant.cancel}
          sending={assistant.sending}
          isRecording={chat.isRecording}
          onToggleMic={chat.toggleRecording}
          micSupported={chat.isSupported}
          suggestions={hasConversation ? [] : suggestionsFor(userProfile)}
          maxLength={MAX_MESSAGE_LENGTH}
        />
      </section>

      <ContextPanel
        className="hidden xl:flex xl:h-[calc(100dvh-7.5rem)]"
        profile={userProfile}
        totals={dailyTotals}
        targets={targets}
        waterMl={waterMl}
        mealsToday={todayMeals.length}
      />

      {recipeDraft && (
        <RecipeFormModal
          key={recipeDraft.key}
          open
          initial={recipeDraft.initial}
          aiSuggested
          title="Guardar receta"
          description="Revisa lo que tomamos de la respuesta antes de guardarlo en tu recetario."
          onClose={() => setRecipeDraft(null)}
          onSaved={() => setRecipeDraft(null)}
        />
      )}
    </div>
  );
};

export default AiAssistant;
