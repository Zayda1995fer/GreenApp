export interface CrearCitaFlowDto {
  cliente_id: number;
  servicio_id: number;
  producto_id?: number;

  fecha_propuesta: string;
  hora_inicio: string;
  hora_fin: string;

  direccion_id?: number;
  notas_cliente?: string;
  cita_id?: number | null; 
  
}