/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Withdrawbody2Inputs */

const en_missionclaim_withdrawbody2 = /** @type {(inputs: Missionclaim_Withdrawbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The claim and its evidence are deleted, and your team can claim the mission again.`)
};

const pt_missionclaim_withdrawbody2 = /** @type {(inputs: Missionclaim_Withdrawbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O pedido e as suas provas são eliminados, e a tua equipa pode voltar a pedir a missão.`)
};

/**
* | output |
* | --- |
* | "The claim and its evidence are deleted, and your team can claim the mission again." |
*
* @param {Missionclaim_Withdrawbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_withdrawbody2 = /** @type {((inputs?: Missionclaim_Withdrawbody2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Withdrawbody2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_withdrawbody2(inputs)
	return en_missionclaim_withdrawbody2(inputs)
});
export { missionclaim_withdrawbody2 as "missionClaim.withdrawBody" }