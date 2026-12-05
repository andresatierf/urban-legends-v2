/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Withdraw1Inputs */

const en_missionclaim_withdraw1 = /** @type {(inputs: Missionclaim_Withdraw1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Withdraw claim`)
};

const pt_missionclaim_withdraw1 = /** @type {(inputs: Missionclaim_Withdraw1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Retirar pedido`)
};

/**
* | output |
* | --- |
* | "Withdraw claim" |
*
* @param {Missionclaim_Withdraw1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_withdraw1 = /** @type {((inputs?: Missionclaim_Withdraw1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Withdraw1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_withdraw1(inputs)
	return en_missionclaim_withdraw1(inputs)
});
export { missionclaim_withdraw1 as "missionClaim.withdraw" }