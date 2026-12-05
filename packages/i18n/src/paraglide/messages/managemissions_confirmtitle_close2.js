/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Confirmtitle_Close2Inputs */

const en_managemissions_confirmtitle_close2 = /** @type {(inputs: Managemissions_Confirmtitle_Close2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Close this mission?`)
};

const pt_managemissions_confirmtitle_close2 = /** @type {(inputs: Managemissions_Confirmtitle_Close2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fechar esta missão?`)
};

/**
* | output |
* | --- |
* | "Close this mission?" |
*
* @param {Managemissions_Confirmtitle_Close2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_confirmtitle_close2 = /** @type {((inputs?: Managemissions_Confirmtitle_Close2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Confirmtitle_Close2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_confirmtitle_close2(inputs)
	return en_managemissions_confirmtitle_close2(inputs)
});
export { managemissions_confirmtitle_close2 as "manageMissions.confirmTitle.close" }