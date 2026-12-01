import { Cpu, Monitor, MemoryStick, HardDrive, Zap, PcCase, CircuitBoard, Fan, Package } from "lucide-react";

// Ícono de Lucide para cada categoría, según su identificador_url en Supabase
const iconos = {
  procesadores: Cpu,
  gpu: Monitor,
  ram: MemoryStick,
  almacenamiento: HardDrive,
  fuentes: Zap,
  gabinetes: PcCase,
  "tarjetas-madre": CircuitBoard,
  enfriamiento: Fan,
};

export function iconoCategoria(identificador) {
  return iconos[identificador] ?? Package;
}

// Dibuja el ícono de una categoría: <IconoCategoria identificador="gpu" size={24} />
export function IconoCategoria({ identificador, ...props }) {
  const Icono = iconos[identificador] ?? Package;
  return <Icono {...props} />;
}
