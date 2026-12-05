/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Submit1Inputs */

const en_missionclaim_submit1 = /** @type {(inputs: Missionclaim_Submit1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Submit claim`)
};

const pt_missionclaim_submit1 = /** @type {(inputs: Missionclaim_Submit1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Enviar pedido`)
};

/**
* | output |
* | --- |
* | "Submit claim" |
*
* @param {Missionclaim_Submit1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_submit1 = /** @type {((inputs?: Missionclaim_Submit1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Submit1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_submit1(inputs)
	return en_missionclaim_submit1(inputs)
});
export { missionclaim_submit1 as "missionClaim.submit" }