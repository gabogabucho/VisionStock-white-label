# Prompt para Antigravity: Landing Page El Viejo Oso Chocolatería

Quiero que desarrolles una landing page premium para **El Viejo Oso**, una chocolatería artesanal de alto nivel con clientela selecta y estética elegante.

Primero, lee estos archivos completamente antes de comenzar a codear:

## Archivos de Contexto

### Catálogos de productos (extraer contenido exacto):
- `/mnt/user-data/uploads/Box.pdf` — Cajas de bombones con precios y descripciones
- `/mnt/user-data/uploads/Figuras.pdf` — Figuras de chocolate, pesos y medidas
- `/mnt/user-data/uploads/Tabletas.pdf` — Tabletas y mendiants con especificaciones
- `/mnt/user-data/uploads/FAQ_CAT.pdf` — Preguntas frecuentes oficiales

### Identidad de marca:
- `/mnt/user-data/uploads/d5425b68-9a92-4219-a851-e92746a1f6e0_a5-page-0001.webp` — Logo oficial (colores: granate/borgoña + dorado)

### Repositorio de referencia:
- URL base de diseño: https://impeccable.style/#hero
- Usar este repo como base de código y estética
- Forkear o inspirarse en su estructura, paleta y componentes

---

## Referencia de estilo y tono

El sitio debe transmitir:
- **Exclusividad artesanal**: No es chocolatería industrial, es craft premium
- **Elegancia sin pretensión**: Sofisticado pero cálido, no frío
- **Calidad visible**: Cada elemento debe gritar "alto nivel"
- **Invitación a probar**: CTAs claros que generen deseo

Paleta de colores principal:
- Granate/Borgoña (del logo): Tono principal
- Dorado suave: Acentos y detalles premium
- Beige/crema: Fondos cálidos
- Negro/gris oscuro: Texto y contraste

Tipografía:
- Serifas elegantes para títulos (estilo clásico refinado)
- Sans-serif limpia para cuerpo de texto
- Jerarquía visual clara

---

## Resumen de Éxito

**Tipo de salida**: Landing page SPA (Single Page Application)

**Longitud**: Página completa con scroll suave entre secciones

**Reacción del destinatario**: 
- El cliente (dueño de la chocolatería) debe decir: "Esto refleja perfectamente quiénes somos"
- Los visitantes deben pensar: "Necesito probar estos chocolates YA"
- Sensación: Hambre visual + deseo de compra + confianza en calidad

**NO debe sonar como**:
- Sitio genérico de ecommerce
- Template WordPress de chocolatería común
- Página recargada o barroca
- Diseño frío o corporativo

**Qué evitar**:
- IA genérica (nada de "deliciosos chocolates artesanales" repetido 20 veces)
- Stock photos de bancos de imágenes (usar las fotos de los PDFs)
- Formularios complejos o fricción innecesaria
- Exceso de animaciones que distraigan del producto

**Éxito significa**:
- ¿El botón "Pedir ahora" llama la atención de forma elegante? ✓
- ¿La página se siente premium sin ser pretenciosa? ✓
- ¿Los productos lucen apetecibles y exclusivos? ✓
- ¿La navegación es fluida y la jerarquía clara? ✓

---

## Reglas

### SIEMPRE:
1. **Extraer precios y descripciones exactas de los PDFs**: No inventar ni modificar información de productos
2. **Usar las imágenes de los catálogos PDF**: Son fotos profesionales reales del producto
3. **Mantener la paleta de colores del logo**: Granate + dorado como ejes principales
4. **Responsive first**: Mobile debe verse igual de premium que desktop
5. **Botones CTA deshabilitados con mensaje "Próximamente"**: Están visibles pero no funcionales (esto es una muestra para vender al cliente)
6. **Scroll suave entre secciones**: Navegación fluida con anchors
7. **Optimizar imágenes**: Lazy loading y formatos modernos (WebP)
8. **Incluir microinteracciones sutiles**: Hover effects elegantes, transiciones suaves
9. **SEO básico**: Meta tags, alt texts descriptivos, estructura semántica
10. **Accesibilidad**: Contraste adecuado, textos legibles, navegación con teclado

