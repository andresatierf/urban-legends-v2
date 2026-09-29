/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Formermembers1Inputs */

const en_teams_formermembers1 = /** @type {(inputs: Teams_Formermembers1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Former members`)
};

const pt_teams_formermembers1 = /** @type {(inputs: Teams_Formermembers1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Antigos membros`)
};

/**
* | output |
* | --- |
* | "Former members" |
*
* @param {Teams_Formermembers1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_formermembers1 = /** @type {((inputs?: Teams_Formermembers1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Formermembers1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_formermembers1(inputs)
	return en_teams_formermembers1(inputs)
});
export { teams_formermembers1 as "teams.formerMembers" }