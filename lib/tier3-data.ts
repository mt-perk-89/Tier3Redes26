export type IncidentType = 'power' | 'fiber' | 'thermal' | 'ups';

export interface TelemetryState {
  desc: string;
  fail: string;
}

export interface TelemetryNode {
  nominal: TelemetryState;
  [key: string]: TelemetryState;
}

export interface IncidentData {
  title: string;
  status: string;
  solution: string;
  auto: string;
  icon: string;
}

export const telemetryStates: Record<string, TelemetryNode> = {
  "sts-panel": {
    nominal: { 
      desc: "Switch de transferencia estática rápida (<4ms) entre alimentaciones vivas.", 
      fail: "Incapacidad de bypass automático." 
    },
    power: { 
      desc: "⚠️ CONMUTACIÓN ACTIVA: Suministrando energía crítica desde Bus B de emergencia.", 
      fail: "¡ALERTA! Línea A sin tensión por caída de acometida exterior." 
    }
  },
  "rack-a01": {
    nominal: { 
      desc: "Backend Engine principal del clúster operativo en NVMe.", 
      fail: "Pérdida de procesamiento síncrono." 
    },
    thermal: { 
      desc: "🔥 ESTRÉS TÉRMICO CRÍTICO: Núcleos operando a 82°C por falla de CRAC A.", 
      fail: "¡PELIGRO! Modulación PWM forzada a 16,000 RPM para evitar apagado de protección." 
    }
  },
  "rack-a02": {
    nominal: { 
      desc: "Database Storage estructural con arreglos distribuidos SAS RAID 10.", 
      fail: "Ruptura de persistencia relacional." 
    },
    thermal: { 
      desc: "🔥 DISCOS EN RIESGO: Temperatura interna superando límites nominales TIER III.", 
      fail: "Escribiendo en caché de contingencia espejo para evitar corrupción física." 
    }
  },
  "core-router": {
    nominal: { 
      desc: "Enrutador de borde Nexus con convergencia e inyección dinámica BGP de doble línea.", 
      fail: "Aislamiento global de servicios." 
    },
    fiber: { 
      desc: "⚡ CONVERGENCIA BGP ACTIVA: Puerto WAN 1 deshabilitado por corte perimetral.", 
      fail: "Transfiriendo el 100% de la carga de tráfico web hacia la portadora aérea ISP-02." 
    }
  }
};

export const incidentData: Record<IncidentType, IncidentData> = {
  power: {
    title: "CAÍDA DE ENERGÍA DE ACOMETIDA A",
    icon: "⚡",
    status: "Falla de suministro eléctrico exterior primario. CAT A inoperativo.",
    solution: "Bypass dinámico en switch estático STS.",
    auto: "Las celdas UPS absorben la carga instantáneamente. Arranca el Generador síncrono CAT B, inyectando flujo eléctrico de emergencia (línea amarilla) hacia el switch STS."
  },
  fiber: {
    title: "CORTE DE FIBRA ÓPTICA ISP-01",
    icon: "🌐",
    status: "Ruptura física de la línea subterránea del proveedor norte. Cero paquetes entrantes.",
    solution: "Conmutación por failover de borde instantáneo en el router Core.",
    auto: "El balanceador cancela el puerto WAN 1 e inyecta el total del tráfico hacia la fibra aérea ISP-02, encendiendo el flujo de red redundante (línea magenta brillante)."
  },
  thermal: {
    title: "COLAPSO DE VENTILACIÓN CRAC A",
    icon: "🔥",
    status: "Falla del motor de inyección principal. Alza drástica de temperatura en racks.",
    solution: "Apagado forzado del extractor A y acoplamiento dinámico del extractor redundante B.",
    auto: "La lógica SCADA arranca el Extractor de Respaldo CRAC B a máxima revolución. El flujo de calor residual cambia a color incandescente, evacuando el aire por la derecha."
  },
  ups: {
    title: "CRISIS DE INVERSOR EN UPS EATON B",
    icon: "🔋",
    status: "Variación de voltaje detectada en celdas de almacenamiento derechas.",
    solution: "Aislamiento físico del clúster de baterías Eaton B.",
    auto: "El switch mecánico desvía el suministro directo de la planta hacia los equipos críticos sin pasar por las celdas dañadas, manteniendo el filtrado armónico intacto."
  }
};

