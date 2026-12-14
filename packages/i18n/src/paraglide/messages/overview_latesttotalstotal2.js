/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Latesttotalstotal2Inputs */

const en_overview_latesttotalstotal2 = /** @type {(inputs: Overview_Latesttotalstotal2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Total points`)
};

const pt_overview_latesttotalstotal2 = /** @type {(inputs: Overview_Latesttotalstotal2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Total de pontos`)
};

/**
* | output |
* | --- |
* | "Total points" |
*
* @param {Overview_Latesttotalstotal2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_latesttotalstotal2 = /** @type {((inputs?: Overview_Latesttotalstotal2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Latesttotalstotal2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_latesttotalstotal2(inputs)
	return en_overview_latesttotalstotal2(inputs)
});
export { overview_latesttotalstotal2 as "overview.latestTotalsTotal" }