export interface AddressDTO {
  id?: number;
  street: string;
  city: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface PersonDTO {
  id?: number;
  documentId: string;
  name: string;
  phoneNumber?: string;
  emailAddress?: string;
  role?: string;
  address: AddressDTO;
}

export interface StudentDTO extends PersonDTO {
  studentNumber: string;   
  averageMark: number;     
}

export interface ProfessorDTO extends PersonDTO {
  professorNumber: string; // máx 20
  salary: number;          // >= 0 (decimal)
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
  sort?: string;
}
