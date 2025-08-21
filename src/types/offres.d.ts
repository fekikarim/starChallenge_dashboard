// Global type declarations for STAR Assurance Offers
// These are ambient declarations, available across JS files for IntelliSense.

export interface OfferCriteria {
  min_contract_value?: number;
  bonus_points_over_threshold?: number;
  duration_months_min?: number;
  has_international_cover?: boolean;
  bonus_if_anti_theft_installed?: number;
  min_employees?: number;
  bonus_per_10_employees?: number;
  bonus_for_business_size?: number;
  bonus_for_long_term?: number;
  min_project_value?: number;
}

export interface Offer {
  id: string;
  code: string;
  name: string;
  category?: string;
  popularity?: 'low' | 'medium' | 'high' | string;
  base_points: number;
  criteria?: OfferCriteria;
  description?: string;
}

export interface ParticipantDTO {
  id: string;
  utilisateurId: string;
  challengeId: string;
  scoreTotal: number;
  isValidated?: string;
}

export interface CritereDTO {
  id: string;
  nom: string;
  poids: number;
  challengeId: string;
  type: string;
}

export interface MockOffresResponse {
  count: number;
  data: Offer[];
}

export interface VenteRequest {
  offerId: string;
  contractValue: number;
  regionType?: 'rurale' | 'urbaine';
  cancelled?: boolean;
  loyaltyCount?: number;
  extra?: Record<string, any>;
  participantId?: string;
  critereId?: string;
  valeur?: number;
}

export interface VenteResponse {
  sale: {
    id: string;
    timestamp: string;
    offerId: string;
    contractValue: number;
    regionType: string | null;
    cancelled: boolean;
    loyaltyCount: number;
    extra: Record<string, any>;
    scoring: {
      base: number;
      regionalBonus: number;
      loyaltyBonus: number;
      cancellationMalus: number;
      total: number;
    };
  };
  persisted?: any;
  participantScore?: number | null;
  salesLogSize: number;
}
