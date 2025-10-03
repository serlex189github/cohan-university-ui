import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PersonDTO, PageResponse } from './person.model';

@Injectable({ providedIn: 'root' })
export class PersonService {
  private readonly baseUrl = '/api/persons';

  constructor(private http: HttpClient) {}

  list(page = 0, size = 10, sort?: string): Observable<PageResponse<PersonDTO>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    if (sort) params = params.set('sort', sort);
    return this.http.get<PageResponse<PersonDTO>>(this.baseUrl, { params });
  }

  get(id: number): Observable<PersonDTO> {
    return this.http.get<PersonDTO>(`${this.baseUrl}/${id}`);
  }

  create(dto: PersonDTO): Observable<PersonDTO> {
    return this.http.post<PersonDTO>(this.baseUrl, dto);
  }

  update(id: number, dto: PersonDTO): Observable<PersonDTO> {
    return this.http.put<PersonDTO>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
