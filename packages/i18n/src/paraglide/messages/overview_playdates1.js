/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ from: NonNullable<unknown>, to: NonNullable<unknown> }} Overview_Playdates1Inputs */

const en_overview_playdates1 = /** @type {(inputs: Overview_Playdates1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Scoring window: ${i?.from} – ${i?.to}`)
};

const pt_overview_playdates1 = /** @type {(inputs: Overview_Playdates1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Período de pontuação: ${i?.from} – ${i?.to}`)
};

/**
* | output |
* | --- |
* | "Scoring window: {from} – {to}" |
*
* @param {Overview_Playdates1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_playdates1 = /** @type {((inputs: Overview_Playdates1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Playdates1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_playdates1(inputs)
	return en_overview_playdates1(inputs)
});
export { overview_playdates1 as "overview.playDates" }