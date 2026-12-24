import { toast } from 'sonner';
import { BodyForm } from '@/features/body/BodyForm';
import { BackupSection } from './BackupSection';
import { SheetSection } from './SheetSection';
import { StyleSection } from './StyleSection';

export function SettingsView() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-[clamp(52px,13vw,88px)] leading-[0.85] font-black uppercase">Ajustes</h1>
        <p className="mt-3 max-w-[60ch] text-[15.5px] text-muted-foreground">
          Tus pesos y comidas se guardan en este dispositivo y, si conectas tu Google Sheet, también en tu Drive, sincronizados entre el celular y la computadora.
        </p>
      </header>

      <StyleSection />

      <section className="grain space-y-3 rounded-2xl border bg-surface p-5">
        <h2 className="font-display text-3xl font-black">Tu cuerpo</h2>
        <p className="text-[14px] text-muted-foreground">Se usa para los rangos por músculo en Progreso.</p>
        <BodyForm onSaved={() => toast.success('Datos guardados')} />
      </section>

      <SheetSection />
      <BackupSection />
    </div>
  );
}
