/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Confirmtitle_Remove2Inputs */

const en_managemissions_confirmtitle_remove2 = /** @type {(inputs: Managemissions_Confirmtitle_Remove2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Delete this draft?`)
};

const pt_managemissions_confirmtitle_remove2 = /** @type {(inputs: Managemissions_Confirmtitle_Remove2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Eliminar este rascunho?`)
};

/**
* | output |
* | --- |
* | "Delete this draft?" |
*
* @param {Managemissions_Confirmtitle_Remove2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_confirmtitle_remove2 = /** @type {((inputs?: Managemissions_Confirmtitle_Remove2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Confirmtitle_Remove2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_confirmtitle_remove2(inputs)
	return en_managemissions_confirmtitle_remove2(inputs)
});
export { managemissions_confirmtitle_remove2 as "manageMissions.confirmTitle.remove" }