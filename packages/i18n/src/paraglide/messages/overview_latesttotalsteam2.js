/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Latesttotalsteam2Inputs */

const en_overview_latesttotalsteam2 = /** @type {(inputs: Overview_Latesttotalsteam2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Team`)
};

const pt_overview_latesttotalsteam2 = /** @type {(inputs: Overview_Latesttotalsteam2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Equipa`)
};

/**
* | output |
* | --- |
* | "Team" |
*
* @param {Overview_Latesttotalsteam2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_latesttotalsteam2 = /** @type {((inputs?: Overview_Latesttotalsteam2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Latesttotalsteam2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_latesttotalsteam2(inputs)
	return en_overview_latesttotalsteam2(inputs)
});
export { overview_latesttotalsteam2 as "overview.latestTotalsTeam" }