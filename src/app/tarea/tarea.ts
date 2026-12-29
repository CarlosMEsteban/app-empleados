import { Component } from '@angular/core';
import { TareaModel } from './tarea.model';
import { TareaService } from './tarea.service';
import { FormsModule } from '@angular/forms';
import { appConfig } from '../app.config';
import { TitleService } from '../services/title.service';
import { Fechas } from '../util/fechas';
import { ProductoService } from '../producto/producto.service';
import { ProductoModel } from '../producto/producto.model';



@Component({
  selector: 'app-tarea',
  imports: [FormsModule],
  templateUrl: './tarea.html',
  styleUrl: './tarea.css'
})
export class Tarea 
{
  private _saveTimers: Map<string, any> = new Map<string, any>();
  lTareas: TareaModel[] = [];
  lProductos: ProductoModel[] = [];

  

  bMostrarBotonesEspeciales: boolean = false;

  nuevaTarea: TareaModel = new TareaModel({bFija: false, hInicio: "", hDuracion: "", dTarea: "", aPara: ""});

  tareaServicio: TareaService;
  productoServicio: ProductoService;
  constructor(tareaServicio: TareaService, 
              productoServicio: ProductoService,
              private titleServicio: TitleService) 
  {
    this.tareaServicio = tareaServicio;
    this.productoServicio = productoServicio;
    this.productoServicio.listarProductos(new ProductoModel({})).then((productos) =>this.lProductos = productos);
    titleServicio.setTitle("Tareas");
    appConfig
  }
  

  ordenarTareas() 
  {
    console.log("Ordenar tareas");
    this.tareaServicio.obtenerTareas().then((tareas) =>   
    {
      this.lTareas = tareas.sort((a, b) => a.getHFInalNumero() - b.getHFInalNumero());
    }
    );
  }

  crearTareasFijas()
  {
    this.tareaServicio.agregarTareasFijas();
  }

  // TODO Pasar este método a TareaModel
  calcularHFinal(hInicio: string, hDuracion: string): string
  {
    const partesInicio = hInicio.split(':');
    const partesDuracion = hDuracion.split(':');

    const horasInicio = parseInt(partesInicio[0], 10);
    const minutosInicio = parseInt(partesInicio[1], 10);
    const horasDuracion = parseInt(partesDuracion[0], 10);
    const minutosDuracion = parseInt(partesDuracion[1], 10);

    let minutosFinal = horasInicio * 60 + minutosInicio + horasDuracion * 60 + minutosDuracion;
    const horasFinal = Math.floor(minutosFinal / 60);
    minutosFinal = minutosFinal % 60;

    let resultado = `${horasFinal}:${minutosFinal.toString().padStart(2, '0')}`;

    if (resultado.length == 4)
      resultado = "0" + resultado;
    return resultado;
  }

  calcularModifHFinal(tarea: TareaModel)
  {
    tarea.hFinal = this.calcularHFinal(tarea.hInicio, tarea.hDuracion);
    this.tareaServicio.modificarHoras(tarea.id!, tarea.hInicio, tarea.hDuracion, tarea.hFinal);
  }

  horaActual(indice: string | undefined)
  {
    if (indice != undefined)
    {
      let tarea: TareaModel = this.lTareas.find(t => t.id === indice)!;
      tarea.hInicio = Fechas.obtenerHoraActualMasUno();
      this.calcularModifHFinal(tarea);
      /*let ahora = new Date();
      let horas = ahora.getHours().toString().padStart(2, '0');
      let nMinutos = ahora.getMinutes();
      if (nMinutos == 59)
      {
        if (horas == "23")
          horas = "00";
        else
          horas = horas + 1;
        nMinutos = 0;
      }
      else
        nMinutos = nMinutos + 1;


      const minutos = nMinutos.toString().padStart(2, '0');
      
      tarea.hInicio = `${horas}:${minutos}`;*/
      
    }
    

  }  
  
  poner2359(indice: string | undefined)
  {
    if (indice != undefined)
    {
      let tarea: TareaModel = this.lTareas.find(t => t.id === indice)!;
      tarea.hDuracion = "23:59";
      this.calcularModifHFinal(tarea);
    }
  }
  
  clasePara(aPara: string): string
  {
    switch (aPara.toUpperCase())  
    {
      case 'ABEJAS':
        return "input-bandas-v";
      case 'CHARCA':
        return 'charca';
      case 'TREN VECINDARIO':
        return 'trenVecindario';
      case 'TREN':
        return 'trenVecindario';
      case 'GREG':
        return 'greg';
      case "TOMMY":
        return 'tommy';
      case 'PASE':
        return 'pase';
      case 'BARCO':
        return 'barco';
      case 'VALLE':
        return 'valle';
      case 'DERBY':
        return 'derby';
      case 'ARCE':
        return 'arce';
        case 'ARDILLAS':
          return 'ardillas';
      default:
        if (aPara.startsWith('8') && aPara.length > 1)
          return 'feria'
        else
          return '';
    }
  }

  

  claseCantidades(cantidad: number): string
  {
    if (cantidad > 0)
    {
      return '';
    }
    else
    {
      return 'nada';
    }
  }

  hFinal(hora: String): string
  {
    if (hora < "08:00")
      return 'temprano';
    else if (hora >= "08:00" && hora < "15:15")
      return 'medio'; 
    else
      return 'tarde';
  }

  async agregarTarea()
  {
    this.encadenar(false);
  }

  cadena()
  {
    this.encadenar(true)
  }

