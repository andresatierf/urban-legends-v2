/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Teams_Transfertitle1Inputs */

const en_teams_transfertitle1 = /** @type {(inputs: Teams_Transfertitle1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Make ${i?.name} the Captain?`)
};

const pt_teams_transfertitle1 = /** @type {(inputs: Teams_Transfertitle1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Tornar ${i?.name} Capitão?`)
};

/**
* | output |
* | --- |
* | "Make {name} the Captain?" |
*
* @param {Teams_Transfertitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_transfertitle1 = /** @type {((inputs: Teams_Transfertitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Transfertitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_transfertitle1(inputs)
	return en_teams_transfertitle1(inputs)
});
export { teams_transfertitle1 as "teams.transferTitle" }