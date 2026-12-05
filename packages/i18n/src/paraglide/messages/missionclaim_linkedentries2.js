/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Linkedentries2Inputs */

const en_missionclaim_linkedentries2 = /** @type {(inputs: Missionclaim_Linkedentries2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Linked entries`)
};

const pt_missionclaim_linkedentries2 = /** @type {(inputs: Missionclaim_Linkedentries2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registos associados`)
};

/**
* | output |
* | --- |
* | "Linked entries" |
*
* @param {Missionclaim_Linkedentries2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_linkedentries2 = /** @type {((inputs?: Missionclaim_Linkedentries2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Linkedentries2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_linkedentries2(inputs)
	return en_missionclaim_linkedentries2(inputs)
});
export { missionclaim_linkedentries2 as "missionClaim.linkedEntries" }