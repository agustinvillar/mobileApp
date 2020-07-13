export enum orderType {
    TakeAway = "TakeAway",
    Reserva = "Reserva",
    Mesa = "Mesas"
}

export enum extraType {
    TakeAway = "TakeAway",
    Mesa = "Mesa"
}

export enum bookingStatus {
    Aceptada = 'aceptada', 
    Cancelada = 'cancelada', 
    Caducada = 'caducada', 
    Eliminada = 'eliminada',
    asistida = 'asistida'
}

export enum orderStatus {
    Pendiente = 'pendiente', 
    Preparando = 'preparando', 
    Servido = 'servido', 
    Cancelado = 'cancelado', 
    Aceptado = 'aceptado', 
    Pronto = 'pronto'
}

export enum cancelSource {
    customer = 'cliente', 
    restaurant = 'restaurante', 
    system = 'sistema', 
    pending = 'pendiente'
}

export enum PaymentType { 
    TARJETA = 'TARJETA', 
    EFECTIVO = 'EFECTIVO',
    POS = 'POS'
}

export enum tipType { 
    PERCENT = 'PERCENT', 
    VALUE = 'VALUE' 
}

export enum PaymentOrderType {
    TAKE_AWAY = 0,
    TABLE_OPENING = 1,
    DEUDA = 2,
    BOOKING = 3
}

export enum PaymentStatus{
    REFUNDED = 'REFUNDED'
}

export enum ConnectionStatus{
    Online,
    Offline
}
