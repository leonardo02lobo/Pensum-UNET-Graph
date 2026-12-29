import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { Sector } from '../data/types'
import { pensum } from '../data/pensum'
import { construirGrafo } from '../model/graph'
import { calcularResaltado } from '../model/resaltado'
import { resumen as calcularResumen } from '../progreso/indice'
import { estadosDeTodas, type EstadoMateria } from '../progreso/estados'
import { HISTORIAL_VACIO, type Historial, type Intento } from '../progreso/tipos'
import {
  almacenDelNavegador,
  cargarHistorial,
  guardarHistorial,
} from '../persistencia/historial'
import { GrafoObsidian, type OrdenCamara } from '../view/GrafoObsidian'
import { GrafoSemestres } from '../view/GrafoSemestres'
import {
  SIN_PANEL,
  altoLibreCromoInferior,
  apoyoCromoInferior,
  desplazamientoCromo,
  franjaDelPanel,
} from './panel'

const GrafoReagraph = lazy(() =>
  import('../view/GrafoReagraph').then((m) => ({ default: m.GrafoReagraph })),
)
import {
  ANCHO_MINIMO_GRAFO,
  debeColapsar,
  esAmplio,
  formaDelPanel,
  tramoDe,
} from './tramos'
import { useTamanoVentana } from './useTamanoVentana'
import { useSincronizacion } from './useSincronizacion'
import { useMovimientoReducido } from './useMovimientoReducido'
import { BarraSuperior } from './BarraSuperior'
import { Buscador } from './Buscador'
import { Cabecera } from './Cabecera'
import { Controles } from './Controles'
import { Leyenda } from './Leyenda'
import { PanelDetalle } from './PanelDetalle'
import { Semestres } from './Semestres'
import { Calculadora, planInicial } from './Calculadora'
import { Plan } from './Plan'
import { ChipsFiltro } from './ChipsFiltro'
import { AyudaTeclado } from './AyudaTeclado'
import { useEnrutado } from './useVista'
import { sinFiltros, type Direccion } from './direccion'
import type { PlanEvaluacion } from '../evaluacion/plan'
import { useTeclado } from './useTeclado'
import { useTema } from './useTema'
import { Inicio } from './Inicio'
import { NavMovil } from './NavMovil'

