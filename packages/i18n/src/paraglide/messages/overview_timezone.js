/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ zone: NonNullable<unknown> }} Overview_TimezoneInputs */

const en_overview_timezone = /** @type {(inputs: Overview_TimezoneInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Times in ${i?.zone}`)
};

const pt_overview_timezone = /** @type {(inputs: Overview_TimezoneInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Horas em ${i?.zone}`)
};

/**
* | output |
* | --- |
* | "Times in {zone}" |
*
* @param {Overview_TimezoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_timezone = /** @type {((inputs: Overview_TimezoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_TimezoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_timezone(inputs)
	return en_overview_timezone(inputs)
});
export { overview_timezone as "overview.timezone" }