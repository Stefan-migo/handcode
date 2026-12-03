import {createContext, useContext} from 'react';
export type StoryLanguage = 'es' | 'en';
export const StoryLanguageContext = createContext<StoryLanguage>('es');
const english: Record<string, string> = {
  'Todo empieza con algo': 'It starts with something', 'que querés lanzar': 'you want to launch', 'o mejorar.': 'or improve.',
  'Pero dar el próximo paso…': 'But taking the next step…', 'puede ser complicado.': 'can get complicated.',
  'Primero, entendamos': 'First, let’s understand', 'cómo trabajás.': 'how you work.',
  'Ideas que': 'Ideas that', 'se vuelven': 'become', 'productos.': 'products.',
  'Herramientas': 'Tools that', 'que se conectan.': 'work together.',
  'Menos pasos': 'Fewer', 'manuales.': 'manual steps.',

  'Después del lanzamiento,': 'After launch,', 'el trabajo sigue.': 'the work continues.',
  'Crear': 'Create', 'Listo': 'Done', 'Construido con intención.': 'Built with intention.',
  'Tareas manuales': 'Manual tasks', 'Información aislada': 'Isolated information',
  'Datos duplicados': 'Duplicated data', 'Herramientas sueltas': 'Disconnected tools',
  'Gmail': 'Gmail', 'Notion': 'Notion', 'Excel': 'Excel', 'ChatGPT': 'ChatGPT', 'WhatsApp': 'WhatsApp',
  'Pendientes': 'To do', 'En curso': 'In progress', 'Pedido listo': 'Ready', 'Pendiente': 'Pending',
  'Pedido #024': 'Order #024', 'Ana': 'Ana', 'Estado': 'Status', 'Responsable': 'Assignee',
  'Sin asignar': 'Unassigned', 'Lucía': 'Lucía', 'Solicitudes': 'Requests', 'Registrado': 'Added',
};
export const translateStory = (text: string, language: StoryLanguage) =>
  language === 'en' ? english[text] ?? text : text;
export const useStoryCopy = () => {
  const language = useContext(StoryLanguageContext);
  return (text: string) => translateStory(text, language);
};
