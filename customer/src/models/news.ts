import { Store } from "./store";

export class NewsMessage{
    title: string;
    img: string;
    dateFrom: string;
    dateTo: string;
    userId: string;
    sended: boolean;
    storeId?: string;
    pushStoreType?: string;
}