import { apiDelete, apiGet, apiPost, apiPut } from '../../../services/apiClient';
import type { ChangeMagnetInput, DayWeather, MagnetFace, PinMagnetInput, PlaceInput, PlannerCell, PlannerWeek } from '../types/planner';

export const getPlannerWeek = (start: string, wall: boolean, signal?: AbortSignal) => {
  const query = new URLSearchParams({ ...(start && { start }), ...(wall && { surface: 'wall' }) }).toString();
  return apiGet<PlannerWeek>(`/planner/week${query && `?${query}`}`, signal);
};
export const getPlannerWeather = (signal?: AbortSignal) => apiGet<DayWeather[]>('/planner/weather', signal);
export const pinMagnet = (input: PinMagnetInput) => apiPost<void>('/planner/magnets', input);
export const changeMagnet = (ref: string, input: ChangeMagnetInput) => apiPut<void>(`/planner/magnets/${ref}`, input);
export const moveMagnet = (ref: string, from: string, { date, part }: PlannerCell) => apiPut<void>(`/planner/magnets/${ref}/day`, { from, date, dayPart: part });
export const removeMagnet = (ref: string, date: string, always: boolean) => apiDelete<void>(`/planner/magnets/${ref}/${date}${always ? '?scope=always' : ''}`);
export const setPlace = (input: PlaceInput) => apiPut<void>('/planner/places', input);
export const addOwnMagnet = (face: MagnetFace) => apiPost<void>('/planner/own-magnets', face);
export const removeOwnMagnet = (id: string) => apiDelete<void>(`/planner/own-magnets/${id}`);
