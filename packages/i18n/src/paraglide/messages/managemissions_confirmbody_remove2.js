/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Confirmbody_Remove2Inputs */

const en_managemissions_confirmbody_remove2 = /** @type {(inputs: Managemissions_Confirmbody_Remove2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The mission is deleted. This can't be undone.`)
};

const pt_managemissions_confirmbody_remove2 = /** @type {(inputs: Managemissions_Confirmbody_Remove2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A missão é eliminada. Isto não pode ser desfeito.`)
};

/**
* | output |
* | --- |
* | "The mission is deleted. This can't be undone." |
*
* @param {Managemissions_Confirmbody_Remove2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_confirmbody_remove2 = /** @type {((inputs?: Managemissions_Confirmbody_Remove2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Confirmbody_Remove2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_confirmbody_remove2(inputs)
	return en_managemissions_confirmbody_remove2(inputs)
});
export { managemissions_confirmbody_remove2 as "manageMissions.confirmBody.remove" }