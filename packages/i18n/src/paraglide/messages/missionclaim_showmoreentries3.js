/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Showmoreentries3Inputs */

const en_missionclaim_showmoreentries3 = /** @type {(inputs: Missionclaim_Showmoreentries3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Show more entries`)
};

const pt_missionclaim_showmoreentries3 = /** @type {(inputs: Missionclaim_Showmoreentries3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mostrar mais registos`)
};

/**
* | output |
* | --- |
* | "Show more entries" |
*
* @param {Missionclaim_Showmoreentries3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_showmoreentries3 = /** @type {((inputs?: Missionclaim_Showmoreentries3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Showmoreentries3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_showmoreentries3(inputs)
	return en_missionclaim_showmoreentries3(inputs)
});
export { missionclaim_showmoreentries3 as "missionClaim.showMoreEntries" }