import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StudentDTO } from './person.model';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly baseUrl = '/api/students';

  constructor(private http: HttpClient) {}

  create(dto: StudentDTO): Observable<StudentDTO> {
    return this.http.post<StudentDTO>(this.baseUrl, dto);
  }

  update(id: number, dto: StudentDTO): Observable<StudentDTO> {
    return this.http.put<StudentDTO>(`${this.baseUrl}/${id}`, dto);
  }

  // (opcional, útil para editar)
  get(id: number): Observable<StudentDTO> {
    return this.http.get<StudentDTO>(`${this.baseUrl}/${id}`);
  }
}
