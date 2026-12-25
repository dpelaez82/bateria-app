// Mantiene la pantalla encendida mientras la app está a la vista.
let lock: WakeLockSentinel | null = null;
let pending = false;

const request = async () => {
  if (pending || (lock && !lock.released) || document.visibilityState !== 'visible') return;
  pending = true;
  try {
    lock = await navigator.wakeLock.request('screen');
  } catch {
    // Denegado (p. ej. ahorro de batería): se reintenta al volver a la app o al tocar la pantalla
  } finally {
    pending = false;
  }
};

export const keepScreenOn = () => {
  if (!('wakeLock' in navigator)) return;
  // El sistema suelta el bloqueo al ocultar la app, así que hay que pedirlo de nuevo al volver
  document.addEventListener('visibilitychange', request);
  // Algunos navegadores solo lo conceden tras un toque
  document.addEventListener('click', request);
  void request();
};
