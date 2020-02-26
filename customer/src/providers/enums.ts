export enum orderType{
    TakeAway = "TakeAway",
    Reserva = "Reserva",
    Mesa = "Mesas"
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