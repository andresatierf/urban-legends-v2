/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Nopointsyet2Inputs */

const en_overview_nopointsyet2 = /** @type {(inputs: Overview_Nopointsyet2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No points yet`)
};

const pt_overview_nopointsyet2 = /** @type {(inputs: Overview_Nopointsyet2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem pontos`)
};

/**
* | output |
* | --- |
* | "No points yet" |
*
* @param {Overview_Nopointsyet2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_nopointsyet2 = /** @type {((inputs?: Overview_Nopointsyet2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Nopointsyet2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_nopointsyet2(inputs)
	return en_overview_nopointsyet2(inputs)
});
export { overview_nopointsyet2 as "overview.noPointsYet" }