  encadenar(bEncadenar: boolean)
  {
    if (this.nuevaTarea.hDuracion == "")
      this.nuevaTarea.hDuracion = "00:00";
    let tareaAntigua = this.nuevaTarea.clonar();
    
    this.nuevaTarea.bFija = false;
    this.nuevaTarea.hFinal = this.calcularHFinal(this.nuevaTarea.hInicio, this.nuevaTarea.hDuracion);
    tareaAntigua.hInicio = this.calcularHFinal(this.nuevaTarea.hFinal, "00:01");
    if (tareaAntigua.nOrden > 0 && tareaAntigua.nOrden < tareaAntigua.nTotal)
      tareaAntigua.nOrden++;
    this.tareaServicio.insertarTarea(this.nuevaTarea).then((id) => 
    {
      this.nuevaTarea.id = id;
      this.lTareas.push(this.nuevaTarea);
      this.nuevaTarea = new TareaModel({bFija: false, hInicio: "", hDuracion: "", dTarea: "", aPara: ""});
      this.ordenarTareas();
      if (bEncadenar)
        this.nuevaTarea = tareaAntigua;
      

    });    
    
  }

  eliminar(id: string)
  {
    this.tareaServicio.eliminarTarea(id).then(() => 
    {
      this.lTareas = this.lTareas.filter(tarea => tarea.id !== id); // Actualiza la lista local después de eliminar
    });
  }

  onTareaChanged(tarea: TareaModel, campo: string, valor: any) {
    // el ngModel ya habrá actualizado tarea, pero aseguramos el valor si hace falta:
    (tarea as any)[campo] = valor;

    // recalcula hFinal si cambia inicio o duración
    if (campo === 'hInicio' || campo === 'hDuracion') {
      this.calcularModifHFinal(tarea);
    }

    // debounce para evitar muchas peticiones seguidas
    const key = tarea.id ?? JSON.stringify(tarea);
    if (this._saveTimers.has(key)) {
      clearTimeout(this._saveTimers.get(key));
    }
    this._saveTimers.set(key, setTimeout(async () => {
      try {
        // llama al servicio que persiste la tarea (ajusta el método según tu servicio)
        if (this.tareaServicio && typeof this.tareaServicio.modificarTarea === 'function') {
          await this.tareaServicio.modificarTarea(tarea);
          console.log('Tarea guardada', tarea.id);
        }
      } catch (err) {
        console.error('Error guardando tarea', err);
      } finally {
        this._saveTimers.delete(key);
      }
    }, 600)); // 600 ms debounce
  }

  
  mostrarBotonesEspeciales()
  {
    this.bMostrarBotonesEspeciales = !this.bMostrarBotonesEspeciales;
  }


  nuevaTareaHora(hora: string)
  {
    this.nuevaTarea.hInicio = this.calcularHFinal(hora, "00:01");
  }

  ponerTiempos()
  {
    const dTarea = this.nuevaTarea.dTarea.toUpperCase();
    if (dTarea != "" && ! dTarea.includes("PONER") && ! dTarea.includes("COMPRAR"))
    {
      if (this.nuevaTarea.hInicio == "")
        this.nuevaTarea.hInicio = Fechas.obtenerHoraActualMasUno();

      console.log("Tamaño lista productos: " + this.lProductos.length );
      
      if (dTarea == "LLEGA PEDIDO")
      {
        this.nuevaTarea.hDuracion = "00:30";
        
      }
      else
      {
        if (this.nuevaTarea.hDuracion == "")
        {
          let costeMasProbable = -1;
          let encontrado = false;

          for (let producto of this.lProductos)
          {
            if (! encontrado)
            {
              const nombreProducto = producto.getNombre().toUpperCase();
              if (nombreProducto == dTarea)
              {
                costeMasProbable = producto.getCoste();
                encontrado = true;
              }
              else if (nombreProducto.includes(dTarea) || dTarea.includes(nombreProducto))
              {
                // Aquí puedes implementar lógica adicional si es necesario
                costeMasProbable = producto.getCoste();
              }
            }
              
          }
          if (costeMasProbable >= 0)
            this.nuevaTarea.hDuracion = Fechas.minutosAString(costeMasProbable);
        }
      }
      
    }
    else if (dTarea.includes("COMPRAR")){
      if (this.nuevaTarea.hInicio == "")
        this.nuevaTarea.hInicio = "07:00";
    }
    else if (dTarea.includes("PONER"))
      if (this.nuevaTarea.hInicio == "")
        this.nuevaTarea.hInicio = "08:00";
  }

ponerTiemposLista(id?: string)
  {
    let tarea: TareaModel = this.lTareas.find(t => t.id === id)!;
    const dTarea = tarea.dTarea.toUpperCase();
    if (! dTarea.includes("PONER") && dTarea != "")
    {
      tarea.hInicio = Fechas.obtenerHoraActualMasUno();

      
      
      if (dTarea == "LLEGA PEDIDO")
      {
        tarea.hDuracion = "00:30";        
      }
      else
      {
      
          let costeMasProbable = -1;
          let encontrado = false;

          for (let producto of this.lProductos)
          {
            if (! encontrado)
            {
              const nombreProducto = producto.getNombre().toUpperCase();
              if (nombreProducto == dTarea)
              {
                costeMasProbable = producto.getCoste();
                encontrado = true;
              }
              else if (nombreProducto.includes(dTarea) || dTarea.includes(nombreProducto))
              {
                // Aquí puedes implementar lógica adicional si es necesario
                costeMasProbable = producto.getCoste();
              }
            }
              
          }
          if (costeMasProbable >= 0)
            tarea.hDuracion = Fechas.minutosAString(costeMasProbable);
        
      }
     this.calcularModifHFinal(tarea); 
    }
  }  
}
