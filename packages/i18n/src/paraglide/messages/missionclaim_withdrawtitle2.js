/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Withdrawtitle2Inputs */

const en_missionclaim_withdrawtitle2 = /** @type {(inputs: Missionclaim_Withdrawtitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Withdraw this claim?`)
};

const pt_missionclaim_withdrawtitle2 = /** @type {(inputs: Missionclaim_Withdrawtitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Retirar este pedido?`)
};

/**
* | output |
* | --- |
* | "Withdraw this claim?" |
*
* @param {Missionclaim_Withdrawtitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_withdrawtitle2 = /** @type {((inputs?: Missionclaim_Withdrawtitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Withdrawtitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_withdrawtitle2(inputs)
	return en_missionclaim_withdrawtitle2(inputs)
});
export { missionclaim_withdrawtitle2 as "missionClaim.withdrawTitle" }