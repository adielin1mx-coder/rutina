import { useEffect } from 'react';
import { toast } from 'sonner';
import { useStorageFailing } from '@/lib/storage';
import { clearRestored, useStore } from '@/lib/store';

/** Avisos sobre tus datos que no dependen de la vista abierta. */
export function Notices() {
  const failing = useStorageFailing();
  const restored = useStore((s) => s.restored);

  useEffect(() => {
    if (failing)
      toast.error('No se está guardando en este dispositivo', {
        id: 'almacenamiento',
        duration: Infinity,
        description: 'El navegador no deja guardar (sin espacio o en modo privado). No cierres la app sin exportar un respaldo en Ajustes.',
      });
    else toast.dismiss('almacenamiento');
  }, [failing]);

  useEffect(() => {
    if (!restored) return;
    toast.warning(`Faltaban ${restored} ${restored === 1 ? 'sesión' : 'sesiones'} en tu Google Sheet`, {
      duration: 12_000,
      description: 'No se borró nada aquí: se vuelven a subir. Revisa que la pestaña se llame "Registro".',
    });
    clearRestored();
  }, [restored]);

  return null;
}
