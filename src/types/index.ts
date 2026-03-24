export type ContributorType = 'Natural' | 'Jurídica';
export type ContributorStatus = 'Activo' | 'Inactivo';

export interface Contributor {
  id: string;
  code: string;
  type: ContributorType;
  name: string;
  id_number: string;
  address: string;
  phone: string;
  email: string;
  status: ContributorStatus;
  created_at: string;
  updated_at?: string;
}

export interface TaxType {
  id: string;
  code: string;
  name: string;
  category: 'Inmueble' | 'Vehículo' | 'Comercial' | 'Servicio' | 'Otro';
  periodicity: 'Mensual' | 'Trimestral' | 'Semestral' | 'Anual';
  base_rate: number;
  is_percentage: boolean;
  status: 'Activo' | 'Inactivo';
}
