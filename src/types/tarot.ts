export interface TarotCard {
  _id: string;
  name: string;
  image_url: string;
  keywords: string[];
  meaning_upright: string;
  meaning_reversed: string;
}

export interface CardDrawn {
  card_id: string | TarotCard;
  position: string;
  orientation: 'upright' | 'reversed';
}

export interface TarotReading {
  _id: string;
  user_id: string;
  type: 'daily_card' | 'spread_triangle' | 'spread_celtic' | 'spread_love';
  question: string;
  cards_drawn: CardDrawn[];
  ai_interpretation: string;
  /** AI-suggested next question for user to draw again */
  suggested_next_question?: string;
  createdAt: string;
}