### NUNCA:
1. **No usar lorem ipsum**: Todo el texto debe ser real y contextual
2. **No inventar productos o precios**: Solo lo que está en los PDFs
3. **No enlaces funcionales a redes sociales todavía**: Dejar placeholders
4. **No sistema de carrito o checkout**: Es solo landing informativa por ahora
5. **No usar CDNs externos para fuentes críticas**: Autohospedar o usar system fonts como fallback
6. **No animaciones excesivas**: Priorizar elegancia sobre espectáculo
7. **No modales intrusivos**: Nada de popups de newsletter o cookies agresivos
8. **No comprometer la estética por velocidad**: Pero tampoco ignorar performance

---

## Estructura de contenido que necesito

### Secciones obligatorias (en orden):

1. **Hero Section**
   - Logo centrado o en esquina superior
   - Tagline emotivo: "Chocolatería artesanal de autor"
   - Imagen hero de alta calidad (usar foto de bombones de los PDFs)
   - CTA principal: Botón grande "Pedir ahora (pickup)" - DESHABILITADO con tooltip "Próximamente"

2. **Catálogo de Productos**
   - **Subsección: Cajas de Bombones** (Box.pdf)
     - Mostrar tamaños: 60gr, 120gr, 180gr, 240gr, 360gr, 450gr
     - Precios en pesos argentinos ($)
     - Indicar cantidad de personas
   - **Subsección: Bombones individuales** (tipos del PDF)
     - Grid visual con nombres y descripciones
     - Fotos de cada variedad
   - **Subsección: Trufas** (duración 7 días)
     - Destacar su carácter premium y frescura
   - **Subsección: Figuras de Chocolate**
     - Corazón, Habano, Botellas, Perrito, Gatito, Labubu, etc.
     - Pesos y medidas
   - **Subsección: Tabletas y Mendiants**
     - Variantes de porcentajes de cacao
     - Orígenes (Bélgica, Francia, Ecuador)

3. **Cuidados del Producto** (del PDF Box.pdf página 4)
   - En verano / En invierno
   - Tips de conservación
   - Destacar que son productos delicados sin conservantes

4. **FAQ Section** (FAQ_CAT.pdf)
   - Extraer las preguntas exactas del PDF
   - Acordeón elegante para respuestas
   - Mantener tono cálido y profesional

5. **Footer**
   - Placeholders para redes sociales (Instagram, Facebook)
   - Mensaje de copyright
   - Link al Linktree: https://linktr.ee/ElViejoOso

---

## Plan de ejecución (máximo 5 pasos)

Solo comienza a trabajar una vez que nos hayamos alineado.

NO empieces a ejecutar todavía. En su lugar, hazme preguntas aclaratorias (usa la herramienta 'AskUserQuestion') para que podamos refinar el enfoque juntos paso a paso.

**Antes de escribir nada, enumera las 3 reglas de mi archivo de contexto que más importan para esta tarea.**

---

## Plan sugerido (para después de alinearnos):

1. **Setup del proyecto**: Fork/clone del repo impeccable.style, análisis de estructura
2. **Extracción de contenido**: Parsear todos los PDFs y organizar data en JSON/objetos
3. **Desarrollo de componentes**: Hero, ProductGrid, FAQ, Footer
4. **Integración de imágenes**: Optimizar fotos de los PDFs, implementar lazy loading
5. **Polish y refinamiento**: Microinteracciones, accesibilidad, responsive testing

---

## Alineación crítica

Esto es lo que necesito para mi versión:

**RESUMEN DE ÉXITO**
- Tipo de entrega: SPA responsive lista para demo
- Nivel de fidelidad: Alta (debe verse production-ready)
- Objetivo: Vender este proyecto al cliente mostrándole el potencial
- Restricción: Sin funcionalidad de compra (solo botones disabled con "Próximamente")

**Contexto de negocio**:
Mi archivo de contexto contiene mis estándares, restricciones, puntos conflictivos y audiencia. Léelo completamente antes de comenzar. Si estás a punto de romper una de mis reglas, detente y dímelo.

**Conversación primero**:
NO empieces a ejecutar todavía. En su lugar, hazme preguntas aclaratorias (usa la herramienta 'AskUserQuestion') para que podamos refinar el enfoque juntos paso a paso.

**Antes de escribir nada, enumera las 3 reglas de mi archivo de contexto que más importan para esta tarea.**

Luego, dame tu plan de ejecución (máximo 5 pasos).
Solo comienza a trabajar una vez que nos hayamos alineado.
