/** Seiten für Gäste und neue Geräte. Sie brauchen keine Anmeldung. */
export const isGuestPath = (path: string) => path === '/join' || path === '/start' || path.startsWith('/kind/') || path.startsWith('/share/') || path.startsWith('/album-share/');
