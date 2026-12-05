/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Savechanges2Inputs */

const en_missionclaim_savechanges2 = /** @type {(inputs: Missionclaim_Savechanges2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Save changes`)
};

const pt_missionclaim_savechanges2 = /** @type {(inputs: Missionclaim_Savechanges2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Guardar alterações`)
};

/**
* | output |
* | --- |
* | "Save changes" |
*
* @param {Missionclaim_Savechanges2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_savechanges2 = /** @type {((inputs?: Missionclaim_Savechanges2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Savechanges2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_savechanges2(inputs)
	return en_missionclaim_savechanges2(inputs)
});
export { missionclaim_savechanges2 as "missionClaim.saveChanges" }