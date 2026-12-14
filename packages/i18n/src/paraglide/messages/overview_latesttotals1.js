/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Latesttotals1Inputs */

const en_overview_latesttotals1 = /** @type {(inputs: Overview_Latesttotals1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Latest total per team`)
};

const pt_overview_latesttotals1 = /** @type {(inputs: Overview_Latesttotals1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Total mais recente por equipa`)
};

/**
* | output |
* | --- |
* | "Latest total per team" |
*
* @param {Overview_Latesttotals1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_latesttotals1 = /** @type {((inputs?: Overview_Latesttotals1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Latesttotals1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_latesttotals1(inputs)
	return en_overview_latesttotals1(inputs)
});
export { overview_latesttotals1 as "overview.latestTotals" }