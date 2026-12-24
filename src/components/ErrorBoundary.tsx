import { Component, type ReactNode } from 'react';

const RETRY = 'rutina.chunk-retry';

/** Tras una actualización, una pestaña abierta puede pedir archivos que ya no existen: se recarga una sola vez. */
export function recoverStaleChunks() {
  window.addEventListener('vite:preloadError', (e) => {
    try {
      const last = Number(sessionStorage.getItem(RETRY)) || 0;
      // Sin conexión, recargar no ayuda; y nunca en bucle.
      if (!navigator.onLine || Date.now() - last < 60_000) return;
      sessionStorage.setItem(RETRY, String(Date.now()));
    } catch {
      return;
    }
    e.preventDefault();
    window.location.reload();
  });
}

/** Si algo falla al pintar, explica y deja salir en lugar de una pantalla en blanco. */
export class ErrorBoundary extends Component<{ children: ReactNode; onReset?: () => void }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="mx-auto max-w-md space-y-4 px-5 py-16 text-center">
        <h1 className="font-display text-4xl font-black">No se pudo mostrar esta pantalla</h1>
        <p className="text-[15px] text-muted-foreground">Lo que ya registraste sigue guardado en este dispositivo.</p>
        <button onClick={() => window.location.reload()} className="h-12 w-full rounded-xl bg-neon font-semibold text-(--neon-ink)">
          Recargar
        </button>
        {this.props.onReset && (
          <button
            onClick={() => {
              this.setState({ error: null });
              this.props.onReset!();
            }}
            className="h-12 w-full rounded-xl border bg-surface font-semibold"
          >
            Volver a Hoy
          </button>
        )}
        <p className="text-[12px] break-words text-muted-foreground">{this.state.error.message}</p>
      </div>
    );
  }
}
