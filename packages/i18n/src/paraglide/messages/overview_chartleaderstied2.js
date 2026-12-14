/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ names: NonNullable<unknown>, points: NonNullable<unknown> }} Overview_Chartleaderstied2Inputs */

const en_overview_chartleaderstied2 = /** @type {(inputs: Overview_Chartleaderstied2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.names} share the lead with ${i?.points}.`)
};

const pt_overview_chartleaderstied2 = /** @type {(inputs: Overview_Chartleaderstied2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.names} partilham a liderança com ${i?.points}.`)
};

/**
* | output |
* | --- |
* | "{names} share the lead with {points}." |
*
* @param {Overview_Chartleaderstied2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_chartleaderstied2 = /** @type {((inputs: Overview_Chartleaderstied2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Chartleaderstied2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_chartleaderstied2(inputs)
	return en_overview_chartleaderstied2(inputs)
});
export { overview_chartleaderstied2 as "overview.chartLeadersTied" }