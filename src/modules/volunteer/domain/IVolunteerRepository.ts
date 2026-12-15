import type { Volunteer, VolunteerProps } from './Volunteer';

export interface IVolunteerRepository {
  findByChallenge(challengeId: string): Promise<VolunteerProps[]>;
  findByChallengeAndPhone(challengeId: string, normalizedPhone: string): Promise<VolunteerProps | null>;
  save(volunteer: Volunteer): Promise<void>;
  remove(id: string): Promise<void>;
}
