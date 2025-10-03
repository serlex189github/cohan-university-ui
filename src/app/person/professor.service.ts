import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProfessorDTO } from './person.model';

@Injectable({ providedIn: 'root' })
export class ProfessorService {
  private readonly baseUrl = '/api/professors';

  constructor(private http: HttpClient) {}

  create(dto: ProfessorDTO): Observable<ProfessorDTO> {
    return this.http.post<ProfessorDTO>(this.baseUrl, dto);
  }

  update(id: number, dto: ProfessorDTO): Observable<ProfessorDTO> {
    return this.http.put<ProfessorDTO>(`${this.baseUrl}/${id}`, dto);
  }

  get(id: number): Observable<ProfessorDTO> {
    return this.http.get<ProfessorDTO>(`${this.baseUrl}/${id}`);
  }
}
