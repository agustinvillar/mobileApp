import { Item } from './item';
import { CategoryPromotions } from './categoryPromotions';

export class FilterMenu {
    name: string;
    fileName: string;
    items: Array<Item>;
    promotion: CategoryPromotions;
    collapsed: boolean;
    discountByItem?: string;
    id: string;
    constructor() {}
}
