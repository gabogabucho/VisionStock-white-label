/**
 * ─── Brand Configuration ────────────────────────────────────────────────────
 *
 * Edit this file to rebrand the entire application.
 * No other files need to be touched for a basic white-label deployment.
 *
 * Edita este archivo para cambiar la marca de toda la aplicación.
 * No es necesario modificar ningún otro archivo para un despliegue white-label básico.
 */

export const brand = {
    /** Application name shown in header, sidebar and browser tab */
    appName: 'VisionStock',

    /** Short tagline shown under the logo */
    tagline: 'Panel Admin',

    /** Main emoji / icon used throughout the UI */
    appEmoji: '🔍',

    /** POS interface name */
    posName: 'VisionStock POS',

    /** Singular name of the item being tracked (e.g. "producto", "bombón", "artículo") */
    productEntity: 'producto',

    /** Plural name of the item being tracked */
    productEntityPlural: 'productos',

    /** Label shown in empty product hints */
    productHint: 'Ingresá el nombre y descripción detallada para que la IA pueda reconocerlo.',

    /** Currency symbol */
    currencySymbol: '$',

    /** BCP 47 locale for number/currency formatting */
    currencyLocale: 'es-AR',

    /** Name printed on the POS ticket */
    ticketHeader: 'VisionStock',

    /** Footer message on printed tickets */
    ticketFooter: '¡Gracias por su compra!',
} as const

export type Brand = typeof brand

/** Helper: format a number as currency */
export const formatCurrency = (amount: number) =>
    `${brand.currencySymbol}${amount.toLocaleString(brand.currencyLocale)}`
