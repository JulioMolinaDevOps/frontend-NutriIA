import { useState } from 'react';
import { UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNutrition } from '../../context/NutritionContext';
import { useNotificationSystem } from '../../context/NotificationContext';
import { Card, EmptyState, PageLoader } from '../../components/ui';
import { ProfileView } from './components/ProfileView';
import { ProfileEditForm } from './components/ProfileEditForm';

const Profile = () => {
  const { user } = useAuth();
  const { userProfile, loadingProfile, updateProfile, targets } = useNutrition();
  const { triggerToast } = useNotificationSystem();
  const [editing, setEditing] = useState(false);

  if (loadingProfile) return <PageLoader label="Cargando tu perfil…" />;

  if (!userProfile) {
    return (
      <Card>
        <EmptyState icon={UserRound} title="No pudimos cargar tu perfil" description="Revisa tu conexión y vuelve a intentarlo en unos segundos." />
      </Card>
    );
  }

  const save = async (payload) => {
    await updateProfile(payload);
    triggerToast('Tu perfil quedó actualizado. Tus metas se recalcularon.', 'success');
    setEditing(false);
    window.scrollTo({ top: 0 });
  };

  return editing ? (
    <ProfileEditForm profile={userProfile} onCancel={() => setEditing(false)} onSave={save} />
  ) : (
    <ProfileView profile={userProfile} email={user?.email} targets={targets} onEdit={() => setEditing(true)} />
  );
};

export default Profile;
