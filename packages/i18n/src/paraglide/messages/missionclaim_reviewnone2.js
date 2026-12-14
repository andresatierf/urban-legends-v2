/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Reviewnone2Inputs */

const en_missionclaim_reviewnone2 = /** @type {(inputs: Missionclaim_Reviewnone2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nothing to review. Pending claims from the teams you review show up here, oldest first.`)
};

const pt_missionclaim_reviewnone2 = /** @type {(inputs: Missionclaim_Reviewnone2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nada para rever. Os pedidos pendentes das equipas que revês aparecem aqui, os mais antigos primeiro.`)
};

/**
* | output |
* | --- |
* | "Nothing to review. Pending claims from the teams you review show up here, oldest first." |
*
* @param {Missionclaim_Reviewnone2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_reviewnone2 = /** @type {((inputs?: Missionclaim_Reviewnone2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Reviewnone2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_reviewnone2(inputs)
	return en_missionclaim_reviewnone2(inputs)
});
export { missionclaim_reviewnone2 as "missionClaim.reviewNone" }