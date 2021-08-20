export enum orderType {
    TakeAway = "TakeAway",
    Reserva = "Reserva",
    Mesa = "Mesas",
    Mercado = 'Mercado',
}

export enum extraType {
    TakeAway = "TakeAway",
    Mesa = "Mesa"
}

export enum restoPushType {
    RESERVA = 'R',
    TAKEAWAY = 'T'
}

export enum couponType {
    TAKEAWAY = 'TA',
    TABLE = 'TO'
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
    Pronto = 'pronto',
    Reembolsado = 'reembolsado'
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

export enum PaymentStatus {
    REFUNDED = 'REFUNDED'
}

export enum ConnectionStatus {
    Online,
    Offline
}

export enum SoundNotificationType {
    TABLE_OPENED = 'tableOpening',
    WAITER_CALLED = 'waiterCalled',
    NEW_ORDER = 'newOrder',
    CANCELED_ORDER = 'canceledOrder',
    PAYMENT_CONFIRMATION_NEEDED_CASH = 'paymentConfirmationNeededCash',
    PAYMENT_CONFIRMATION_NEEDED_POS = 'paymentConfirmationNeededPos',
    PAYMENT_RECIEVED = 'paymentReceived',
    NEW_BOOKING = 'newBooking',
    CANCELED_BOOKING = 'canceledBooking',
}

export enum UpdateType {
    ADD = 'ADD',
    CANCEL = 'CANCEL',
    REMOVE = 'REMOVE'
}

export enum StoreIntegration {
    NONE = "Ninguno",
    SOFTRESTORAN = "SoftRestaurant",
    DELISOFT_1 = "Delisoft 1",
    DELISOFT_2 = "Delisoft 2",
    ICG = "ICG",
}


export enum PrintEvents {
    TABLE_OPENED = 'TABLE_OPENED',
    TABLE_CLOSED = "TABLE_CLOSED",
    NEW_TABLE_ORDER = "NEW_TABLE_ORDER",
    NEW_BOOKING = "NEW_BOOKING",
    CANCELED_BOOKING = "CANCELED_BOOKING",
    NEW_TAKE_AWAY = "NEW_TAKE_AWAY",
    ORDER_CANCELLED = "ORDER_CANCELLED",
    REQUEST_PAYMENT = "REQUEST_PAYMENT",
}
export enum PromoCards {
    MASTER_CARD = "MASTER CARD",
    VISA = "VISA",
    OCA = "OCA",
}
