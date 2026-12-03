import {toScrollFrame} from './story/design';

export const chapters = {
  es: ['La idea', 'El desafío', 'A tu medida', 'El producto', 'La conexión', 'Lo que sigue', 'HandCode'],
  en: ['The idea', 'The challenge', 'Made for you', 'The product', 'Connected', 'What’s next', 'HandCode'],
};
// Rest after each scene's main action and before its exit fade.
export const chapterFrames = [105, 234, 382, 557, 787, 946, 1014].map(toScrollFrame);
export const summary = {
  es: [
    ['Todo empieza con algo que querés lanzar o mejorar.', 'Una aplicación, una herramienta interna o una nueva forma de trabajar.'],
    ['Dar el próximo paso puede ser complicado.', 'Las tareas manuales y las herramientas desconectadas pueden frenar tu próximo paso.'],
    ['Primero, entendamos cómo trabajás.', 'Revisamos tus tareas y recomendamos la solución que mejor encaja con tu forma de trabajar.'],
    ['Ideas que se vuelven productos.', 'Desarrollamos aplicaciones y software a medida, del primer MVP a la evolución de una plataforma.'],
    ['Herramientas que se conectan.', 'Elegimos entre integraciones, automatización e IA según la tarea que queremos simplificar.'],
    ['Después del lanzamiento, el trabajo sigue.', 'Una vez que el producto está en uso, podemos ayudarte a mantenerlo y decidir qué conviene mejorar.'],
  ],
  en: [
    ['It starts with something you want to launch or improve.', 'An app, an internal tool, or a new way to work.'],
    ['Taking the next step can get complicated.', 'Manual tasks and disconnected tools can hold back your next step.'],
    ['First, let’s understand how you work.', 'We look at your everyday tasks and recommend a solution that fits the way you work.'],
    ['Ideas that become products.', 'We develop custom apps and software, from your first MVP to the next stage of your platform.'],
    ['Tools that work together.', 'We choose integrations, automation, or AI based on the task we want to simplify.'],
    ['After launch, the work continues.', 'Once your product is in use, we can help maintain it and decide what to improve.'],
  ],
};
