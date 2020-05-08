import { Card } from './../../models/card';
import { Store } from './../../models/store';

export interface IPaymentProvider {

    getCards(): Promise<Card[]>;
    deleteCard(cardId) : Promise<Card[]>
    
}