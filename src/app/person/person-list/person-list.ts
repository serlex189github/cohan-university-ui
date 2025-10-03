import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PersonService } from '../person.service';
import { PersonDTO } from '../person.model';

@Component({
  selector: 'app-person-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './person-list.html',
  styleUrls: ['./person-list.scss'],
})
export class PersonListComponent implements OnInit {
  private service = inject(PersonService);

  data: PersonDTO[] = [];
  loading = false;
  page = 0; size = 10; totalPages = 0; totalElements = 0;

  ngOnInit() { this.load(); }
  load(p: number = this.page) {
    this.loading = true;
    this.service.list(p, this.size).subscribe({
      next: r => { this.data = r.content; this.page = r.page; this.size = r.size; this.totalPages = r.totalPages; this.totalElements = r.totalElements; this.loading = false; },
      error: _ => this.loading = false
    });
  }
  next(){ if (this.page + 1 < this.totalPages) this.load(this.page + 1); }
  prev(){ if (this.page > 0) this.load(this.page - 1); }
  changeSize(s:number){ this.size = s; this.load(0); }

  delete(id?: number){ if(!id) return; if(confirm('¿Eliminar esta persona?')) this.service.delete(id).subscribe(()=> this.load(0)); }

  // UI helpers
  initials(name?: string){ return (name ?? '?').split(' ').map(p=>p[0]).join('').slice(0,2).toUpperCase(); }
  roleBadge(role?: string){
    switch ((role ?? '').toUpperCase()) {
      case 'STUD': return 'text-bg-success';   // verde
      case 'PROF': return 'text-bg-primary';   // azul
      case 'PEND': return 'text-bg-secondary'; // gris
      default:     return 'text-bg-light text-dark';
    }
  }

  trackById = (_: number, it: PersonDTO) => it.id ?? _;
}