export interface NodeData {
  id: string;
  name: string;
  desc: string;
  fail: string;
}

export const interactiveNodes: NodeData[] = [
  { id: "cat-a", name: "Planta Caterpillar A", desc: "Generador diésel de respaldo síncrono primario.", fail: "Falla crítica por desbielamiento o falta de acometida comercial." },
  { id: "cat-b", name: "Planta Caterpillar B", desc: "Generador secundario TIER III en reposo inteligente.", fail: "En espera de señal de ignición por caída del lado A." },
  { id: "ups-a", name: "UPS Eaton Sistema A", desc: "Banco de baterías online encargado de mitigar ruidos armónicos en Bus A.", fail: "Corte del inversor de estado sólido." },
  { id: "ups-b", name: "UPS Eaton Sistema B", desc: "Respaldo paralelo e independiente para redundancia activa.", fail: "Cortocircuito interno en banco de celdas transaccionales." },
  { id: "sts-panel", name: "Static Transfer Switch", desc: "Switch de transferencia estática rápida (<4ms) entre alimentaciones vivas.", fail: "Incapacidad de bypass automático." },
  { id: "isp-01", name: "Acometida Fibra ISP-01", desc: "Troncal perimetral de fibra óptica (Ruta Norte Subterránea).", fail: "Pérdida de paquetes por ruptura física externa." },
  { id: "isp-02", name: "Acometida Fibra ISP-02", desc: "Troncal aérea de respaldo redundante (Ruta Sur BGP).", fail: "Aislamiento WAN pasivo secundario." },
  { id: "core-router", name: "Core Balanceador WAN", desc: "Enrutador de borde Nexus con convergencia e inyección dinámica BGP de doble línea.", fail: "Aislamiento global de servicios e infraestructura." },
  { id: "net-switch-a", name: "Switch Distribución A", desc: "Switch de distribución multicapa capa 3 - Bus Izquierdo Core.", fail: "Pérdida de conectividad del lado izquierdo." },
  { id: "net-switch-b", name: "Switch Distribución B", desc: "Switch de distribución multicapa capa 3 - Bus Derecho Espejo.", fail: "Pérdida de conectividad del lado derecho." },
  { id: "rack-a01", name: "Server Rack Blade A01", desc: "Backend Engine principal del clúster operativo en NVMe.", fail: "Pérdida de procesamiento síncrono." },
  { id: "rack-a02", name: "Server Rack Blade A02", desc: "Database Storage estructural con arreglos distribuidos SAS RAID 10.", fail: "Ruptura de persistencia relacional." },
  { id: "rack-b01", name: "Server Rack Blade B01", desc: "Auth Engine & JWT clúster de autenticación redundante distribuida.", fail: "Caída del gateway espejo de firmas seguras." },
  { id: "rack-b02", name: "Server Rack Blade B02", desc: "API Gateway y balanceadores Cloud perimetrales de Nexus Studio.", fail: "Desconexión de las API Gateway activas externas." },
  { id: "fan-primary", name: "Extractor Principal CRAC A", desc: "Unidad de climatización e inyección volumétrica activa del Data Hall.", fail: "Falla de motor por torque o bloqueo térmico." },
  { id: "fan-backup", name: "Extractor Respaldo CRAC B (TIER III)", desc: "Extractor de emergencia inactivo (Standby redundante).", fail: "Ninguno. Listo para recibir conmutación de flujo volumétrico." },
  { id: "chiller-a", name: "Chiller Principal A", desc: "Unidad de enfriamiento por agua helada para climatización.", fail: "Falla de compresor o fuga de refrigerante." },
  { id: "chiller-b", name: "Chiller Respaldo B", desc: "Unidad de enfriamiento redundante en standby.", fail: "Ninguno. Listo para activación automática." },
  { id: "pdu-a", name: "PDU Sistema A", desc: "Unidad de distribución de energía para racks lado A.", fail: "Sobrecarga o cortocircuito en distribución." },
  { id: "pdu-b", name: "PDU Sistema B", desc: "Unidad de distribución de energía para racks lado B.", fail: "Sobrecarga o cortocircuito en distribución." },
];

export type LogLevel = 'info' | 'success' | 'warn' | 'danger';

export interface LogEntry {
  id: string;
  time: string;
  text: string;
  level: LogLevel;
}
