/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Nopending2Inputs */

const en_managemissions_nopending2 = /** @type {(inputs: Managemissions_Nopending2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No pending claims`)
};

const pt_managemissions_nopending2 = /** @type {(inputs: Managemissions_Nopending2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sem pedidos pendentes`)
};

/**
* | output |
* | --- |
* | "No pending claims" |
*
* @param {Managemissions_Nopending2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_nopending2 = /** @type {((inputs?: Managemissions_Nopending2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Nopending2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_nopending2(inputs)
	return en_managemissions_nopending2(inputs)
});
export { managemissions_nopending2 as "manageMissions.noPending" }