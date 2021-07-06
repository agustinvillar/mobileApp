import { Card } from './../../models/card';
import { Store } from '../../models/store';

export interface IPaymentProvider {

    getCards(store? : Store): Promise<Card[]>;
    deleteCard(card : Card, store? : Store) : Promise<Card[]>
    
}