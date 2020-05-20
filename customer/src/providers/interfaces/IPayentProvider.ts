import { Card } from './../../models/card';
import { Store } from '../../models/store';

export interface IPaymentProvider {

    getCards(store? : Store): Promise<Card[]>;
    deleteCard(cardId) : Promise<Card[]>
    
}