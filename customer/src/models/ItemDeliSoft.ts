import { OrderLine } from "./orderLine";

export class ItemDeliSoft {
    storeId: string;

    //usuario
    email?: string;
    nombre?: string;
    telefono?: string;

    //pedido
    observations?: string;
    pagaCon?: number;
    retiraEnLocal?: number;
    subtotal?: number;
    dtoAplicado?: number;
    monto?: number;
    rut?: string;
    razonSocial?: string;
    cantidadItems?: number;

    lineasPedido?: OrderLine[]; 
    idMesa?: number;
}