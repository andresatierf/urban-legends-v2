/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Confirmbody_Reopen2Inputs */

const en_managemissions_confirmbody_reopen2 = /** @type {(inputs: Managemissions_Confirmbody_Reopen2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Teams can claim it again. Players aren't notified again.`)
};

const pt_managemissions_confirmbody_reopen2 = /** @type {(inputs: Managemissions_Confirmbody_Reopen2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As Equipas podem voltar a reivindicá-la. Os Jogadores não são notificados de novo.`)
};

/**
* | output |
* | --- |
* | "Teams can claim it again. Players aren't notified again." |
*
* @param {Managemissions_Confirmbody_Reopen2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_confirmbody_reopen2 = /** @type {((inputs?: Managemissions_Confirmbody_Reopen2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Confirmbody_Reopen2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_confirmbody_reopen2(inputs)
	return en_managemissions_confirmbody_reopen2(inputs)
});
export { managemissions_confirmbody_reopen2 as "manageMissions.confirmBody.reopen" }