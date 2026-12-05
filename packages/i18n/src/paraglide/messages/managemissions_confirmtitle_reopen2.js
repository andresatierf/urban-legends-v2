/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Confirmtitle_Reopen2Inputs */

const en_managemissions_confirmtitle_reopen2 = /** @type {(inputs: Managemissions_Confirmtitle_Reopen2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reopen this mission?`)
};

const pt_managemissions_confirmtitle_reopen2 = /** @type {(inputs: Managemissions_Confirmtitle_Reopen2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reabrir esta missão?`)
};

/**
* | output |
* | --- |
* | "Reopen this mission?" |
*
* @param {Managemissions_Confirmtitle_Reopen2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_confirmtitle_reopen2 = /** @type {((inputs?: Managemissions_Confirmtitle_Reopen2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Confirmtitle_Reopen2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_confirmtitle_reopen2(inputs)
	return en_managemissions_confirmtitle_reopen2(inputs)
});
export { managemissions_confirmtitle_reopen2 as "manageMissions.confirmTitle.reopen" }