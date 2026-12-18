import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Servicio { nombre: string; precio: number; foto: string; }
interface Negocio {
  dueno: string; nombreNegocio: string; tipo: string; whatsapp: string;
  bio: string; foto: string; servicios: Servicio[];
  horaApertura: string; horaCierre: string; activo: boolean;
}
interface Cita { negocio: string; whatsappNegocio: string; cliente: string; telefono: string; fecha: string; hora: string; servicio: string; }

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  negocios: Negocio[] = [];
  citas: Cita[] = [];
  vista: 'login' | 'inicio' | 'registrar' | 'mis-citas' = 'login';
  filtroTipo = 'Todos';
  negocioSeleccionado = 0;
  editando = -1;
  emailLogin = '';
  passwordLogin = '';
  mostrarPassword = false;
  modoLogin: 'login' | 'signup' = 'login';
  usuarioActual = '';
  dueno = ''; nombreNegocio = ''; tipo = 'Barbería'; whatsapp = ''; bio = ''; fotoTemp = '';
  horaApertura = '09:00 AM'; horaCierre = '07:00 PM';
  nombreServicio = ''; precioServicio = 0; fotoServicioTemp = '';
  nombreCliente = ''; telefonoCliente = ''; fechaCita = ''; horaCita = '10:00 AM'; servicioSeleccionado = '';
  tipos = ['Barbería', 'Uñas', 'Salón', 'Peluquería', 'Pestañas', 'Tatuajes', 'Masajes', 'Otro'];
  horas = ['09:00 AM','10:00 AM','11:00 AM','12:00 PM','01:00 PM','02:00 PM','03:00 PM','04:00 PM','05:00 PM','06:00 PM','07:00 PM','08:00 PM'];

  ngOnInit() {
    if (typeof window === 'undefined') return;
    this.negocios = JSON.parse(localStorage.getItem('negociosApp') || '[]');
    this.negocios.forEach(n => {
      if (!n.servicios || n.servicios.length === 0) {
        n.servicios = [
          { nombre: 'Cerquillo', precio: 0, foto: '' },
          { nombre: 'Pela Completa', precio: 0, foto: '' },
          { nombre: 'Afeitada', precio: 0, foto: '' }
        ];
      }
    });
    localStorage.setItem('negociosApp', JSON.stringify(this.negocios));
    this.citas = JSON.parse(localStorage.getItem('citasApp') || '[]');
    this.usuarioActual = localStorage.getItem('usuarioActual') || '';
    if (this.usuarioActual) this.vista = 'inicio';
  }

  guardar() {
    if (typeof window === 'undefined') return;
    localStorage.setItem('negociosApp', JSON.stringify(this.negocios));
    localStorage.setItem('citasApp', JSON.stringify(this.citas));
  }

  hacerLogin() {
    if (!this.emailLogin || !this.passwordLogin) { alert('Pon correo y contraseña'); return; }
    if (this.modoLogin === 'signup') {
      const cuentas = JSON.parse(localStorage.getItem('cuentas') || '[]');
      if (cuentas.find((c: any) => c.email === this.emailLogin)) { alert('Ese correo ya está, dale a Login'); return; }
      cuentas.push({ email: this.emailLogin, password: this.passwordLogin });
      localStorage.setItem('cuentas', JSON.stringify(cuentas));
      alert('Cuenta creada. Ahora completa tu información.');
    } else {
      const cuentas = JSON.parse(localStorage.getItem('cuentas') || '[]');
      const existe = cuentas.find((c: any) => c.email === this.emailLogin && c.password === this.passwordLogin);
      if (!existe) { alert('Correo o contraseña incorrectos'); return; }
    }
    localStorage.setItem('usuarioActual', this.emailLogin);
    this.usuarioActual = this.emailLogin;
    this.vista = 'registrar';
  }

  cerrarSesion() { localStorage.removeItem('usuarioActual'); this.usuarioActual = ''; this.vista = 'login'; }

  irAMiNegocio() {
    this.vista = 'registrar';
    if (this.negocios.length > 0) this.editando = this.negocios.length - 1;
    else this.editando = -1;
  }

  subirFoto(event: any, tipo: 'negocio' | 'servicio') {
    const file = event.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => { if (tipo === 'negocio') this.fotoTemp = r.result as string; else this.fotoServicioTemp = r.result as string; };
    r.readAsDataURL(file);
  }

  registrar() {
    if (!this.nombreNegocio || !this.whatsapp || !this.dueno) { alert('Pon tu nombre, nombre del negocio y WhatsApp'); return; }
    this.negocios.push({
      dueno: this.dueno, nombreNegocio: this.nombreNegocio, tipo: this.tipo, whatsapp: this.whatsapp,
      bio: this.bio, foto: this.fotoTemp,
      servicios: [
        { nombre: 'Cerquillo', precio: 0, foto: '' },
        { nombre: 'Pela Completa', precio: 0, foto: '' },
        { nombre: 'Afeitada', precio: 0, foto: '' }
      ],
      horaApertura: this.horaApertura, horaCierre: this.horaCierre, activo: true
    });
    this.guardar();
    alert('Tu negocio fue creado!');
    this.editando = this.negocios.length - 1;
    this.filtroTipo = this.tipo;
    this.vista = 'inicio';
    this.dueno=''; this.nombreNegocio=''; this.whatsapp=''; this.bio=''; this.fotoTemp='';
  }

  agregarServicio() {
    const n = this.negocios[this.editando];
    if (!n) { alert('Primero crea tu negocio'); return; }
    if (!this.nombreServicio) { alert('Pon nombre del servicio'); return; }
    n.servicios.push({ nombre: this.nombreServicio, precio: this.precioServicio, foto: this.fotoServicioTemp });
    this.nombreServicio=''; this.precioServicio=0; this.fotoServicioTemp=''; this.guardar();
  }

  reservar() {
    const n = this.negociosFiltrados[this.negocioSeleccionado];
    if (!n) return;
    if (!n.activo) { alert('Este negocio está desactivado'); return; }
    if (!this.servicioSeleccionado && n.servicios.length > 0) this.servicioSeleccionado = n.servicios[0].nombre;
    if (!this.nombreCliente) { alert('Pon tu nombre'); return; }
    if (!this.fechaCita) { alert('Elige la fecha en el calendario'); return; }
    if (!this.servicioSeleccionado) { alert('Elige un servicio'); return; }
    const ocupada = this.citas.some(c => c.negocio === n.nombreNegocio && c.fecha === this.fechaCita && c.hora === this.horaCita);
    if (ocupada) { alert('Esa hora ya está ocupada, elige otra'); return; }
    this.citas.push({ negocio: n.nombreNegocio, whatsappNegocio: n.whatsapp, cliente: this.nombreCliente, telefono: this.telefonoCliente, fecha: this.fechaCita, hora: this.horaCita, servicio: this.servicioSeleccionado });
    this.guardar();
    const fechaBonita = new Date(this.fechaCita + 'T12:00:00').toLocaleDateString('es-DO', { weekday: 'long', day: 'numeric', month: 'long' });
    const msg = `Hola ${n.nombreNegocio}, soy ${this.nombreCliente}. Quiero reservar: ${this.servicioSeleccionado} el ${fechaBonita} a las ${this.horaCita}. Mi teléfono es ${this.telefonoCliente}`;
    window.open(`https://wa.me/1${n.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
    alert('Cita para el ' + fechaBonita + ' enviada!');
  }

  get tiposDisponibles() { const unicos = [...new Set(this.negocios.map(n => n.tipo))]; return ['Todos', ...unicos]; }
  get negociosFiltrados() { if (this.filtroTipo === 'Todos') return this.negocios; return this.negocios.filter(n => n.tipo === this.filtroTipo); }
  borrarNegocio(i: number) { if (confirm('¿Borrar negocio?')) { this.negocios.splice(i,1); this.guardar(); } }
  borrarServicio(ni: number, si: number) { this.negocios[ni].servicios.splice(si,1); this.guardar(); }
  borrarCita(i: number) { this.citas.splice(i,1); this.guardar(); }
  cambiarActivo(i: number) { this.negocios[i].activo = !this.negocios[i].activo; this.guardar(); }
}