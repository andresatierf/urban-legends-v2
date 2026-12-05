/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Confirmbody_Closenonepending4Inputs */

const en_managemissions_confirmbody_closenonepending4 = /** @type {(inputs: Managemissions_Confirmbody_Closenonepending4Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Teams can no longer claim it. No claims are pending review.`)
};

const pt_managemissions_confirmbody_closenonepending4 = /** @type {(inputs: Managemissions_Confirmbody_Closenonepending4Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As Equipas deixam de a poder reivindicar. Nenhum pedido aguarda revisão.`)
};

/**
* | output |
* | --- |
* | "Teams can no longer claim it. No claims are pending review." |
*
* @param {Managemissions_Confirmbody_Closenonepending4Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_confirmbody_closenonepending4 = /** @type {((inputs?: Managemissions_Confirmbody_Closenonepending4Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Confirmbody_Closenonepending4Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_confirmbody_closenonepending4(inputs)
	return en_managemissions_confirmbody_closenonepending4(inputs)
});
export { managemissions_confirmbody_closenonepending4 as "manageMissions.confirmBody.closeNonePending" }