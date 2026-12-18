import { useState } from 'react';
import { ChevronDown, Download, LogOut, Monitor, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNutrition } from '../../context/NutritionContext';
import { useNotificationSystem } from '../../context/NotificationContext';
import { useTheme } from '../../context/ThemeContext';
import { nutritionService, recipeService } from '../../services/api';
import { Button, Card, CardHeader, PageHeader, SegmentedControl, Switch } from '../../components/ui';
import { dateKey } from '../../utils/water';

const THEMES = [
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Oscuro', icon: Moon },
  { value: 'system', label: 'Sistema', icon: Monitor },
];

// Mismos identificadores que entiende useSpeechSynthesis.
const VOICES = [
  { id: 'female1', label: 'Voz femenina' },
  { id: 'male', label: 'Voz masculina 1' },
  { id: 'female2', label: 'Voz masculina 2' },
  { id: 'neutral', label: 'Voz neutra' },
];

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

/** Datos que viven solo en este navegador: agua por día y listas de preferencias. */
function localData() {
  const water = {};
  const preferences = {};
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key?.startsWith('nutriai_water_') && /\d{4}-\d{2}-\d{2}$/.test(key)) water[key.slice('nutriai_water_'.length)] = Number(localStorage.getItem(key));
    }
    for (const key of ['nutriai_allergies', 'nutriai_favorite_ingredients', 'nutriai_avoided_foods']) {
      const raw = localStorage.getItem(key);
      if (raw) preferences[key.replace('nutriai_', '')] = JSON.parse(raw);
    }
  } catch {
    // Sin acceso al almacenamiento local.
  }
  return { water, preferences };
}

const SettingsPage = () => {
  const { user, logout } = useAuth();
  const { planData } = useNutrition();
  const { triggerToast } = useNotificationSystem();
  const { preference, setPreference } = useTheme();
  const [voiceEnabled, setVoiceEnabled] = useState(() => readStored('nutriai_voice_enabled', 'false') === 'true');
  const [voiceProfile, setVoiceProfile] = useState(() => readStored('nutriai_voice_profile', 'neutral'));
  const [exporting, setExporting] = useState(false);

  const exportData = async () => {
    setExporting(true);
    try {
      const [profile, meals, recipes] = await Promise.all([nutritionService.getProfile(), nutritionService.getMeals(), recipeService.getRecipes()]);
      const backup = {
        exportedAt: new Date().toISOString(),
        profile: profile.data,
        meals: meals.data,
        recipes: recipes.data,
        plan: planData ?? null,
        thisDevice: localData(),
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `nutrai-datos-${dateKey(new Date())}.json`;
      link.click();
      URL.revokeObjectURL(url);
      triggerToast('Descargamos una copia de tus datos.', 'success');
    } catch {
      triggerToast('No pudimos reunir tus datos para exportarlos. Inténtalo de nuevo.', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Ajustes" description="Apariencia, voz del asistente, tus datos y tu cuenta." />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="flex flex-col gap-5">
          <Card className="flex flex-col gap-4" aria-labelledby="ajustes-apariencia">
            <CardHeader id="ajustes-apariencia" title="Apariencia" description="«Sistema» sigue la configuración de tu dispositivo." />
            <SegmentedControl label="Tema" options={THEMES} value={preference} onChange={setPreference} />
          </Card>

          <Card className="flex flex-col gap-4" aria-labelledby="ajustes-voz">
            <CardHeader id="ajustes-voz" title="Voz del asistente" description="Se aplica la próxima vez que abras el asistente." />
            <div className="flex flex-wrap items-center gap-4">
              <Switch
                checked={voiceEnabled}
                onChange={(value) => {
                  setVoiceEnabled(value);
                  store('nutriai_voice_enabled', String(value));
                }}
                label="Leer las respuestas en voz alta"
              />
              <div className="relative">
                <select
                  aria-label="Voz de lectura"
                  value={voiceProfile}
                  onChange={(event) => {
                    setVoiceProfile(event.target.value);
                    store('nutriai_voice_profile', event.target.value);
                  }}
                  className="h-10 appearance-none rounded-full border border-linea-fuerte bg-superficie pl-4 pr-10 text-cuerpo-sm font-medium text-tinta"
                >
                  {VOICES.map((voice) => (
                    <option key={voice.id} value={voice.id}>
                      {voice.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-tinta-3" />
              </div>
            </div>
          </Card>

          <Card className="flex flex-col gap-4" aria-labelledby="ajustes-datos">
            <CardHeader
              id="ajustes-datos"
              title="Tus datos"
              description="Una copia en JSON con tu perfil, comidas, recetas, plan y lo que guarda este dispositivo (agua y preferencias)."
            />
            <Button variant="secondary" icon={Download} loading={exporting} onClick={exportData} className="self-start">
              Exportar mis datos
            </Button>
          </Card>

          <Card className="flex flex-col gap-4" aria-labelledby="ajustes-cuenta">
            <CardHeader id="ajustes-cuenta" title="Cuenta" description={user?.email ? `Sesión iniciada como ${user.email}.` : undefined} />
            <Button variant="danger-ghost" icon={LogOut} onClick={logout} className="self-start">
              Cerrar sesión
            </Button>
          </Card>
        </div>

        <Card tone="salvia" className="flex flex-col gap-4 self-start" aria-labelledby="ajustes-privacidad">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={20} strokeWidth={1.75} className="text-marca" aria-hidden="true" />
            <h2 id="ajustes-privacidad" className="text-titulo-3 font-semibold">
              Privacidad
            </h2>
          </div>
          <ul className="flex list-disc flex-col gap-2.5 pl-5 text-cuerpo-sm text-tinta-2">
            <li>Tu perfil, tus comidas, tus recetas y tu plan se guardan en el servidor de NutrAI, asociados a tu cuenta.</li>
            <li>El agua diaria, las alergias, los ingredientes favoritos y los alimentos que evitas se guardan solo en este navegador.</li>
            <li>Cuando usas el asistente, tu pregunta se envía junto con tu perfil y tu historial de comidas al proveedor de IA configurado.</li>
            <li>Las recomendaciones son orientativas y no reemplazan a tu profesional de salud.</li>
          </ul>
          <p className="border-t border-linea pt-3 text-cifra-sm text-tinta-3">NutrAI · Proyecto académico · 2026</p>
        </Card>
      </div>
    </div>
  );
};

export default SettingsPage;
