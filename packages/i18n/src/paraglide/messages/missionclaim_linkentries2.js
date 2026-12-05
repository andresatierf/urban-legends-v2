/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Linkentries2Inputs */

const en_missionclaim_linkentries2 = /** @type {(inputs: Missionclaim_Linkentries2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Link entries (optional)`)
};

const pt_missionclaim_linkentries2 = /** @type {(inputs: Missionclaim_Linkentries2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ligar registos (opcional)`)
};

/**
* | output |
* | --- |
* | "Link entries (optional)" |
*
* @param {Missionclaim_Linkentries2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_linkentries2 = /** @type {((inputs?: Missionclaim_Linkentries2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Linkentries2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_linkentries2(inputs)
	return en_missionclaim_linkentries2(inputs)
});
export { missionclaim_linkentries2 as "missionClaim.linkEntries" }