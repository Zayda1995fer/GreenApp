export class CreateSolicitudDto {
  nombre_producto!: string;
  cantidad!: number;
  fecha_deseada?: string;
  telefono_contacto!: string;
  datos_adicionales!: string;
}