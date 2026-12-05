/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Save1Inputs */

const en_managemissions_save1 = /** @type {(inputs: Managemissions_Save1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Save changes`)
};

const pt_managemissions_save1 = /** @type {(inputs: Managemissions_Save1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Guardar alterações`)
};

/**
* | output |
* | --- |
* | "Save changes" |
*
* @param {Managemissions_Save1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_save1 = /** @type {((inputs?: Managemissions_Save1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Save1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_save1(inputs)
	return en_managemissions_save1(inputs)
});
export { managemissions_save1 as "manageMissions.save" }