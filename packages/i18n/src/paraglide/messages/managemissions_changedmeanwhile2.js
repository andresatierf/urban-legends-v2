/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Changedmeanwhile2Inputs */

const en_managemissions_changedmeanwhile2 = /** @type {(inputs: Managemissions_Changedmeanwhile2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This mission changed in the meantime. Check it and try again.`)
};

const pt_managemissions_changedmeanwhile2 = /** @type {(inputs: Managemissions_Changedmeanwhile2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta missão mudou entretanto. Verifique-a e tente de novo.`)
};

/**
* | output |
* | --- |
* | "This mission changed in the meantime. Check it and try again." |
*
* @param {Managemissions_Changedmeanwhile2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_changedmeanwhile2 = /** @type {((inputs?: Managemissions_Changedmeanwhile2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Changedmeanwhile2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_changedmeanwhile2(inputs)
	return en_managemissions_changedmeanwhile2(inputs)
});
export { managemissions_changedmeanwhile2 as "manageMissions.changedMeanwhile" }