export function App() {
  const { tema, alternarTema } = useTema()
  const [mostrarInicio, setMostrarInicio] = useState(
    () => window.location.hash === '' || window.location.hash === '#/',
  )
  const grafo = useMemo(() => construirGrafo(pensum), [])
  const {
    direccion,
    navegar: irAVista,
    navegarConMateria: irAVistaConMateria,
    reemplazar,
  } = useEnrutado()
  const vistaPedida = direccion.vista

  // Los cuatro estados que antes vivían en `useState` se derivan ahora de la
  // dirección. No hay copia que sincronizar: es la regla que evita las dos
  // fuentes de verdad (design.md, D3).
  //
  // La materia se valida contra el grafo: la dirección es entrada del usuario y
  // puede nombrar cualquier cosa. Antes de este cambio la selección solo podía
  // venir de un clic sobre un nodo real, así que todo lo de aguas abajo
  // —`calcularResaltado`, el panel, el enfoque— da por hecho que el id existe y
  // lanza si no. Un enlace con una materia inventada dejaba la pantalla en
  // blanco.
  const seleccion =
    direccion.materia !== null && grafo.materias.has(direccion.materia)
      ? direccion.materia
      : null
  const sectorFiltrado = direccion.sector
  const estadoFiltrado = direccion.estado
  // El semestre se valida contra los que el pensum tiene de verdad. `direccion`
  // es un módulo puro y solo puede comprobar que sea un entero positivo; que
  // exista un semestre 99 lo sabe el grafo. Sin esto, `?semestre=99` mostraba
  // un chip que no filtraba nada y dejaba la escena entera atenuada.
  const semestresReales = useMemo(
    () => new Set([...grafo.materias.values()].map((m) => m.semestre)),
    [grafo],
  )
  const semestreFiltrado =
    direccion.semestre !== null && semestresReales.has(direccion.semestre)
      ? direccion.semestre
      : null

  const cambiar = useCallback(
    (parcial: Partial<Direccion>) => reemplazar({ ...direccion, ...parcial }),
    [direccion, reemplazar],
  )
  const setSeleccion = useCallback(
    (id: string | null) => cambiar({ materia: id }),
    [cambiar],
  )
  const setSectorFiltrado = useCallback(
    (v: Sector | null) => cambiar({ sector: v }),
    [cambiar],
  )
  const setSemestreFiltrado = useCallback(
    (v: number | null) => cambiar({ semestre: v }),
    [cambiar],
  )
  const setEstadoFiltrado = useCallback(
    (v: EstadoMateria | null) => cambiar({ estado: v }),
    [cambiar],
  )

  // ── Disposición ───────────────────────────────────────────────────────────
  //
  // El reflujo vive aquí, que es quien posiciona las cinco islas. Repartirlo
  // entre los componentes haría imposible razonar sobre «¿se solapan?», que es
  // una propiedad del conjunto y no de cada isla (design.md, D2).
  const { ancho, alto } = useTamanoVentana()
  const movimientoReducido = useMovimientoReducido()
  const tramo = tramoDe(ancho)
  const amplio = esAmplio(tramo)
  const colapsar = debeColapsar(tramo)
  const forma = formaDelPanel(tramo)

  const estrecho = ancho > 0 && ancho < ANCHO_MINIMO_GRAFO
  const puedeGrafo = !estrecho
  const vista = !puedeGrafo && vistaPedida === 'grafo' ? 'plan' : vistaPedida

  // La caída a la lista se fija en el fragmento en vez de quedarse como una
  // derivación. Si no, al ensanchar la ventana la condición se revierte y la
  // aplicación devuelve al usuario al grafo por su cuenta — y mover a alguien
  // de sitio por redimensionar es peor que el problema que resuelve.
  useEffect(() => {
    if (vista === 'plan' && vistaPedida === 'grafo') irAVista('plan')
  }, [vista, vistaPedida, irAVista])
  const vistasDisponibles = useMemo(
    () =>
      puedeGrafo
        ? (['grafo', 'plan', 'calculadora'] as const)
        : (['plan', 'calculadora'] as const),
    [puedeGrafo],
  )

  const [hover, setHover] = useState<string | null>(null)
  const [modoGrafo, setModoGrafo] = useState<'semestres' | '2d' | '3d'>('semestres')
  const [ayudaAbierta, setAyudaAbierta] = useState(false)
  const [orden, setOrden] = useState<OrdenCamara | null>(null)
  const nonce = useRef(0)

  // Alto real de la cabecera. En el tramo estrecho —el grafo visto por
  // insistencia del usuario— la cabecera envuelve y crece hasta ~229 px, y el
  // cromo de la esquina opuesta se le monta encima. Se mide en vez de suponer
  // porque el alto depende de cuánto envuelva, que depende del ancho.
  const busquedaRef = useRef<HTMLInputElement>(null)
  const cabeceraRef = useRef<HTMLElement>(null)
  const [altoCabecera, setAltoCabecera] = useState(0)
  useLayoutEffect(() => {
    const el = cabeceraRef.current
    if (!el) return
    const medir = () => setAltoCabecera(el.getBoundingClientRect().height)
    medir()
    const obs = new ResizeObserver(medir)
    obs.observe(el)
    return () => obs.disconnect()
  })

  // ── Historial ─────────────────────────────────────────────────────────────
  //
  // Se carga durante el render, no en un efecto: `localStorage` es síncrono, y
  // cargarlo después obliga a arrancar con un historial vacío que el efecto de
  // guardado escribiría encima antes de que llegue el real. Así el primer
  // render ya tiene lo guardado y no hay ventana para pisarlo.
  const almacen = useMemo(() => almacenDelNavegador(), [])
  const carga = useMemo(() => (almacen ? cargarHistorial(almacen) : null), [almacen])
  const [historial, setHistorial] = useState<Historial>(carga?.historial ?? HISTORIAL_VACIO)

  const avisoAlmacen =
    carga === null
      ? 'Este navegador no permite guardar; tu historial no se conservará.'
      : carga.estado === 'corrupto'
        ? 'No se pudo leer el historial guardado. Se empieza en blanco.'
        : carga.estado === 'version-futura'
          ? `Hay un historial de una versión posterior (${carga.version}). No se tocará: actualiza la aplicación.`
          : null

  // Solo se escribe cuando el historial cambia de verdad. Sin esto, montar la
  // aplicación guardaría encima de un dato corrupto antes de que el usuario
  // toque nada, borrando la evidencia.
  const ultimoGuardado = useRef(historial)
  useEffect(() => {
    if (!almacen || historial === ultimoGuardado.current) return
    guardarHistorial(historial, almacen)
    ultimoGuardado.current = historial
  }, [historial, almacen])

  const sync = useSincronizacion({ almacen, historial, setHistorial })

  // ── Calculadora ───────────────────────────────────────────────────────────
  //
  // Los planes viven solo en memoria (design.md, D7): son papel de borrador.
  // Se indexan por materia para que cambiar de asignatura y volver no los
  // pierda dentro de la misma sesión; se pierden al recargar.
  const [planes, setPlanes] = useState<Record<string, PlanEvaluacion>>({})
  // Qué definitiva se registró ya desde la calculadora, por materia. Evita
  // añadir el mismo intento dos veces de un doble clic o de volver a la
  // pestaña. Si la definitiva cambia, vuelve a poder registrarse.
  const [registradas, setRegistradas] = useState<Record<string, number>>({})

  // `materiaCalculada` y `seleccion` eran dos estados con dos selectores de
  // materia, y ninguno le contaba al otro lo que sabía. Ahora son el mismo dato
  // —`direccion.materia`— con dos usos (design.md, D5).
  const materiaCalculada = seleccion

  const elegirMateriaCalculada = useCallback(
    (id: string | null) => setSeleccion(id),
    [setSeleccion],
  )

  // El plan inicial se crea al ENTRAR en la calculadora con una materia, venga
  // de donde venga, en vez de solo al elegirla en su propio selector. Los
  // planes siguen viviendo solo en memoria, indexados por materia.
  useEffect(() => {
    if (vistaPedida !== 'calculadora' || direccion.materia === null) return
    const id = direccion.materia
    setPlanes((previos) => {
      if (previos[id]) return previos
      const materia = grafo.materias.get(id)
      return materia ? { ...previos, [id]: planInicial(materia) } : previos
    })
  }, [vistaPedida, direccion.materia, grafo])

  const registrarIntentos = useCallback((id: string, intentos: readonly Intento[]) => {
    setHistorial((h) => {
      const siguiente = { ...h }
      if (intentos.length === 0) delete siguiente[id]
      else siguiente[id] = intentos
      return siguiente
    })
  }, [])

  // ── Derivados ─────────────────────────────────────────────────────────────
  const resumen = useMemo(
    () => calcularResumen(historial, grafo.materias),
    [historial, grafo],
  )
  const estados = useMemo(() => estadosDeTodas(historial, grafo), [historial, grafo])
  const progresoActivo = useMemo(
    () => Object.values(historial).some((i) => i.length > 0),
    [historial],
  )

  // Lo inscribible sale de `estados`, no de un recorrido propio del historial:
  // `disponible` ya significa «prelaciones aprobadas y compuerta cumplida».
  const inscribible = useMemo(() => {
    let materias = 0
    let uc = 0
    for (const [id, estado] of estados) {
      if (estado !== 'disponible') continue
      materias += 1
      uc += grafo.materias.get(id)!.uc
    }
    return { materias, uc }
  }, [estados, grafo])

  // La selección manda sobre el cursor: el cono persiste al retirarlo.
  const activo = seleccion ?? hover
  const resaltado = useMemo(
    () => (activo === null ? null : calcularResaltado(grafo, activo)),
    [grafo, activo],
  )

  const irA = useCallback(
    (id: string) => {
      setSeleccion(id)
    },
    [setSeleccion],
  )

  // El enfoque se dispara cuando la materia de la dirección CAMBIA, no cuando
  // la dirección se vuelve a leer (design.md, D7). Así llegar por enlace o por
  // el botón atrás enfoca una vez, y un render posterior no reenfoca sobre una
  // cámara que el usuario ya movió.
  const materiaEnfocada = useRef<string | null>(null)
  useEffect(() => {
    if (direccion.materia === materiaEnfocada.current) return
    materiaEnfocada.current = direccion.materia
    if (direccion.materia === null) return
    if (!grafo.materias.has(direccion.materia)) return
    setOrden({ tipo: 'enfocar', id: direccion.materia, nonce: (nonce.current += 1) })
  }, [direccion.materia, grafo])

  // Saltos desde la lista. Reutilizan `irA` y `elegirMateriaCalculada` para
  // que una materia abierta desde el plan llegue igual que si se hubiera
  // elegido en su vista de destino: seleccionada y enfocada en el grafo, con
  // su plan inicial ya creado en la calculadora.
  const verEnGrafo = useCallback(
    (id: string) => {
      irAVistaConMateria('grafo', id)
    },
    [irAVistaConMateria],
  )

  const calcularMateria = useCallback(
    (id: string) => irAVistaConMateria('calculadora', id),
    [irAVistaConMateria],
  )

  const limpiar = useCallback(
    () => reemplazar({ ...sinFiltros(direccion), materia: null }),
    [direccion, reemplazar],
  )

  const registrarDefinitiva = useCallback((id: string, nota: number) => {
    setHistorial((h) => ({ ...h, [id]: [...(h[id] ?? []), { tipo: 'regular', nota }] }))
    setRegistradas((r) => ({ ...r, [id]: nota }))
  }, [])

  // El teclado navega el grafo; en la calculadora estorbaría.
  const enfocarBusqueda = useCallback(() => {
    busquedaRef.current?.focus()
    busquedaRef.current?.select()
  }, [])

  useTeclado({
    grafo,
    seleccion: vista === 'grafo' ? seleccion : null,
    irA,
    limpiar,
    enfocarBusqueda: vista === 'grafo' ? enfocarBusqueda : undefined,
  })

  const materia = seleccion === null ? null : (grafo.materias.get(seleccion) ?? null)

  if (mostrarInicio) {
    return (
      <Inicio
        grafo={grafo}
        resumen={resumen}
        estados={estados}
        inscribible={inscribible}
        tema={tema}
        vista={vista}
        disponibles={vistasDisponibles}
        onAlternarTema={alternarTema}
        onIniciar={(v) => {
          setMostrarInicio(false)
          irAVista(v === 'grafo' && !puedeGrafo ? 'plan' : v)
        }}
        onVerMateria={(id) => {
          setMostrarInicio(false)
          if (puedeGrafo) irAVistaConMateria('grafo', id)
          else irAVista('plan')
        }}
      />
    )
  }

  if (vista === 'plan') {
    return (
      <div className="flex h-full w-full flex-col overflow-hidden bg-void text-ink">
        <BarraSuperior
          vista={vista}
          disponibles={vistasDisponibles}
          onIrInicio={() => setMostrarInicio(true)}
          onIr={irAVista}
          tema={tema}
          onAlternarTema={alternarTema}
        />
        <main key="plan" className="animate-view-enter min-h-0 flex-1 overflow-hidden">
          <Plan
            grafo={grafo}
            estados={estados}
            resumen={resumen}
            historial={historial}
            estadoFiltrado={estadoFiltrado}
            onFiltrarEstado={setEstadoFiltrado}
            onRegistrar={registrarIntentos}
            onVerEnGrafo={puedeGrafo ? verEnGrafo : undefined}
            onCalcular={calcularMateria}
            onImportar={setHistorial}
            sync={sync}
            aviso={
              estrecho
                ? 'El grafo solo está habilitado en escritorio (≥ 1024 px). Mientras tanto, aquí está el pensum como lista.'
                : null
            }
          />
        </main>
        <NavMovil
          vista={vista}
          onIr={irAVista}
          disponibles={vistasDisponibles}
          onIrInicio={() => setMostrarInicio(true)}
        />
      </div>
    )
  }

  if (vista === 'calculadora') {
    return (
      <div className="flex h-full w-full flex-col overflow-hidden bg-void text-ink">
        <BarraSuperior
          vista={vista}
          disponibles={vistasDisponibles}
          onIrInicio={() => setMostrarInicio(true)}
          onIr={irAVista}
          tema={tema}
          onAlternarTema={alternarTema}
        />
        <main key="calculadora" className="animate-view-enter min-h-0 flex-1 overflow-hidden">
          <Calculadora
            grafo={grafo}
            planes={planes}
            onCambiarPlan={(plan) => setPlanes((p) => ({ ...p, [plan.materiaId]: plan }))}
            materiaId={materiaCalculada}
            onElegirMateria={elegirMateriaCalculada}
            intentosDe={(id) => historial[id] ?? []}
            registradas={registradas}
            onRegistrar={registrarDefinitiva}
          />
        </main>
        <NavMovil
          vista={vista}
          onIr={irAVista}
          disponibles={vistasDisponibles}
          onIrInicio={() => setMostrarInicio(true)}
        />
      </div>
    )
  }

  if (vista === 'grafo' && modoGrafo === 'semestres') {
    return (
      <div className="flex h-full w-full flex-col overflow-hidden bg-void text-ink">
        <BarraSuperior
          vista={vista}
          disponibles={vistasDisponibles}
          onIrInicio={() => setMostrarInicio(true)}
          onIr={irAVista}
          tema={tema}
          onAlternarTema={alternarTema}
          centro={<Buscador grafo={grafo} estados={estados} onElegir={irA} campoRef={busquedaRef} />}
        />

        <main key="grafo-sem" className="animate-view-enter relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="z-20 border-b border-hairline bg-void-soft/80 px-4 py-2 backdrop-blur-md">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2">
              <div className="w-full md:hidden">
                <Buscador grafo={grafo} estados={estados} onElegir={irA} campoRef={busquedaRef} />
              </div>
              <Cabecera
                resumen={resumen}
                inscribible={inscribible}
                hayProgreso={progresoActivo}
                onVerInscribible={() => {
                  setEstadoFiltrado(progresoActivo ? 'disponible' : null)
                  irAVista('plan')
                }}
              />
              <ChipsFiltro
                sector={sectorFiltrado}
                estado={estadoFiltrado}
                semestre={semestreFiltrado}
                onQuitarSector={() => setSectorFiltrado(null)}
                onQuitarEstado={() => setEstadoFiltrado(null)}
                onQuitarSemestre={() => setSemestreFiltrado(null)}
                onQuitarTodos={() => reemplazar(sinFiltros(direccion))}
              />
              <Leyenda
                colapsadaPorDefecto
                desplegarAbajo
                altoMaximo={320}
                grafo={grafo}
                historial={historial}
                resumen={resumen}
                estados={estados}
                sectorFiltrado={sectorFiltrado}
                estadoFiltrado={estadoFiltrado}
                onFiltrar={setSectorFiltrado}
                onFiltrarEstado={setEstadoFiltrado}
                onImportar={setHistorial}
                sync={sync}
                onIr={irA}
              />
              <div className="ml-auto flex items-center gap-1 rounded-full border border-hairline bg-void p-1 text-xs">
                {(
                  [
                    ['semestres', 'Semestres'],
                    ['2d', 'Orbital 2D'],
                    ['3d', '3D'],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setModoGrafo(m)}
                    className={`rounded-full px-3 py-1 transition duration-200 active:scale-[0.97] ${
                      modoGrafo === m
                        ? 'bg-accent font-medium text-white'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="relative min-h-0 flex-1 overflow-hidden">
            <GrafoSemestres
              grafo={grafo}
              estados={estados}
              resaltado={resaltado}
              seleccion={seleccion}
              sectorFiltrado={sectorFiltrado}
              semestreFiltrado={semestreFiltrado}
              estadoFiltrado={estadoFiltrado}
              progresoActivo={progresoActivo}
              onSelect={setSeleccion}
              onHover={setHover}
            />
            {materia && (
              <PanelDetalle
                grafo={grafo}
                materia={materia}
                intentos={historial[materia.id] ?? []}
                estado={estados.get(materia.id)!}
                ucAprobadas={resumen.ucAprobadas}
                onRegistrar={registrarIntentos}
                onIr={irA}
                onCerrar={() => setSeleccion(null)}
                forma={forma}
              />
            )}
          </div>
        </main>
        <NavMovil
          vista={vista}
          onIr={irAVista}
          disponibles={vistasDisponibles}
          onIrInicio={() => setMostrarInicio(true)}
        />
      </div>
    )
  }

  const modo3D = modoGrafo === '3d'

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-void text-ink">
      <BarraSuperior
        vista={vista}
        disponibles={vistasDisponibles}
        onIrInicio={() => setMostrarInicio(true)}
        onIr={irAVista}
        tema={tema}
        onAlternarTema={alternarTema}
      />
      <main key="grafo-canvas" className="animate-view-enter relative min-h-0 flex-1">
        {modo3D ? (
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center text-xs text-ink-muted">
              Cargando vista 3D…
            </div>
          }
        >
          <GrafoReagraph
            grafo={grafo}
            resaltado={resaltado}
            seleccion={seleccion}
            sectorFiltrado={sectorFiltrado}
            semestreFiltrado={semestreFiltrado}
            estadoFiltrado={estadoFiltrado}
            estados={estados}
            progresoActivo={progresoActivo}
            onHover={setHover}
            onSelect={setSeleccion}
            movimientoReducido={movimientoReducido}
            nombreSeleccion={materia?.nombre ?? null}
            onVerLista={() => irAVista('plan')}
            orden={orden}
            tema={tema}
            modo3D
          />
        </Suspense>
      ) : (
        <GrafoObsidian
          grafo={grafo}
          resaltado={resaltado}
          sectorFiltrado={sectorFiltrado}
          semestreFiltrado={semestreFiltrado}
          estadoFiltrado={estadoFiltrado}
          estados={estados}
          progresoActivo={progresoActivo}
          franjaPanel={materia === null ? SIN_PANEL : franjaDelPanel(forma, ancho, alto)}
          onHover={setHover}
          onSelect={setSeleccion}
          movimientoReducido={movimientoReducido}
          nombreSeleccion={materia?.nombre ?? null}
          onVerLista={() => irAVista('plan')}
          orden={orden}
          tema={tema}
        />
      )}

      {/* Cromo 2D. `pointer-events-none` deja que el ratón llegue al lienzo;
          cada isla lo vuelve a activar para sí. */}
      <div className="pointer-events-none absolute inset-0">
        {/* Acotada al ancho útil: sin esto la cabecera mide 410 px y desborda
            una ventana de 375, que es el caso de quien insiste en ver el grafo
            por debajo del umbral. */}
        <header
          ref={cabeceraRef}
          className="absolute top-4 left-4 flex flex-col gap-2"
          style={{ maxWidth: `calc(100vw - 2rem)` }}
        >
          <div>
            <h1 className="text-sm font-semibold tracking-tight text-ink">
              Pensum · Ingeniería en Informática
            </h1>
            <p className="text-xs text-ink-muted">
              {pensum.meta.universidad.replace(/ \(UNET\)$/, '')} ·{' '}
              <span className="font-mono">{grafo.materias.size}</span> materias
            </p>
          </div>
          <Cabecera
            resumen={resumen}
            inscribible={inscribible}
            hayProgreso={progresoActivo}
            onVerInscribible={() => {
              setEstadoFiltrado(progresoActivo ? 'disponible' : null)
              irAVista('plan')
            }}
          />
          <Buscador grafo={grafo} estados={estados} onElegir={irA} campoRef={busquedaRef} />
          <ChipsFiltro
            sector={sectorFiltrado}
            estado={estadoFiltrado}
            semestre={semestreFiltrado}
            onQuitarSector={() => setSectorFiltrado(null)}
            onQuitarEstado={() => setEstadoFiltrado(null)}
            onQuitarSemestre={() => setSemestreFiltrado(null)}
            onQuitarTodos={() => reemplazar(sinFiltros(direccion))}
          />
          {avisoAlmacen && (
            <p className="pointer-events-auto max-w-80 rounded-md border border-amber-600/40 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-800">
              {avisoAlmacen}
            </p>
          )}
        </header>

        <div
          className="absolute flex flex-col items-end gap-2"
          style={{
            right: desplazamientoCromo(forma, materia !== null, ancho),
            // En estrecho no caben lado a lado: se apila debajo.
            top: tramo === 'estrecho' ? altoCabecera + 24 : 16,
          }}
        >
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setModoGrafo('semestres')}
              className="glass-panel rounded-full border border-hairline px-3 py-2 text-xs font-medium text-ink shadow-card transition duration-200 hover:bg-surface-alt active:scale-[0.97]"
            >
              Vista Semestres
            </button>
          </div>
          <Controles
            onVistaInicial={() => setOrden({ tipo: 'inicial', nonce: (nonce.current += 1) })}
            onReagitar={
              modo3D
                ? undefined
                : () => setOrden({ tipo: 'reagitar', nonce: (nonce.current += 1) })
            }
            modo3D={modo3D}
            onAlternar3D={() => setModoGrafo(modo3D ? '2d' : '3d')}
          />
          <AyudaTeclado
            abierta={ayudaAbierta}
            onAlternar={() => setAyudaAbierta((v) => !v)}
          />
        </div>

        <div
          className="absolute left-4"
          style={{ bottom: apoyoCromoInferior(forma, materia !== null, alto) }}
        >
          <Leyenda
            colapsadaPorDefecto={colapsar}
            // La cabecera ocupa ~200 px con el buscador; el resto de la
            // columna izquierda es lo que le queda a la leyenda.
            altoMaximo={
              // 56 px de cromo propio (pestañas) sobre la zona desplazable.
              altoLibreCromoInferior(forma, materia !== null, alto, 200) - 56
            }
            grafo={grafo}
            historial={historial}
            resumen={resumen}
            estados={estados}
            sectorFiltrado={sectorFiltrado}
            estadoFiltrado={estadoFiltrado}
            onFiltrar={setSectorFiltrado}
            onFiltrarEstado={setEstadoFiltrado}
            onImportar={setHistorial}
            sync={sync}
            onIr={irA}
          />
        </div>

        <div
          className={
            amplio
              ? 'absolute left-1/2 -translate-x-1/2'
              : 'absolute right-4'
          }
          style={{ bottom: apoyoCromoInferior(forma, materia !== null, alto) }}
        >
          <Semestres
            compacto={colapsar}
            grafo={grafo}
            activo={semestreFiltrado}
            onElegir={(s) => {
              setSemestreFiltrado(s)
              setSeleccion(null)
            }}
            onIr={irA}
          />
        </div>

        {materia && (
          <PanelDetalle
            grafo={grafo}
            materia={materia}
            intentos={historial[materia.id] ?? []}
            estado={estados.get(materia.id)!}
            ucAprobadas={resumen.ucAprobadas}
            onRegistrar={registrarIntentos}
            onIr={irA}
            onCerrar={() => setSeleccion(null)}
            forma={forma}
          />
        )}
      </div>
      </main>
    </div>
  )
}
