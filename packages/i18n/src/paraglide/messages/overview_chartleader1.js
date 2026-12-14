/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown>, points: NonNullable<unknown> }} Overview_Chartleader1Inputs */

const en_overview_chartleader1 = /** @type {(inputs: Overview_Chartleader1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.name} leads with ${i?.points}.`)
};

const pt_overview_chartleader1 = /** @type {(inputs: Overview_Chartleader1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.name} lidera com ${i?.points}.`)
};

/**
* | output |
* | --- |
* | "{name} leads with {points}." |
*
* @param {Overview_Chartleader1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_chartleader1 = /** @type {((inputs: Overview_Chartleader1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Chartleader1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_chartleader1(inputs)
	return en_overview_chartleader1(inputs)
});
export { overview_chartleader1 as "overview.chartLeader" }